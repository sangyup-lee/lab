"""Publication validation for the loopback editor; never supplies scholarly metadata."""
import json, re
from urllib.parse import urlsplit

def validate_publications(data, research_ids, project_ids, dist):
    if not isinstance(data, list) or len(data)>10000: raise ValueError('Expected a publication list of at most 10000 records.')
    ids=set()
    for p in data:
        if not isinstance(p,dict): raise ValueError('Invalid publication.')
        pid=p.get('id','')
        if not isinstance(pid,str) or not re.fullmatch(r'[a-z][a-z0-9-]{0,120}',pid) or pid in ids: raise ValueError('Use unique publication IDs (lowercase letters, numbers and hyphens).')
        ids.add(pid)
        if p.get('sample'): raise ValueError('Design samples cannot be stored as real publications.')
        for field,limit in [('title',1000),('description',5000),('summary',5000),('venue',1000),('journal',1000),('type',100),('abstract',50000),('citation',20000),('volume',100),('issue',100),('pages',100),('doi',2000),('url',3000),('articleUrl',3000),('externalUrl',3000)]:
            value=p.get(field,'')
            if not isinstance(value,str) or len(value)>limit or field=='title' and not value.strip(): raise ValueError('Invalid '+field)
        authors=p.get('authors',[])
        if not isinstance(authors,(str,list)) or len(authors)>10000: raise ValueError('Invalid authors.')
        if isinstance(authors,list) and any(not isinstance(a,(str,dict)) or isinstance(a,dict) and not isinstance(a.get('name'),str) for a in authors): raise ValueError('Invalid author names.')
        year=p.get('year')
        if year not in [None,''] and (isinstance(year,bool) or not re.fullmatch(r'\d{4}',str(year))): raise ValueError('Year must be blank or four digits.')
        if p.get('visibility','published') not in ['published','private','draft','archived']: raise ValueError('Invalid visibility.')
        for flag in ['featured','deleted']:
            if flag in p and not isinstance(p[flag],bool): raise ValueError('Invalid '+flag)
        for field in ['keywords','researchAreaIds','relatedProjectIds','domains','tags']:
            values=p.get(field,[])
            if not isinstance(values,list) or len(values)>100 or any(not isinstance(v,str) or len(v)>1000 for v in values): raise ValueError('Invalid '+field)
        if any(v not in research_ids for v in p.get('researchAreaIds',[])): raise ValueError('Unknown research area.')
        if any(v not in project_ids for v in p.get('relatedProjectIds',[])): raise ValueError('Unknown project.')
        if any(v not in ['humans','ai','society'] for v in p.get('domains',[])): raise ValueError('Unknown H–A–S domain.')
        for field in ['url','articleUrl','externalUrl']:
            value=p.get(field)
            if value:
                u=urlsplit(value)
                if u.scheme not in ['https','http'] or not u.hostname or u.username or u.password: raise ValueError('Article links must use HTTP or HTTPS.')
        if p.get('media','graphic') not in ['graphic','image']: raise ValueError('Invalid media setting.')
        image=p.get('image','')
        if image and (not re.fullmatch(r'\./assets/[a-f0-9]{64}\.(webp|png)',image) or not (dist/image[2:]).is_file()): raise ValueError('Choose an existing approved image.')
        if p.get('graphicType') and p['graphicType'] not in ['particle-fields','orbital-systems','behavioral-trajectories','dynamic-networks','organic-waves','information-flows','sound-patterns','market-dynamics','publication-flows','data-landscape','knowledge-layers']: raise ValueError('Unknown graphic type.')
        if 'graphicColors' in p and (not isinstance(p['graphicColors'],list) or not 1<=len(p['graphicColors'])<=6 or any(not isinstance(c,str) or not re.fullmatch(r'#[0-9a-fA-F]{6}',c) for c in p['graphicColors'])): raise ValueError('Invalid graphic palette.')
    return data
