"""Local member schema and legacy read adapter; does not invent member facts."""
import json,re
from urllib.parse import urlsplit

def merge_members(items,records):
    merged={}
    for key,category in [('doctoralStudents','doctoral'),('mastersStudents','masters'),('alumni','alumni')]:
        for i,p in enumerate(records.get(key,[])):
            if not isinstance(p,dict):continue
            value={**p,'id':p.get('id') or f'member-legacy-{category}-{i}','name':p.get('name') or p.get('nameEn',''),'category':category}
            merged[value['id']]=value
    for p in items:merged[p['id']]=p
    return sorted(merged.values(),key=lambda p:p.get('displayOrder',0))

def public_members(items):return [p for p in items if not p.get('demo') and not p.get('deleted') and p.get('visibility')=='published' and p.get('publicConsent') is True]

def validate_members(items,research_ids,project_ids,publication_ids,dist):
    if not isinstance(items,list) or len(items)>1000:raise ValueError('Expected a member list of at most 1000 records.')
    ids=set()
    for p in items:
        if not isinstance(p,dict):raise ValueError('Invalid member.')
        mid=p.get('id','')
        if not isinstance(mid,str) or not re.fullmatch(r'member-[a-z0-9][a-z0-9-]{0,100}',mid) or mid in ids:raise ValueError('Use unique member- IDs.')
        ids.add(mid)
        if p.get('demo'):raise ValueError('Demo members are kept in a separate preview file and cannot be saved as real members.')
        for key,limit in [('name',240),('nameKo',240),('initials',30),('position',300),('affiliation',1000),('bio',30000),('email',300),('profileUrl',3000),('website',3000),('scholar',3000),('orcid',3000),('degree',500),('period',500),('currentAffiliation',1000)]:
            value=p.get(key,'')
            if not isinstance(value,str) or len(value)>limit or key=='name' and not value.strip():raise ValueError('Invalid '+key)
        if p.get('category') not in ['pi','doctoral','masters','digital-analytics','assistant','other','collaborator','alumni']:raise ValueError('Invalid member category.')
        if p.get('visibility','draft') not in ['published','private','draft','archived']:raise ValueError('Invalid visibility.')
        if not isinstance(p.get('publicConsent',False),bool):raise ValueError('Invalid public approval.')
        for flag in ['deleted','demo']:
            if flag in p and not isinstance(p[flag],bool):raise ValueError('Invalid '+flag)
        if not isinstance(p.get('displayOrder',0),int) or isinstance(p.get('displayOrder'),bool):raise ValueError('Invalid display order.')
        if not re.fullmatch(r'#[a-fA-F0-9]{6}',p.get('color','#435C7A')):raise ValueError('Use a HEX graphic color.')
        for key in ['interests','education','researchAreaIds','projectIds','publicationIds']:
            values=p.get(key,[])
            if not isinstance(values,list) or len(values)>100 or any(not isinstance(v,str) or len(v)>3000 for v in values):raise ValueError('Invalid '+key)
        for key,allowed in [('researchAreaIds',research_ids),('projectIds',project_ids),('publicationIds',publication_ids)]:
            if any(v not in allowed for v in p.get(key,[])):raise ValueError('Unknown '+key)
        for key in ['profileUrl','website','scholar','orcid']:
            if p.get(key):
                u=urlsplit(p[key])
                if u.scheme!='https' or not u.hostname or u.username or u.password:raise ValueError('Profile links require HTTPS.')
        if p.get('email') and not re.fullmatch(r'[^\s@]+@[^\s@]+\.[^\s@]+',p['email']):raise ValueError('Invalid email.')
        photo=p.get('photo','')
        if photo and (not re.fullmatch(r'\./assets/[a-f0-9]{64}\.(webp|png)',photo) or not (dist/photo[2:]).is_file()):raise ValueError('Choose an existing approved photo or leave blank.')
    return items
