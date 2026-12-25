#!/usr/bin/env python3
"""Isolated demo server: synthetic data only, with no PDM connection."""
import argparse, json, os, pathlib, time, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
ROOT=pathlib.Path(__file__).resolve().parent
os.environ.setdefault('CONSOLE_ORIGIN','https://demo.example.invalid')
os.environ.setdefault('PDM_SCHEMA_FILE',str(ROOT/'tests/fixtures/api.js'))
import server as app
# This demo never uses app.upstream, passwords, or real PDM tickets.
DATA=[{'remote':'demo-pve','resources':[
    {'type':'pve-node','node':'demo-node-01','status':'online','cpu':0.18,'mem':8*2**30,'maxmem':32*2**30},
    {'type':'pve-node','node':'demo-node-02','status':'online','cpu':0.06,'mem':4*2**30,'maxmem':32*2**30},
    {'type':'pve-qemu','vmid':101,'node':'demo-node-01','name':'demo-vm','status':'running','cpu':0.09,'mem':2*2**30,'maxmem':4*2**30},
    {'type':'pve-lxc','vmid':102,'node':'demo-node-02','name':'demo-container','status':'running','cpu':0.04,'mem':0.5*2**30,'maxmem':2*2**30},
    {'type':'pve-storage','storage':'demo-local','node':'demo-node-01','status':'available','disk':43*2**30,'maxdisk':200*2**30,'shared':False},
    {'type':'pve-storage','storage':'demo-local','node':'demo-node-02','status':'available','disk':25*2**30,'maxdisk':200*2**30,'shared':False},
    {'type':'pve-storage','storage':'demo-shared','node':'demo-node-01','status':'available','disk':100*2**30,'maxdisk':500*2**30,'shared':True},
    {'type':'pve-storage','storage':'demo-shared','node':'demo-node-02','status':'available','disk':100*2**30,'maxdisk':500*2**30,'shared':True}
]},{'remote':'demo-pbs','resources':[{'type':'pbs-node','node':'localhost','name':'demo-backup-host','status':'online','cpu':0.03,'mem':2*2**30,'maxmem':8*2**30},{'type':'pbs-datastore','name':'demo-backups','disk':100*2**30,'maxdisk':500*2**30}]}]
LOCK=threading.RLock()
DEMO_CONFIRM={}
class Demo(BaseHTTPRequestHandler):
    server_version='PDMMobileConsoleDemo'
    def send_json(self,code,data):
        self.send_bytes(code,json.dumps(data,ensure_ascii=False).encode(),'application/json; charset=utf-8')
    def send_bytes(self,code,data,ctype):
        self.send_response(code); self.send_header('Content-Type',ctype)
        self.send_header('Content-Length',str(len(data)));self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff');self.end_headers();self.wfile.write(data)
    def do_GET(self):
        from urllib.parse import urlsplit
        path=urlsplit(self.path).path
        if path in ('/','/app.js','/style.css'):
            name,ctype={'/':('index.html','text/html; charset=utf-8'),'/app.js':('app.js','application/javascript; charset=utf-8'),'/style.css':('style.css','text/css; charset=utf-8')}[path]
            raw=(ROOT/name).read_bytes()
            if path=='/':raw=raw.replace(b'PDM Mobile Console',b'PDM Mobile Console [DEMO]')
            return self.send_bytes(200,raw,ctype)
        if path=='/health':return self.send_json(200,{'status':'ok','mode':'demo','operations':len(app.API)})
        if path=='/session':return self.send_json(200,{'authenticated':True,'username':'demo@local'})
        if path=='/settings':return self.send_json(200,{'pdm_ui_url':'','mode':'demo'})
        if path=='/schema':return self.send_json(200,list(app.API.values()))
        return self.send_json(404,{'error':'Not found'})
    def do_POST(self):
        try:
            length=int(self.headers.get('Content-Length','0'))
            if not 0<length<=65536:raise ValueError('Invalid request length')
            body=json.loads(self.rfile.read(length))
            if self.path=='/login':return self.send_json(403,{'error':'DEMO: ログイン情報を入力しないでください'})
            if self.path=='/logout':return self.send_json(200,{'ok':True})
            if self.path!='/api':return self.send_json(404,{'error':'Not found'})
            operation=body.get('operation',''); params=body.get('params',{})
            if operation=='GET /resources/list':
                with LOCK:return self.send_json(200,{'data':DATA})
            if operation=='GET /remotes/status':return self.send_json(200,{'data':[{'remote':g['remote'],'status':'Good','last-collection':int(time.time())} for g in DATA]})
            if operation=='GET /resources/status':return self.send_json(200,{'data':{}})
            if operation=='GET /remotes/tasks/list':return self.send_json(200,{'data':[{'node':'demo-node-01','worker_type':'vzdump','worker_id':'101','starttime':int(time.time())-1800,'endtime':int(time.time())-1600,'status':'OK'}]})
            entry,path,args=app.lookup(operation,params)
            method=entry['method']
            if method!='GET':
                confirmation,label=app.confirm_operation(DEMO_CONFIRM,method,path,args,body.get('confirm'))
                if confirmation:return self.send_json(409,{'error':'DEMO: 操作確認','confirmation':confirmation,'confirmation_label':label})
                # Simulate power commands only in the in-memory demo, never call PDM.
                if path.rsplit('/',1)[-1] in ('start','shutdown','stop','reboot'):
                    targets={str(v) for v in params.get('vms',[])} if isinstance(params.get('vms'),list) else set()
                    if params.get('vmid') is not None: targets.add(str(params['vmid']))
                    with LOCK:
                        for g in DATA:
                            for r in g['resources']:
                                if r.get('vmid') is not None and str(r['vmid']) in targets and g['remote']==params.get('remote'):
                                    r['status']='running' if path.endswith(('/start','/reboot')) else 'stopped'
                return self.send_json(200,{'data':{'mode':'demo','message':'模擬操作のみ。実環境への接続はありません','operation':operation}})
            return self.send_json(200,{'data':{'mode':'demo','operation':operation,'params':params,'status':'ok'}})
        except Exception as exc:
            return self.send_json(400,{'error':'DEMO: '+str(exc)[:200]})
if __name__=='__main__':
    cli=argparse.ArgumentParser();cli.add_argument('--bind',default='127.0.0.1');cli.add_argument('--port',type=int,default=8080);args=cli.parse_args()
    print('DEMO ONLY; no PDM connection',flush=True)
    ThreadingHTTPServer((args.bind,args.port),Demo).serve_forever()
