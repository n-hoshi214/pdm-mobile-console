#!/usr/bin/env python3
import os, json, ssl, time, secrets, re, ipaddress, http.client, urllib.parse, http.cookies, threading, pathlib, logging, collections
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
BASE=pathlib.Path(__file__).parent
# Deployment configuration is supplied outside the source repository.
def https_url(value, label, origin=False):
    u=urllib.parse.urlsplit(value)
    if u.scheme!='https' or not u.hostname or u.username or u.password or u.query or u.fragment:
        raise ValueError(label+' must be an HTTPS URL without credentials or query')
    if origin and u.path not in ('','/'):
        raise ValueError(label+' must be an origin, not a path')
    return value.rstrip('/') if origin else value
ORIGIN=https_url(os.environ.get('CONSOLE_ORIGIN',''),'CONSOLE_ORIGIN',True)
PDM_HOST=os.environ.get('PDM_HOST','127.0.0.1')
PDM_PORT=int(os.environ.get('PDM_PORT','8443'))
PDM_CA_FILE=os.environ.get('PDM_CA_FILE') or None
PDM_UI_URL=os.environ.get('PDM_UI_URL','')
PDM_FRAME_ORIGIN=None
if PDM_UI_URL:
    PDM_UI_URL=https_url(PDM_UI_URL,'PDM_UI_URL')
    parsed=urllib.parse.urlsplit(PDM_UI_URL)
    hostname=parsed.hostname
    if ':' in hostname:
        hostname='['+str(ipaddress.IPv6Address(hostname))+']'
    elif not re.fullmatch(r'[A-Za-z0-9.-]+',hostname):
        raise ValueError('Invalid native PDM hostname')
    PDM_FRAME_ORIGIN='https://'+hostname+((':'+str(parsed.port)) if parsed.port and parsed.port!=443 else '')
    if PDM_FRAME_ORIGIN==ORIGIN: raise ValueError('Native PDM must use a separate HTTPS origin')
SCHEMA=os.environ.get('PDM_SCHEMA_FILE','/usr/share/doc/proxmox-datacenter-manager/html/api-viewer/apidoc.js')
BIND=os.environ.get('CONSOLE_BIND','127.0.0.1')
PORT=int(os.environ.get('CONSOLE_PORT','19080'))
if BIND not in ('127.0.0.1','localhost'):
    raise ValueError('Console must bind to loopback; use a trusted HTTPS reverse proxy')
SSL=ssl.create_default_context(cafile=PDM_CA_FILE)
SESSIONS={}; LIMIT=collections.defaultdict(list); LOCK=threading.RLock()
logging.basicConfig(level=logging.INFO,format='%(levelname)s %(message)s')
# Only documented PDM methods: no remote enumeration containing credentials,
# console/shell proxy, account secrets, archive/file-content access or raw proxy.
def allowed(p,m):
    if p in ['/version','/resources/list','/resources/status','/resources/top-entities','/remotes/status','/remotes/updates/summary','/remotes/tasks/list','/remotes/tasks/statistics','/remotes/metric-collection/status','/remotes/remote/{id}/version','/remotes/remote/{id}/package-versions']:
        return m=='GET'
    if p=='/remotes/updates/refresh' or p=='/remotes/tasks/refresh': return m=='POST'
    if re.fullmatch(r'/pve/remotes/\{remote\}/(resources|nodes|qemu|lxc|cluster-status|cluster-nextid|updates|tasks|firewall/status)',p): return m=='GET'
    if re.fullmatch(r'/pve/remotes/\{remote\}/tasks/\{upid\}/status',p): return m=='GET'
    if re.fullmatch(r'/pve/remotes/\{remote\}/nodes/\{node\}/(status|rrddata|network|storage|storage/\{storage\}/(?:status|rrddata)|apt/(?:update|history|repositories)|firewall/(?:status|options|rules))',p):
        return m=='GET' or (m=='POST' and p.endswith('/apt/update'))
    if re.fullmatch(r'/pve/remotes/\{remote\}/(?:qemu|lxc)/\{vmid\}/(?:status|rrddata|pending|config|snapshot|snapshot/\{snapname\}(?:/rollback|/config)?|migrate|start|shutdown|reboot|stop|resume|suspend|reset|firewall/(?:options|rules))',p):
        return m in ('GET','POST','PUT','DELETE')
    if re.fullmatch(r'/pbs/remotes/\{remote\}/(?:resources|status|rrddata|datastore|datastore/\{datastore\}/rrddata|tasks|tasks/\{upid\}/status)',p): return m=='GET'
    return False
def fields(s):
    props={}; props.update(s.get('properties',{}))
    for a in s.get('allOf',[]): props.update(fields(a))
    return props
def load_schema():
    t=pathlib.Path(SCHEMA).read_text()
    tree=json.JSONDecoder().raw_decode(t[t.index('['):])[0]
    out={}
    def walk(xs):
        for x in xs:
            p=x.get('path','')
            for m,v in x.get('info',{}).items():
                if allowed(p,m):
                    fs={}
                    for k,prop in fields(v.get('parameters',{})).items():
                        if k.lower() in ('password','token','secret','key','ssh-public-keys','sshkeys','cipassword'): continue
                        fs[k]={a:prop[a] for a in ('description','type','optional','enum','default','minimum','maximum') if a in prop}
                    out[m+' '+p]={'path':p,'method':m,'description':v.get('description','').split('\n')[0],'params':fs}
            walk(x.get('children',[]))
    walk(tree); return out
API=load_schema()
def clean(v):
    if isinstance(v,dict): return {k:clean(x) for k,x in v.items() if not any(s in k.lower() for s in ['password','secret','ticket','token','ssh-public-key','sshkey','private-key','cipassword'])}
    if isinstance(v,list): return [clean(x) for x in v]
    return v
def upstream(method,path,params=None,session=None):
    h={'Accept':'application/json'}
    b=None
    if session:
        h['Cookie']=session.get('cookie_name','__Host-PDMAuthCookie')+'='+session['ticket']
        if method!='GET': h['CSRFPreventionToken']=session['csrf']
    if method in ('GET','DELETE'):
        if params: path+='?'+urllib.parse.urlencode(params,doseq=True)
    else:
        b=json.dumps(params or {}).encode(); h['Content-Type']='application/json'
    c=http.client.HTTPSConnection(PDM_HOST,PDM_PORT,context=SSL,timeout=45)
    try:
        c.request(method,'/api2/json'+path,body=b,headers=h)
        r=c.getresponse(); raw=r.read(10*1024*1024+1)
        if len(raw)>10*1024*1024: raise ValueError('PDM response too large')
        try: data=json.loads(raw)
        except Exception: data={'message':r.reason}
        return r.status,data,r.getheaders()
    finally: c.close()
def lookup(op,params):
    entry=API.get(op)
    if not entry: raise ValueError('この操作は専用画面では未対応です')
    if not isinstance(params,dict): raise ValueError('パラメーターはオブジェクトで入力してください')
    keys=set(entry['params'])|set(re.findall(r'\{([^}]+)\}',entry['path']))
    if set(params)-keys: raise ValueError('未定義のパラメーターがあります')
    p=entry['path']
    arg=dict(params)
    for k in re.findall(r'\{([^}]+)\}',p):
        v=str(arg.pop(k,''))
        if not v or len(v)>300 or not re.fullmatch(r'[A-Za-z0-9_.:@!+-]+',v) or v in ('.','..'): raise ValueError('対象 '+k+' が無効です')
        p=p.replace('{'+k+'}',urllib.parse.quote(v,safe=''))
    # PDM endpoint query path supplies parameters; omit path variables from request payload.
    for k,v in arg.items():
        if isinstance(v,(dict,list)) and len(json.dumps(v))>15000: raise ValueError('パラメーターが大きすぎます')
        if isinstance(v,bool) and entry['method'] in ('GET','DELETE'): arg[k]='1' if v else '0'
    return entry,p,arg
class Handler(BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    server_version='PDMMobileConsole'
    def log_message(self,fmt,*args): pass
    def send(self,status,body,ctype='application/json; charset=utf-8',cookie=None):
        if not isinstance(body,bytes): body=json.dumps(body,ensure_ascii=False).encode()
        self.send_response(status); self.send_header('Content-Type',ctype)
        self.send_header('Content-Length',str(len(body))); self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff'); self.send_header('X-Frame-Options','DENY')
        self.send_header('Referrer-Policy','no-referrer')
        self.send_header('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; frame-src "+(PDM_FRAME_ORIGIN or "'none'"))
        if cookie: self.send_header('Set-Cookie',cookie)
        self.end_headers(); self.wfile.write(body)
    def session(self):
        jar=http.cookies.SimpleCookie()
        try: jar.load(self.headers.get('Cookie',''))
        except Exception: return None,None
        sid=jar.get('__Host-pdm-console')
        if not sid: return None,None
        sid=sid.value
        with LOCK:
            for k,s in list(SESSIONS.items()):
                if s['expires']<time.time(): del SESSIONS[k]
            return sid,SESSIONS.get(sid)
    def valid_origin(self):
        return self.headers.get('Origin')==ORIGIN and self.headers.get('X-Console-Request')=='1'
    def do_GET(self):
        try:
            p=urllib.parse.urlsplit(self.path).path
            if p in ('/','/app.js','/style.css'):
                f={'/':'index.html','/app.js':'app.js','/style.css':'style.css'}[p]
                c={'/':'text/html; charset=utf-8','/app.js':'application/javascript; charset=utf-8','/style.css':'text/css; charset=utf-8'}[p]
                return self.send(200,(BASE/f).read_bytes(),c)
            if p=='/health': return self.send(200,{'status':'ok','operations':len(API)})
            if p=='/session':
                _,s=self.session(); return self.send(200,{'authenticated':bool(s),'username':s['user'] if s else None})
            _,s=self.session()
            if not s: return self.send(401,{'error':'ログインが必要です'})
            if p=='/schema': return self.send(200,list(API.values()))
            if p=='/settings': return self.send(200,{'pdm_ui_url':PDM_UI_URL})
            return self.send(404,{'error':'Not found'})
        except Exception: return self.send(500,{'error':'処理できませんでした'})
    def read_json(self):
        if self.headers.get('Content-Type','').split(';')[0]!='application/json': raise ValueError('Invalid content type')
        n=int(self.headers.get('Content-Length','0'))
        if not 0<n<=65536: raise ValueError('Invalid request size')
        return json.loads(self.rfile.read(n))
    def do_POST(self):
        try:
            if not self.valid_origin(): return self.send(403,{'error':'不正なリクエスト元'})
            p=urllib.parse.urlsplit(self.path).path; body=self.read_json()
            if p=='/login':
                user=str(body.get('username','')); pw=str(body.get('password',''))
                if not re.fullmatch(r'[^\s:/]+@[A-Za-z0-9_.-]+',user) or not pw or len(pw)>4096: return self.send(400,{'error':'ユーザー名（例 root@pam）とパスワードを確認してください'})
                with LOCK:
                    now=time.time(); key='login'; LIMIT[key]=[t for t in LIMIT[key] if t>now-60]
                    if len(LIMIT[key])>=10: return self.send(429,{'error':'ログイン試行が多すぎます。1分後に再試行してください'})
                    LIMIT[key].append(now)
                status,data,h=upstream('POST','/access/ticket',{'username':user,'password':pw})
                pw=None
                if status!=200: return self.send(401,{'error':'PDM認証に失敗しました'})
                d=data.get('data') or {}; jar=http.cookies.SimpleCookie()
                for k,v in h:
                    if k.lower()=='set-cookie': jar.load(v)
                # PDM issues the signed ticket in its __Host- prefixed HttpOnly cookie.
                cookie_name='__Host-PDMAuthCookie'
                ticket=''
                for k,v in h:
                    if k.lower()=='set-cookie':
                        first=v.split(';',1)[0]
                        name,sep,value=first.partition('=')
                        if sep and name in ('__Host-PDMAuthCookie','PDMAuthCookie'):
                            cookie_name=name
                            ticket=value
                            break
                if not ticket:
                    ticket=d.get('ticket') or ''
                csrf=d.get('CSRFPreventionToken','')
                if csrf=='invalid' or '!tfa!' in ticket.lower(): return self.send(401,{'error':'PDMの二段階認証が必要です。公式PDMをご利用ください'})
                if not ticket or not csrf:
                    logging.warning('PDM ticket response missing required fields: ticket=%s csrf=%s',bool(ticket),bool(csrf))
                    return self.send(502,{'error':'PDMの認証応答を処理できませんでした'})
                # Verify authentication with a harmless identity endpoint before establishing session.
                session={'ticket':ticket,'cookie_name':cookie_name,'csrf':csrf,'user':user,'expires':time.time()+5400}
                st,_,_=upstream('GET','/resources/status',session=session)
                if st!=200: return self.send(403,{'error':'PDMのリソース閲覧権限を確認してください'})
                sid=secrets.token_urlsafe(32)
                with LOCK:
                    if len(SESSIONS)>=64: return self.send(503,{'error':'セッション上限'})
                    SESSIONS[sid]=session
                logging.info('Authenticated user %s',user)
                return self.send(200,{'authenticated':True,'username':user},cookie='__Host-pdm-console='+sid+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=5400')
            sid,s=self.session()
            if not s: return self.send(401,{'error':'ログインが必要です'})
            if p=='/logout':
                with LOCK: SESSIONS.pop(sid,None)
                return self.send(200,{'ok':True},cookie='__Host-pdm-console=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0')
            if p!='/api': return self.send(404,{'error':'Not found'})
            e,path,args=lookup(body.get('operation',''),body.get('params',{}))
            method=e['method']
            if method!='GET':
                if body.get('confirm')!=method+' '+path: return self.send(409,{'error':'対象と操作の確認が必要です','confirmation':method+' '+path})
                logging.info('Mutation user=%s method=%s path=%s',s['user'],method,path)
            st,data,_=upstream(method,path,args,s)
            if st==401:
                with LOCK: SESSIONS.pop(sid,None)
            if st>=400:
                # PDM errors may include user inputs; no credentials or raw HTTP headers.
                return self.send(st,{'error':'PDM API: '+str(data.get('message') or data.get('errors') or '操作できませんでした')[:1200]})
            return self.send(200,{'data':clean(data.get('data'))})
        except (ValueError,KeyError,TypeError) as e: return self.send(400,{'error':str(e)[:200]})
        except Exception as e:
            logging.warning('Request failed: %s',type(e).__name__)
            return self.send(502,{'error':'PDMとの通信に失敗しました。時間をおいて再試行してください'})
if __name__=='__main__':
    ThreadingHTTPServer((BIND,PORT),Handler).serve_forever()
