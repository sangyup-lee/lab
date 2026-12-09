"""Publication API checks use temporary records only, never live lab content."""
import json, tempfile, unittest
from pathlib import Path
from test_project_admin import ProjectAdminTest

class PublicationAdminTest(ProjectAdminTest):
    def setUp(self):
        super().setUp()
        self.record_path=Path(self.temp.name)/'isolated-records.json'
        self.server_module.PUBLICATIONS=self.record_path
        self.fixture={'publications':[{'id':'fixture-paper','title':'Isolated fixture','year':2025,'authors':['Fixture author'],'visibility':'published','domains':['ai']}], 'news':[{'id':'untouched'}]}
        self.record_path.write_text(json.dumps(self.fixture),encoding='utf-8')
    def test_publication_auth_and_save(self):
        self.assertEqual(self.request('/api/admin/publications')[0],401)
        self.assertEqual(self.request('/api/admin/publications','PUT',{})[0],403)
        self.login();data=self.request('/api/admin/publications')[1]
        papers=data['publications'];papers[0]['featured']=True;papers[0]['domains']=['humans','ai'];papers.append({'id':'private-fixture','title':'Private','visibility':'private'})
        body={'publications':papers,'revision':data['revision']}
        self.assertEqual(self.request('/api/admin/publications','PUT',body,{'X-CSRF-Token':'invalid'})[0],403)
        self.assertEqual(self.request('/api/admin/publications','PUT',body)[0],200)
        self.assertEqual(self.request('/api/admin/publications','PUT',body)[0],409)
        public=self.request('/api/publications')[1];self.assertEqual(len(public),1);self.assertTrue(public[0]['featured'])
        saved=json.loads(self.record_path.read_text(encoding='utf-8'));self.assertEqual(saved['news'],self.fixture['news']);self.assertEqual(saved['publications'][0]['authors'],['Fixture author'])
    def test_publication_rejects_samples_and_bad_links(self):
        self.login();data=self.request('/api/admin/publications')[1]
        for key,value in [('sample',True),('url','javascript:alert(1)'),('domains',['invented']),('researchAreaIds',['invented']),('relatedProjectIds',['invented']),('graphicColors',['<script>'])]:
            paper={**data['publications'][0],key:value}
            self.assertEqual(self.request('/api/admin/publications','PUT',{'publications':[paper],'revision':data['revision']})[0],400,key)
        self.assertEqual(json.loads(self.record_path.read_text(encoding='utf-8')),self.fixture)

if __name__=='__main__':unittest.main()
