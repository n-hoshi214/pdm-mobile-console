import json, os, pathlib, threading, unittest, urllib.request, urllib.error
ROOT=pathlib.Path(__file__).resolve().parent.parent
os.environ['CONSOLE_ORIGIN']='https://test.example.invalid'
os.environ['PDM_SCHEMA_FILE']=str(ROOT/'tests/fixtures/api.js')
os.environ.pop('PDM_CA_FILE',None)
import server
class TestConsole(unittest.TestCase):
 def setUp(self):
    server.SESSIONS.clear();server.LIMIT.clear()
    self.original=server.upstream
    self.calls=[]
    def mock(method,path,params=None,session=None):
        self.calls.append((method,path))
        if path=='/access/ticket':
            return 200,{'data':{'CSRFPreventionToken':'mockcsrf','ticket-info':'unsigned'}},[('Set-Cookie','__Host-PDMAuthCookie=PDM:mock@pam:ABCD::signature+=; Secure; SameSite=Lax; HttpOnly; Path=/;')]
        self.assertEqual(session['cookie_name'],'__Host-PDMAuthCookie')
        self.assertEqual(session['ticket'],'PDM:mock@pam:ABCD::signature+=')
        self.assertEqual(session['csrf'],'mockcsrf')
        return 200,{'data':{'ok':True,'secret':'must-not-return'}},[]
    server.upstream=mock
    self.http=server.ThreadingHTTPServer(('127.0.0.1',0),server.Handler)
    self.t=threading.Thread(target=self.http.serve_forever,daemon=True);self.t.start()
    self.url='http://127.0.0.1:'+str(self.http.server_port)
 def tearDown(self):
    self.http.shutdown();self.http.server_close();server.upstream=self.original
 def req(self,path,body=None,cookie=None,origin=True):
    h={}
    if cookie:h['Cookie']=cookie
    if body is not None:
      h.update({'Content-Type':'application/json','X-Console-Request':'1'})
      if origin:h['Origin']=server.ORIGIN
    q=urllib.request.Request(self.url+path,data=None if body is None else json.dumps(body).encode(),headers=h)
    try:
      with urllib.request.urlopen(q,timeout=5) as r:return r.status,json.load(r),r.headers
    except urllib.error.HTTPError as e:return e.code,json.load(e),e.headers
 def log_in(self):
    status,data,headers=self.req('/login',{'username':'mock@pam','password':'mock'})
    self.assertEqual(status,200);self.assertTrue(data['authenticated'])
    cookie=headers['Set-Cookie'];self.assertIn('Secure',cookie);self.assertIn('HttpOnly',cookie);self.assertIn('SameSite=Strict',cookie)
    return cookie.split(';')[0]
 def test_unauthenticated(self):
    self.assertEqual(self.req('/schema')[0],401)
    self.assertEqual(self.req('/api',{'operation':'GET /resources/list','params':{}})[0],401)
 def test_native_console_frame_policy(self):
    previous=server.PDM_FRAME_ORIGIN
    try:
      server.PDM_FRAME_ORIGIN=None
      status,data,headers=self.req('/schema')
      self.assertEqual(status,401)
      self.assertIn("frame-src 'none'",headers['Content-Security-Policy'])
      server.PDM_FRAME_ORIGIN='https://native.example.invalid:9444'
      status,data,headers=self.req('/schema')
      self.assertEqual(status,401)
      self.assertIn('frame-src https://native.example.invalid:9444',headers['Content-Security-Policy'])
      self.assertIn("frame-ancestors 'none'",headers['Content-Security-Policy'])
    finally: server.PDM_FRAME_ORIGIN=previous
 def test_origin(self):
    self.assertEqual(self.req('/login',{'username':'mock@pam','password':'mock'},origin=False)[0],403)
 def test_login_logout(self):
    cookie=self.log_in()
    self.assertEqual(self.req('/schema',cookie=cookie)[0],200)
    self.assertEqual(self.req('/settings',cookie=cookie)[0],200)
    self.assertEqual(self.req('/logout',{},cookie)[0],200)
    self.assertEqual(self.req('/schema',cookie=cookie)[0],401)
 def test_mutation_requires_confirmation(self):
    cookie=self.log_in()
    p={'operation':'POST /pve/remotes/{remote}/qemu/{vmid}/start','params':{'remote':'demo','vmid':999}}
    n=len(self.calls);status,data,_=self.req('/api',p,cookie)
    self.assertEqual(status,409);self.assertEqual(len(self.calls),n)
    p['confirm']=data['confirmation'];self.assertEqual(self.req('/api',p,cookie)[0],200)
 def test_expanded_operations(self):
    cookie=self.log_in()
    schema=self.req('/schema',cookie=cookie)[1]
    self.assertIn('GET /pbs/remotes/{remote}/datastore/{datastore}/snapshots',{x['method']+' '+x['path'] for x in schema})
    p={'operation':'GET /pbs/remotes/{remote}/datastore/{datastore}/snapshots','params':{'remote':'demo','datastore':'backup'}}
    self.assertEqual(self.req('/api',p,cookie)[0],200)
    self.assertEqual(self.calls[-1],('GET','/pbs/remotes/demo/datastore/backup/snapshots'))
    for method,path,params in [
       ('POST','/pve/remotes/{remote}/bulk-action/guest/start',{'remote':'demo','vms':[101,102]}),
       ('POST','/pve/remotes/{remote}/qemu/{vmid}/remote-migrate',{'remote':'demo','vmid':101,'target':'demo2','target-bridge':['vmbr0:vmbr0'],'target-storage':['local:local']}),
       ('DELETE','/pve/remotes/{remote}/tasks/{upid}',{'remote':'demo','upid':'UPID:demo:123:'}),
       ('POST','/nodes/{node}/apt/update',{'node':'localhost'})]:
        p={'operation':method+' '+path,'params':params}
        n=len(self.calls);status,data,_=self.req('/api',p,cookie)
        self.assertEqual(status,409);self.assertEqual(len(self.calls),n)
        p['confirm']=data['confirmation'];self.assertEqual(self.req('/api',p,cookie)[0],200)
        self.assertEqual(len(self.calls),n+1)
        self.assertEqual(self.req('/api',p,cookie)[0],409)
        self.assertEqual(len(self.calls),n+1)
 def test_confirmation_cannot_be_reused_with_different_parameters(self):
    cookie=self.log_in()
    p={'operation':'POST /pve/remotes/{remote}/bulk-action/guest/start','params':{'remote':'demo','vms':[101]}}
    status,data,_=self.req('/api',p,cookie)
    self.assertEqual(status,409);self.assertEqual(data['confirmation_label'],'POST /pve/remotes/demo/bulk-action/guest/start')
    n=len(self.calls);p['confirm']=data['confirmation'];p['params']['vms']=[102]
    self.assertEqual(self.req('/api',p,cookie)[0],409);self.assertEqual(len(self.calls),n)
 def test_sensitive_operations_still_blocked(self):
    cookie=self.log_in()
    for op,params in [
      ('POST /access/users/{userid}/token/{token-name}',{'userid':'demo@pam','token-name':'dummy'}),
      ('POST /nodes/{node}/certificates/custom',{'node':'localhost','certificates':'dummy','key':'dummy'}),
      ('POST /pve/remotes/{remote}/nodes/{node}/termproxy',{'remote':'demo','node':'demo-node'}),
      ('GET /access/users',{'include_tokens':True})]:
      n=len(self.calls);self.assertEqual(self.req('/api',{'operation':op,'params':params},cookie)[0],400);self.assertEqual(len(self.calls),n)
    self.assertEqual(server.clean({'key':'secret','subscription-key':'secret','nested':{'api-token':'secret','status':'ok'}}),{'nested':{'status':'ok'}})
 def test_no_credential_or_path_exposure(self):
    cookie=self.log_in()
    for path,params in [('GET /remotes/remote/{id}/config',{'id':'demo'}),('GET /pve/remotes/{remote}/qemu/{vmid}/status',{'remote':'../abc','vmid':999})]:
      self.assertEqual(self.req('/api',{'operation':path,'params':params},cookie)[0],400)
    data=self.req('/api',{'operation':'GET /resources/list','params':{}},cookie)[1]['data']
    self.assertNotIn('secret',data)
if __name__=='__main__':unittest.main()
