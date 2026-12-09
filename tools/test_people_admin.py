"""Member API tests use temporary files, never actual lab member records."""
import json
from pathlib import Path
from test_project_admin import ProjectAdminTest

class PeopleAdminTest(ProjectAdminTest):
    def setUp(self):
        super().setUp()
        self.member_file=Path(self.temp.name)/'members-test.json'
        self.record_file=Path(self.temp.name)/'member-records-test.json'
        self.server_module.PEOPLE=self.member_file;self.server_module.PUBLICATIONS=self.record_file
        self.initial_members=[{'id':'member-fixture','name':'Fixture Member','category':'doctoral','position':'Fixture position','visibility':'published','publicConsent':True,'demo':False,'deleted':False,'color':'#435C7A','interests':[],'education':[],'researchAreaIds':[],'projectIds':[],'publicationIds':[]}]
        self.member_file.write_text(json.dumps(self.initial_members),encoding='utf-8')
        self.record_file.write_text(json.dumps({'publications':[],'news':[{'id':'preserved'}],'doctoralStudents':[],'mastersStudents':[],'alumni':[]}),encoding='utf-8')
    def test_member_auth_save_and_public_approval(self):
        self.assertEqual(self.request('/api/admin/people')[0],401);self.assertEqual(self.request('/api/admin/people','PUT',{})[0],403)
        self.login();data=self.request('/api/admin/people')[1];members=data['members']+[dict(self.initial_members[0],id='member-pending',publicConsent=False)]
        body={'members':members,'revision':data['revision']}
        self.assertEqual(self.request('/api/admin/people','PUT',body,{'X-CSRF-Token':'wrong'})[0],403)
        self.assertEqual(self.request('/api/admin/people','PUT',body)[0],200)
        self.assertEqual(self.request('/api/admin/people','PUT',body)[0],409)
        self.assertEqual(len(self.request('/api/people')[1]),1)
        state=self.request('/api/admin/people')[1];state['members'][1]['publicConsent']=True
        self.assertEqual(self.request('/api/admin/people','PUT',{'members':state['members'],'revision':state['revision']})[0],200)
        self.assertEqual(len(self.request('/api/people')[1]),2)
        state=self.request('/api/admin/people')[1];state['members'][1]['deleted']=True
        self.assertEqual(self.request('/api/admin/people','PUT',{'members':state['members'],'revision':state['revision']})[0],200)
        self.assertEqual(len(self.request('/api/people')[1]),1)
        self.assertEqual(json.loads(self.record_file.read_text(encoding='utf-8'))['news'],[{'id':'preserved'}])
    def test_digital_analytics_bilingual_member_roundtrip(self):
        self.login();state=self.request('/api/admin/people')[1]
        member={**state['members'][0],'category':'digital-analytics','name':'Jiyeon Choi','nameKo':'최지연','interests':['Natural Language Processing','Recommender system']}
        self.assertEqual(self.request('/api/admin/people','PUT',{'members':[member],'revision':state['revision']})[0],200)
        saved=self.request('/api/people')[1][0]
        self.assertEqual(saved['category'],'digital-analytics');self.assertEqual(saved['nameKo'],'최지연');self.assertEqual(saved['interests'],member['interests'])
    def test_member_rejects_demo_unsafe_links_and_unregistered_relations(self):
        self.login();state=self.request('/api/admin/people')[1]
        for field,value in [('demo',True),('website','javascript:alert(1)'),('researchAreaIds',['missing']),('projectIds',['missing']),('publicationIds',['missing']),('photo','https://example.com/fake.png'),('color','<unsafe>')]:
            member={**state['members'][0],field:value}
            self.assertEqual(self.request('/api/admin/people','PUT',{'members':[member],'revision':state['revision']})[0],400,field)
        self.assertEqual(json.loads(self.member_file.read_text(encoding='utf-8')),self.initial_members)

if __name__=='__main__':__import__('unittest').main()
