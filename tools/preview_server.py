"""Loopback-only QA server. The reference is read without modifying the source."""
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit, unquote
from http.cookies import SimpleCookie
import hashlib, hmac, json, mimetypes, os, re, secrets, shutil, subprocess, threading, time

from publication_admin import validate_publications
from people_admin import merge_members,public_members,validate_members

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'site/dist'
CONTENT = Path(os.environ.get('CCAI_CONTENT_FILE', ROOT / 'site/src/content/projects.json'))
PUBLICATIONS = Path(os.environ.get('CCAI_RECORDS_FILE', ROOT / 'site/src/content/records.json'))
PEOPLE = Path(os.environ.get('CCAI_PEOPLE_FILE', ROOT / 'site/src/content/people.json'))
PORT = int(os.environ.get('CCAI_PORT', '4173'))
PASSWORD = os.environ.get('CCAI_ADMIN_PASSWORD') or secrets.token_urlsafe(18)
SALT = secrets.token_bytes(16)
PASSWORD_HASH = hashlib.pbkdf2_hmac('sha256', PASSWORD.encode(), SALT, 180000)
SESSIONS, ATTEMPTS = {}, []
LOCK = threading.RLock()
TEST_SKIP_BUILD = False

def records():
    return json.loads(CONTENT.read_text(encoding='utf-8'))

def public_records(data):
    return [p for p in data if p.get('visibility', 'published') == 'published' and not p.get('deleted')]

def revision():
    return hashlib.sha256(CONTENT.read_bytes()).hexdigest()

def validate(data):
    if not isinstance(data, list) or len(data) > 1000:
        raise ValueError('Expected a project list of at most 1000 records.')
    ids = set()
    for p in data:
        if not isinstance(p, dict): raise ValueError('Invalid project.')
        project_id = p.get('id', '')
        if not re.fullmatch(r'project-[a-z0-9][a-z0-9-]{0,100}', project_id) or project_id in ids:
            raise ValueError('Project IDs must be unique project- slugs.')
        ids.add(project_id)
        if p.get('slug') != project_id: raise ValueError('Slug must match the project ID.')
        for field, limit in [('title',240), ('titleKo',240), ('researchFocus',20000), ('potentialVariablesNote',3000), ('summary',3000), ('question',10000), ('approach',10000), ('cardLabel',240), ('overview',20000), ('methods',10000), ('contributions',20000), ('findings',20000), ('funding',5000)]:
            value = p.get(field, '')
            if not isinstance(value,str) or len(value)>limit or field in ['title','summary'] and not value.strip(): raise ValueError('Invalid '+field)
        if p.get('visibility') not in ['published','private','draft','archived']: raise ValueError('Invalid visibility.')
        if p.get('status') not in [None,'planned','ongoing','completed']: raise ValueError('Invalid project status.')
        if not isinstance(p.get('featured'),bool) or not isinstance(p.get('deleted'),bool): raise ValueError('Invalid project flags.')
        scores=p.get('relevance',{})
        if not isinstance(scores,dict): raise ValueError('Invalid relevance.')
        for field in ['humans','ai','society']:
            value=scores.get(field)
            if value is not None and (isinstance(value,bool) or not isinstance(value,(int,float)) or not 0<=value<=100): raise ValueError('Relevance must be blank or 0–100.')
        for field in ['keywords','relatedProjectIds','areaIds','researchAreaIds','researchQuestions','researchers','relatedPublicationIds','potentialUserCharacteristics','potentialCompanionAttributes','potentialPersonalizationBehaviors']:
            values=p.get(field,[])
            if not isinstance(values,list) or len(values)>100 or any(not isinstance(v,str) or len(v)>(3000 if field=='researchQuestions' else 240) for v in values): raise ValueError('Invalid '+field)
        if any(v not in ['ai','css'] for v in p.get('areaIds',[])): raise ValueError('Invalid research area.')
        research_ids={a['id'] for a in json.loads((ROOT/'site/src/content/research.json').read_text(encoding='utf-8'))['areas']}
        if any(v not in research_ids for v in p.get('researchAreaIds',[])): raise ValueError('Unknown research area ID.')
        tags=p.get('projectTagIds',[])
        valid_tags={'human-ai-interaction','ai-agents','ai-ai-interaction','ai-agent-societies-collective-behavior','ai-society-emergent-phenomenon','computational-social-science','deep-learning','unstructured-big-data'}
        if not isinstance(tags,list) or len(tags)>len(valid_tags) or any(not isinstance(tag,str) or tag not in valid_tags for tag in tags) or len(set(tags))!=len(tags): raise ValueError('Invalid project tags.')
        publications=json.loads((ROOT/'site/src/content/records.json').read_text(encoding='utf-8'))['publications']
        if any(v not in {pub['id'] for pub in publications} for v in p.get('relatedPublicationIds',[])): raise ValueError('Unknown publication ID.')
        tools=p.get('researchTools',[])
        if not isinstance(tools,list) or len(tools)>50:raise ValueError('Invalid research tools.')
        for tool in tools:
            if not isinstance(tool,dict) or not isinstance(tool.get('label',''),str) or len(tool.get('label',''))>240 or not isinstance(tool.get('url'),str):raise ValueError('Invalid research tool link.')
            parsed_tool=urlsplit(tool['url'])
            if parsed_tool.scheme!='https' or not parsed_tool.hostname or parsed_tool.username or parsed_tool.password:raise ValueError('Research tools require HTTPS links.')
        graphic_types=['particle-fields','orbital-systems','behavioral-trajectories','dynamic-networks','organic-waves','information-flows','sound-patterns','market-dynamics','confidence-signals','behavioral-landscape','investment-trust','divergent-pathways','personalized-intelligence']
        if p.get('graphicType') is not None and p['graphicType'] not in graphic_types:raise ValueError('Unknown graphic type.')
        if p.get('projectMedia','graphic') not in ['graphic','image']:raise ValueError('Invalid project media choice.')
        if 'graphicColors' in p and (not isinstance(p['graphicColors'],list) or not 1<=len(p['graphicColors'])<=6 or any(not isinstance(c,str) or not re.fullmatch(r'#[a-fA-F0-9]{6}',c) for c in p['graphicColors'])):raise ValueError('Graphic colors must be HEX colors.')
        for field,lower,upper in [('graphicSeed',0,4294967295),('graphicDensity',8,240),('graphicAnimationSpeed',.05,2)]:
            if field in p and (isinstance(p[field],bool) or not isinstance(p[field],(int,float)) or not lower<=p[field]<=upper or field!='graphicAnimationSpeed' and p[field]!=int(p[field])):raise ValueError('Invalid '+field)
        if 'graphicMotion' in p and not isinstance(p['graphicMotion'],bool):raise ValueError('Invalid graphic motion setting.')
        url=p.get('detailUrl','')
        parsed=urlsplit(url)
        if url!='#/'+project_id and not (parsed.scheme=='https' and parsed.hostname and not parsed.username and not parsed.password): raise ValueError('Use this project detail route or an HTTPS URL.')
        image=p.get('image','')
        if image and (not re.fullmatch(r'\./assets/[a-f0-9]{64}\.(webp|png)',image) or not (DIST / image[2:]).is_file()): raise ValueError('Choose an existing approved image or leave it blank.')
    if any(link not in ids for p in data for link in p.get('relatedProjectIds',[])): raise ValueError('Unknown related project ID.')
    return data

def member_records():return merge_members(json.loads(PEOPLE.read_text(encoding='utf-8')),json.loads(PUBLICATIONS.read_text(encoding='utf-8')))
def member_revision():return hashlib.sha256(PEOPLE.read_bytes()+PUBLICATIONS.read_bytes()).hexdigest()

class Preview(BaseHTTPRequestHandler):
    def json(self, code, data, cookie=None):
        content=json.dumps(data,ensure_ascii=False).encode()
        self.send_response(code);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        if cookie:self.send_header('Set-Cookie',cookie)
        self.send_header('Content-Length',str(len(content)));self.end_headers();self.wfile.write(content)

    def session(self):
        try:
            cookie=SimpleCookie(self.headers.get('Cookie',''));key=cookie['ccai_admin'].value
            session=SESSIONS.get(key)
            return session if session and session['expires']>time.time() else None
        except (KeyError,ValueError):return None

    def origin_ok(self):
        expected={f'127.0.0.1:{PORT}',f'localhost:{PORT}'}
        return self.headers.get('Host') in expected and self.headers.get('Origin') in {'http://'+host for host in expected}

    def do_GET(self):
        path = unquote(urlsplit(self.path).path)
        if self.headers.get('Host') not in {f'127.0.0.1:{PORT}',f'localhost:{PORT}'}:
            self.send_error(403);return
        if path in ['/api/people','/api/admin/people']:
            if path.startswith('/api/admin/') and not self.session():self.json(401,{'error':'Sign in required.'});return
            with LOCK:
                members=member_records()
                if path=='/api/people':self.json(200,public_members(members))
                else:self.json(200,{'members':members,'revision':member_revision(),'areas':json.loads((ROOT/'site/src/content/research.json').read_text(encoding='utf-8'))['areas'],'projects':records(),'publications':json.loads(PUBLICATIONS.read_text(encoding='utf-8'))['publications']})
            return
        if path=='/api/publications':
            with LOCK:self.json(200,[p for p in public_records(json.loads(PUBLICATIONS.read_text(encoding='utf-8'))['publications']) if not p.get('sample')])
            return
        if path=='/api/admin/publications':
            if not self.session():self.json(401,{'error':'Sign in required.'});return
            with LOCK:self.json(200,{'publications':json.loads(PUBLICATIONS.read_text(encoding='utf-8'))['publications'],'revision':hashlib.sha256(PUBLICATIONS.read_bytes()).hexdigest(),'areas':json.loads((ROOT/'site/src/content/research.json').read_text(encoding='utf-8'))['areas'],'projects':records()})
            return
        if path=='/api/projects': self.json(200,public_records(records()));return
        if path in ['/api/admin/session','/api/admin/projects']:
            session=self.session()
            if not session:self.json(401,{'error':'Sign in required.'});return
            with LOCK:self.json(200,{'csrf':session['csrf']} if path.endswith('session') else {'projects':records(),'revision':revision()})
            return
        if path == '/reference.html':
            file = ROOT / 'prototype/design10-hybrid-diverse-motion.html'
        else:
            file = (DIST / (path.lstrip('/') or 'index.html')).resolve()
            if not file.is_relative_to(DIST.resolve()):
                self.send_error(403)
                return
        if not file.is_file():
            self.send_error(404)
            return
        content = file.read_bytes()
        self.send_response(200)
        self.send_header('Content-Type', mimetypes.guess_type(file.name)[0] or 'application/octet-stream')
        self.send_header('Content-Length', str(len(content)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(content)

    def body(self):
        size=int(self.headers.get('Content-Length','0'))
        if self.headers.get('Content-Type','').split(';')[0]!='application/json' or not 0<size<=2000000: raise ValueError('Invalid JSON request.')
        value=json.loads(self.rfile.read(size))
        if not isinstance(value,dict):raise ValueError('Expected a JSON object.')
        return value

    def do_POST(self):
        if not self.origin_ok():self.json(403,{'error':'Same-origin request required.'});return
        try:body=self.body()
        except (ValueError,TypeError):self.json(400,{'error':'Invalid request.'});return
        if self.path=='/api/admin/login':
            now=time.time()
            with LOCK:
                ATTEMPTS[:]=[t for t in ATTEMPTS if t>now-60]
                if len(ATTEMPTS)>=10:self.json(429,{'error':'Try again in one minute.'});return
                ATTEMPTS.append(now)
            password=body.get('password','')
            if not isinstance(password,str) or len(password)>1000 or not hmac.compare_digest(hashlib.pbkdf2_hmac('sha256',password.encode(),SALT,180000),PASSWORD_HASH):self.json(401,{'error':'Invalid password.'});return
            token=secrets.token_urlsafe(32);csrf=secrets.token_urlsafe(24);SESSIONS[token]={'csrf':csrf,'expires':now+28800}
            self.json(200,{'csrf':csrf},f'ccai_admin={token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800');return
        if self.path=='/api/admin/logout':
            session=self.session()
            if not session or not hmac.compare_digest(self.headers.get('X-CSRF-Token',''),session['csrf']):self.json(403,{'error':'Invalid session.'});return
            cookie=SimpleCookie(self.headers.get('Cookie',''));SESSIONS.pop(cookie['ccai_admin'].value,None)
            self.json(200,{'ok':True},'ccai_admin=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');return
        self.json(404,{'error':'Not found.'})

    def do_PUT(self):
        if self.path=='/api/admin/people':
            session=self.session()
            if not self.origin_ok() or not session or not hmac.compare_digest(self.headers.get('X-CSRF-Token',''),session['csrf']):self.json(403,{'error':'Administrator authorization required.'});return
            try:
                body=self.body()
                with LOCK:
                    if body.get('revision')!=member_revision():self.json(409,{'error':'Members changed. Reload before saving.'});return
                    data=validate_members(body.get('members'),{a['id'] for a in json.loads((ROOT/'site/src/content/research.json').read_text(encoding='utf-8'))['areas']},{p['id'] for p in records()},{p['id'] for p in json.loads(PUBLICATIONS.read_text(encoding='utf-8'))['publications']},DIST)
                    before=PEOPLE.read_bytes();pending=PEOPLE.with_suffix('.pending');pending.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');pending.replace(PEOPLE)
                    if not TEST_SKIP_BUILD and os.environ.get('CCAI_SKIP_BUILD')!='1':
                        result=subprocess.run([shutil.which('node') or 'node',str(ROOT/'site/scripts/build.mjs'),'--preview-samples'],cwd=ROOT/'site',capture_output=True,text=True)
                        if result.returncode:PEOPLE.write_bytes(before);raise ValueError('Build failed; member data was restored.')
                    self.json(200,{'members':member_records(),'revision':member_revision()})
            except (ValueError,TypeError,OSError) as error:self.json(400,{'error':str(error)})
            return
        if self.path=='/api/admin/publications':
            session=self.session()
            if not self.origin_ok() or not session or not hmac.compare_digest(self.headers.get('X-CSRF-Token',''),session['csrf']):self.json(403,{'error':'Administrator authorization required.'});return
            try:
                body=self.body()
                with LOCK:
                    before=PUBLICATIONS.read_bytes()
                    if body.get('revision')!=hashlib.sha256(before).hexdigest():self.json(409,{'error':'Publications changed. Reload before saving.'});return
                    content=json.loads(before)
                    content['publications']=validate_publications(body.get('publications'),{a['id'] for a in json.loads((ROOT/'site/src/content/research.json').read_text(encoding='utf-8'))['areas']},{p['id'] for p in records()},DIST)
                    pending=PUBLICATIONS.with_suffix('.pending');pending.write_text(json.dumps(content,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');pending.replace(PUBLICATIONS)
                    if not TEST_SKIP_BUILD and os.environ.get('CCAI_SKIP_BUILD')!='1':
                        result=subprocess.run([shutil.which('node') or 'node',str(ROOT/'site/scripts/build.mjs'),'--preview-samples'],cwd=ROOT/'site',capture_output=True,text=True)
                        if result.returncode:PUBLICATIONS.write_bytes(before);raise ValueError('Build failed; data was restored.')
                    self.json(200,{'publications':content['publications'],'revision':hashlib.sha256(PUBLICATIONS.read_bytes()).hexdigest()})
            except (ValueError,TypeError,OSError) as error:self.json(400,{'error':str(error)})
            return
        if self.path!='/api/admin/projects':self.json(404,{'error':'Not found.'});return
        session=self.session()
        if not self.origin_ok() or not session or not hmac.compare_digest(self.headers.get('X-CSRF-Token',''),session['csrf']):self.json(403,{'error':'Administrator authorization required.'});return
        try:
            body=self.body();data=validate(body.get('projects'))
            with LOCK:
                if body.get('revision')!=revision():self.json(409,{'error':'Projects changed. Reload before saving.'});return
                before=CONTENT.read_bytes();temporary=CONTENT.with_suffix('.pending')
                temporary.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');temporary.replace(CONTENT)
                if not TEST_SKIP_BUILD and os.environ.get('CCAI_SKIP_BUILD')!='1':
                    result=subprocess.run([shutil.which('node') or 'node',str(ROOT/'site/scripts/build.mjs'),'--preview-samples'],cwd=ROOT/'site',capture_output=True,text=True)
                    if result.returncode:
                        CONTENT.write_bytes(before);raise ValueError('Build failed; data was restored.')
                self.json(200,{'projects':data,'revision':revision()})
        except (ValueError,TypeError,OSError) as error:self.json(400,{'error':str(error)})

if __name__=='__main__':
    print(f'Local: http://127.0.0.1:{PORT}',flush=True)
    if 'CCAI_ADMIN_PASSWORD' not in os.environ:print('Local administrator password (process lifetime only): '+PASSWORD,flush=True)
    print(f'Admin: http://127.0.0.1:{PORT}/admin/projects.html',flush=True)
    ThreadingHTTPServer(('127.0.0.1',PORT),Preview).serve_forever()
