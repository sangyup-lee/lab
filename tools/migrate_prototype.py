"""One-time, reviewable extraction of the approved prototype into site source files."""
from pathlib import Path
import re, json, hashlib, base64
from urllib.parse import unquote_to_bytes
from html import unescape

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / 'site'
raw = (ROOT / 'prototype/design10-hybrid-diverse-motion.html').read_bytes()
assert hashlib.sha256(raw).hexdigest() == '3bd866e1cd5eb4169176835e72268a936020ec796e4842972d5d98d88451ac1b'
source = raw.decode('utf-8')
pages = json.loads(re.search(r'const pages\s*=\s*({.*?});\s*\n', source, re.S)[1])
script = re.search(r'<script>(.*?)</script>', source, re.S)[1]

def write(name, text):
    p = SITE / name
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding='utf-8', newline='\n')

def save_json(name, value):
    write(name, json.dumps(value, ensure_ascii=False, indent=2) + '\n')

asset_map = {}
def extract_asset(match):
    uri = match[0]
    head, payload = uri.split(',', 1)
    data = base64.b64decode(payload) if ';base64' in head else unquote_to_bytes(payload)
    sha = hashlib.sha256(data).hexdigest()
    ext = { 'image/webp':'.webp', 'image/png':'.png', 'image/svg+xml':'.svg' }[head[5:].split(';')[0]]
    name = sha + ext
    path = SITE / 'public/assets' / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    asset_map[name] = {'sha256':sha, 'bytes':len(data), 'rights':'unverified', 'source':'approved-prototype'}
    return './assets/' + name

def assets(html):
    return re.sub(r'data:image/[^\s"\'\)]+', extract_asset, html)

# Keep CSS declaration order, selectors, and inline decorative SVGs verbatim.
css = re.search(r'<style>(.*?)</style>', source, re.S)[1]
write('src/styles/approved.css', css)
head = assets(source[:source.index('<style>')])
write('src/components/head.html', head)
body = source[source.index('</head><body>')+len('</head><body>'):source.index('<script>')]
before, rest = body.split('<main id="main">', 1)
_, after = rest.split('</main>', 1)
write('src/components/header.html', before)
write('src/components/footer.html', after)

copy = {}
def tokenize(html, prefix):
    parts = re.split(r'(<[^>]+>)', html)
    count = 0
    for i in range(0,len(parts),2):
        if parts[i].strip() and '{{card:' not in parts[i]:
            key = f'{prefix}.{count:03d}'
            copy[key] = unescape(parts[i])
            parts[i] = '{{text:' + key + '}}'
            count += 1
    return ''.join(parts)

cards = {}
for key,page in pages.items():
    markup = assets(page['main'])
    for card in re.findall(r'<article class="project-card".*?</article>', markup, re.S):
        slug = re.search(r'href="#/(project-[^"]+)"', card)[1]
        if slug in cards:
            assert cards[slug] == card
        cards[slug] = card
    pages[key]['main'] = markup

projects = []
for slug,card in cards.items():
    detail = pages[slug]['main']
    projects.append({'id':slug, 'slug':slug, 'title':unescape(re.search(r'<h1>(.*?)</h1>',detail)[1]),
        'areaIds':re.search(r'data-areas="([^"]+)"',card)[1].split(),
        'summary':unescape(re.search(r'<p class="dek">(.*?)</p>',detail)[1]),
        'question':unescape(re.search(r'<h2>Research question</h2><p>(.*?)</p>',detail)[1]),
        'approach':unescape(re.search(r'<h2>Approach</h2><p>(.*?)</p>',detail)[1]),
        'source':'approved-prototype', 'publicationStatus':'requires-rights-review'})
    write(f'src/components/cards/{slug}.html', tokenize(card, slug + '.card'))

routes = {}
for key,page in pages.items():
    markup = page['main']
    for slug,card in cards.items():
        markup = markup.replace(card, '{{card:' + slug + '}}')
    write(f'src/pages/{key}.html', tokenize(markup, key))
    routes[key] = {'title':page['title'], 'active':page['active'], 'template':key+'.html'}
for key,value in list(copy.items()):
    for project in projects:
        for field in ['title','summary','question','approach']:
            if value.strip() == project[field]:
                copy[key] = {'projectId':project['id'], 'field':field,
                    'prefix':value[:len(value)-len(value.lstrip())], 'suffix':value[len(value.rstrip()):]}
save_json('src/content/copy.json',copy)
save_json('src/content/routes.json',routes)
save_json('src/content/projects.json',projects)
save_json('src/content/records.json', {'publications':[], 'news':[], 'doctoralStudents':[], 'mastersStudents':[], 'alumni':[], 'labEmail':None})
save_json('src/content/assets.json',asset_map)

initialize = script[script.index('function initializePage'):script.index('let disposeSignature')]
initialize = 'let disposeReveal = () => {};\n' + initialize.replace('function initializePage() {', 'function initializePage() {\ndisposeReveal();').replace('  }, { threshold: .12 });', '  }, { threshold: .12 });\n  disposeReveal = () => observer.disconnect();')
write('src/ui/initialize.js', initialize)
home = script[script.index('let disposeSignature'):script.index('let disposeSub')]
sub = script[script.index('let disposeSub'):script.index('function mountPublicationSearch')]
write('src/motion/home.js',home)
write('src/motion/subpages.js',sub)
search = script[script.index('function mountPublicationSearch'):script.index('function renderPage')]
write('src/ui/publications.js', search)
write('src/router.js',script[script.index('function renderPage'):].replace('function renderPage() {','function renderPage() {\n  disposeReveal();'))
save_json('src/content/provenance.json', {'prototypeSha256':hashlib.sha256(raw).hexdigest(),
    'source':'prototype/design10-hybrid-diverse-motion.html', 'motion':'verbatim',
    'css':'verbatim', 'unconfirmedContent':'left empty', 'publicRights':'unverified'})
print('Extracted 11 routes, shared project cards, content, CSS, motion, and original image bytes.')
