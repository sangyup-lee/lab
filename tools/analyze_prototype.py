"""Read-only prototype inventory. Writes analysis artifacts, never implementation."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import unquote_to_bytes
import base64
import hashlib
import json
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'prototype/design10-hybrid-diverse-motion.html'
EXPECTED = '3bd866e1cd5eb4169176835e72268a936020ec796e4842972d5d98d88451ac1b'
MOTION = dict(index='C Random', about='B', research='A', projects='D',
              publications='B', people='C', news='B', contact='A', **{
    'project-ai-assisted-journalism': 'A', 'project-investor-communication': 'D',
    'project-ai-generated-music': 'B'})


class Inventory(HTMLParser):
    def __init__(self):
        super().__init__()
        self.text, self.images, self.links, self.ids = [], [], [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'img':
            self.images.append(a)
        if tag == 'a' and 'href' in a:
            self.links.append(a['href'])
        if a.get('id'):
            self.ids.append(a['id'])

    def handle_data(self, data):
        if data.strip():
            self.text.append(data.strip())


def main():
    raw = SOURCE.read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    assert digest == EXPECTED, 'Approved source hash differs; stop before proceeding.'
    html = raw.decode('utf-8')
    pages = json.loads(re.search(r'const pages\s*=\s*({.*?});\s*\n', html, re.S)[1])
    assert set(pages) == set(MOTION), 'Route set differs.'
    scripts = re.findall(r'<script[^>]*>(.*?)</script>', html, re.S)
    syntax = []
    for script in scripts:
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / 'prototype.js'
            path.write_text(script, encoding='utf-8')
            run = subprocess.run(['node', '--check', str(path)], capture_output=True, text=True)
            syntax.append({'passed': run.returncode == 0, 'output': run.stdout + run.stderr})
    assets, routes, bad_links = {}, [], []

    def asset(uri, use):
        header, payload = uri.split(',', 1)
        data = base64.b64decode(payload, validate=True) if ';base64' in header else unquote_to_bytes(payload)
        sha = hashlib.sha256(data).hexdigest()
        entry = assets.setdefault(sha, {'id': 'asset-' + sha[:12], 'sha256': sha,
            'mime': header[5:].split(';')[0], 'bytes': len(data), 'uses': [],
            'rights': 'unverified', 'proposedFilename': sha + {'image/png': '.png',
                'image/webp': '.webp', 'image/jpeg': '.jpg', 'image/svg+xml': '.svg'}.get(header[5:].split(';')[0], '.bin')})
        entry['uses'].append(use)
        return entry['id']

    favicon = re.search(r'<link rel="icon" href="([^"]+)"', html)[1]
    asset(favicon, {'route': 'shared', 'element': 'favicon'})
    css = re.search(r'<style>(.*?)</style>', html, re.S)[1]
    for index, uri in enumerate(re.findall(r"url\(['\"]?(data:image/[^'\")]+)", css)):
        asset(uri, {'route': 'index', 'element': 'CSS background', 'index': index})
    for key, page in pages.items():
        parsed = Inventory()
        parsed.feed(page['main'])
        images = []
        for index, image in enumerate(parsed.images):
            uri = image.get('src', '')
            aid = asset(uri, {'route': key, 'imageIndex': index, 'alt': image.get('alt'),
                'width': image.get('width'), 'height': image.get('height')}) if uri.startswith('data:') else uri
            images.append(aid)
        for link in parsed.links:
            if link.startswith('#/'):
                parts = link[2:].split('/')
                if parts[0] not in pages:
                    bad_links.append([key, link])
                elif len(parts) > 1:
                    dest = Inventory()
                    dest.feed(pages[parts[0]]['main'])
                    if parts[1] not in dest.ids:
                        bad_links.append([key, link])
        routes.append({'route': key, 'hash': '#/' + key, 'title': page['title'],
            'activeMenu': page['active'], 'motion': MOTION[key], 'images': images,
            'links': parsed.links, 'text': parsed.text})
    report = {'source': str(SOURCE.relative_to(ROOT)), 'bytes': len(raw), 'sha256': digest,
        'routeCount': len(routes), 'routes': routes, 'assets': list(assets.values()),
        'syntaxChecks': syntax, 'invalidInternalLinks': bad_links,
        'cssSha256': hashlib.sha256(css.encode()).hexdigest(),
        'inlineVectors': [{'route': key, 'sha256': hashlib.sha256(svg.encode()).hexdigest(),
            'bytes': len(svg.encode())} for key,page in pages.items()
            for svg in re.findall(r'<svg\b.*?</svg>', page['main'], re.S)],
        'scriptSha256': [hashlib.sha256(x.encode()).hexdigest() for x in scripts]}
    target = ROOT / 'reports'
    target.mkdir(exist_ok=True)
    (target / 'prototype-inventory.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    content = ['# 원본 콘텐츠 전수 추출', '', '원본에서 HTMLParser로 추출한 텍스트. 운영용 초기 데이터나 공개 권리 확인을 대신하지 않는다.', '']
    for route in routes:
        content += ['## ' + route['hash'], '', *route['text'], '']
    (target / 'SOURCE_CONTENT.md').write_text('\n\n'.join(content) + '\n', encoding='utf-8')
    assert not bad_links, bad_links
    assert all(x['passed'] for x in syntax), syntax
    print(json.dumps({'sha256': digest, 'routes': len(routes), 'uniqueAssets': len(assets),
        'assetSummary': [{k:v for k,v in a.items() if k != 'uses'} | {'useCount':len(a['uses'])} for a in assets.values()],
        'internalLinksValid': True, 'scriptSyntaxValid': True}, ensure_ascii=False))


if __name__ == '__main__':
    main()
