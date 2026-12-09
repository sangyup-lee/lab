"""Isolated local admin security/integration tests; never writes real lab content."""
import copy, importlib.util, json, os, secrets, tempfile, threading, unittest, urllib.request, urllib.error
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]

class ProjectAdminTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp=tempfile.TemporaryDirectory();cls.file=Path(cls.temp.name)/'projects.json'
        cls.initial=json.loads((ROOT/'site/tests/fixtures/pre-project-graphics.json').read_text(encoding='utf-8'))
        cls.password=secrets.token_urlsafe(24)
        environment={key:os.environ.get(key) for key in ['CCAI_ADMIN_PASSWORD','CCAI_CONTENT_FILE','CCAI_SKIP_BUILD']}
        os.environ.update(CCAI_ADMIN_PASSWORD=cls.password,CCAI_CONTENT_FILE=str(cls.file),CCAI_SKIP_BUILD='1')
        spec=importlib.util.spec_from_file_location('ccai_admin_test_server',ROOT/'tools/preview_server.py');cls.server_module=importlib.util.module_from_spec(spec);spec.loader.exec_module(cls.server_module)
        for key,value in environment.items():
            if value is None:os.environ.pop(key,None)
            else:os.environ[key]=value
        # Keep rebuild disabled only on this imported test instance.
        cls.server_module.TEST_SKIP_BUILD=True
        class Quiet(cls.server_module.Preview):
            def log_message(self,*args):pass
        cls.server=cls.server_module.ThreadingHTTPServer(('127.0.0.1',0),Quiet);cls.server_module.PORT=cls.server.server_address[1]
        cls.url='http://127.0.0.1:'+str(cls.server_module.PORT);cls.thread=threading.Thread(target=cls.server.serve_forever,daemon=True);cls.thread.start()
    @classmethod
    def tearDownClass(cls):cls.server.shutdown();cls.server.server_close();cls.temp.cleanup()
    def setUp(self):
        self.file.write_text(json.dumps(self.initial),encoding='utf-8');self.server_module.SESSIONS.clear();self.server_module.ATTEMPTS.clear();self.cookie='';self.csrf=''
    def request(self,path,method='GET',body=None,headers=None):
        h={'Origin':self.url,'Content-Type':'application/json'}
        if self.cookie:h['Cookie']=self.cookie
        if self.csrf:h['X-CSRF-Token']=self.csrf
        h.update(headers or {});req=urllib.request.Request(self.url+path,data=json.dumps(body).encode() if body is not None else None,headers=h,method=method)
        try:response=urllib.request.urlopen(req)
        except urllib.error.HTTPError as error:response=error
        content=response.read();return response.status,json.loads(content) if response.headers.get_content_type()=='application/json' else content,response.headers
    def login(self):
        code,data,headers=self.request('/api/admin/login','POST',{'password':self.password});self.assertEqual(code,200);self.csrf=data['csrf'];self.cookie=headers['Set-Cookie'].split(';')[0];self.assertIn('HttpOnly',headers['Set-Cookie']);self.assertIn('SameSite=Strict',headers['Set-Cookie'])
    def test_auth_and_csrf(self):
        self.assertEqual(self.request('/api/admin/projects')[0],401)
        self.assertEqual(self.request('/api/admin/projects','PUT',{'projects':self.initial})[0],403)
        self.assertEqual(self.request('/api/admin/login','POST',{'password':self.password},{'Origin':'https://untrusted.example'})[0],403)
        self.assertEqual(self.request('/api/admin/login','POST',{'password':'wrong'})[0],401)
        self.login();revision=self.request('/api/admin/projects')[1]['revision']
        self.assertEqual(self.request('/api/admin/projects','PUT',{'projects':self.initial,'revision':revision},{'X-CSRF-Token':'wrong'})[0],403)
        self.assertEqual(self.request('/api/admin/logout','POST',{})[0],200);self.assertEqual(self.request('/api/admin/projects')[0],401)
    def test_validation_and_conflict(self):
        self.login();state=self.request('/api/admin/projects')[1];bad=copy.deepcopy(state['projects']);bad[0]['relevance']['humans']=101
        self.assertEqual(self.request('/api/admin/projects','PUT',{'projects':bad,'revision':state['revision']})[0],400)
        self.assertEqual(self.request('/api/admin/projects','PUT',{'projects':self.initial,'revision':'stale'})[0],409)
        bad=copy.deepcopy(self.initial);bad[0]['detailUrl']='javascript:alert(1)';self.assertEqual(self.request('/api/admin/projects','PUT',{'projects':bad,'revision':state['revision']})[0],400)
        bad=copy.deepcopy(self.initial);bad[0]['researchAreaIds']=['unknown-area'];self.assertEqual(self.request('/api/admin/projects','PUT',{'projects':bad,'revision':state['revision']})[0],400)
        bad=copy.deepcopy(self.initial);bad[0]['researchTools']=[{'label':'Unsafe','url':'javascript:alert(1)'}];self.assertEqual(self.request('/api/admin/projects','PUT',{'projects':bad,'revision':state['revision']})[0],400)
        for field,value in [('graphicColors',['<script>']),('graphicType','invalid'),('graphicDensity',9999),('graphicSeed',-1),('graphicAnimationSpeed',99),('projectMedia','remote')]:
            bad=copy.deepcopy(self.initial);bad[0][field]=value;self.assertEqual(self.request('/api/admin/projects','PUT',{'projects':bad,'revision':state['revision']})[0],400)
    def test_update_create_visibility_and_persistence(self):
        self.login();state=self.request('/api/admin/projects')[1];data=state['projects'];data[0]['relevance']={'humans':80,'ai':60,'society':20}
        data[0]['overview']='Synthetic edited overview';data[0]['researchQuestions']=['Synthetic edited question'];data[0]['methods']='Synthetic methods';data[0]['researchAreaIds']=['human-ai-interaction','computational-communication'];data[0]['researchTools']=[{'label':'Fixture','url':'https://example.org/tool'}]
        new={**copy.deepcopy(data[1]),'id':'project-synthetic-api','slug':'project-synthetic-api','title':'Synthetic API fixture','detailUrl':'#/project-synthetic-api','relatedProjectIds':[]};data.append(new)
        data[1]['visibility']='private';data[2]['deleted']=True
        code,saved,_=self.request('/api/admin/projects','PUT',{'projects':data,'revision':state['revision']});self.assertEqual(code,200)
        visible=self.request('/api/projects')[1];self.assertEqual({p['id'] for p in visible},{data[0]['id'],new['id']})
        self.assertEqual(json.loads(self.file.read_text(encoding='utf-8'))[0]['relevance']['humans'],80)
        self.assertNotEqual(saved['revision'],state['revision'])
        persisted=self.request('/api/admin/projects')[1]['projects'][0];self.assertEqual(persisted['overview'],'Synthetic edited overview');self.assertEqual(len(persisted['researchAreaIds']),2);self.assertEqual(persisted['researchTools'][0]['url'],'https://example.org/tool')
    def test_drafts_require_explicit_publication_and_stay_out_of_visitor_api(self):
        self.login();state=self.request('/api/admin/projects')[1];drafts=[p for p in state['projects'] if p['visibility']=='draft'];self.assertEqual(len(drafts),5)
        before={p['id'] for p in self.request('/api/projects')[1]};self.assertTrue(all(p['id'] not in before for p in drafts))
        selected=drafts[0];selected['visibility']='published'
        self.assertEqual(self.request('/api/admin/projects','PUT',{'projects':state['projects'],'revision':state['revision']})[0],200)
        after={p['id'] for p in self.request('/api/projects')[1]};self.assertEqual(after-before,{selected['id']})

    def test_new_graphics_and_korean_title_roundtrip(self):
        self.login()
        for graphic_type in ['confidence-signals','behavioral-landscape','investment-trust','divergent-pathways','personalized-intelligence']:
            state=self.request('/api/admin/projects')[1]
            state['projects'][0].update(titleKo='테스트 한국어 제목',graphicType=graphic_type,status='ongoing',researchFocus='선호와 개인화 연구',potentialVariablesNote='잠재 변인',potentialUserCharacteristics=['Personality'],potentialCompanionAttributes=['Communication Style'],potentialPersonalizationBehaviors=['Preference Profiles'])
            self.assertEqual(self.request('/api/admin/projects','PUT',state)[0],200)
            saved=self.request('/api/admin/projects')[1]['projects'][0]
            self.assertEqual(saved['titleKo'],'테스트 한국어 제목')
            self.assertEqual(saved['graphicType'],graphic_type)
            self.assertEqual(saved['researchFocus'],'선호와 개인화 연구')
            self.assertEqual(saved['potentialUserCharacteristics'],['Personality'])
            self.assertEqual(saved['potentialCompanionAttributes'],['Communication Style'])
            self.assertEqual(saved['potentialPersonalizationBehaviors'],['Preference Profiles'])
        state=self.request('/api/admin/projects')[1]
        state['projects'][0]['titleKo']='x'*241
        self.assertEqual(self.request('/api/admin/projects','PUT',state)[0],400)

if __name__=='__main__':unittest.main()
