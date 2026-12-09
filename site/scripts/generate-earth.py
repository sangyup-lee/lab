"""Generate offline particle destinations from Natural Earth 1:50m land (public domain).

No third-party Python packages or browser geography library required.
Source ZIP is retained under data/; rerun with: python site/scripts/generate-earth.py
"""
import bisect
import hashlib
import json
import math
import struct
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
archive = ROOT / 'data/ne_50m_land.zip'
with zipfile.ZipFile(archive) as z:
    shp = z.read('ne_50m_land.shp')
    version = z.read('ne_50m_land.VERSION.txt').decode('utf-8').strip()
rings = []
offset = 100
while offset < len(shp):
    length = struct.unpack_from('>i', shp, offset + 4)[0] * 2
    record = shp[offset + 8:offset + 8 + length]
    offset += 8 + length
    if struct.unpack_from('<i', record)[0] != 5:
        continue
    parts, count = struct.unpack_from('<ii', record, 36)
    starts = list(struct.unpack_from('<' + 'i' * parts, record, 44)) + [count]
    points = list(struct.iter_unpack('<dd', record[44 + 4 * parts:]))
    rings.extend(points[starts[i]:starts[i + 1]] for i in range(parts))

# Scanline land mask at quarter-degree latitude spacing, including polygon holes.
rows = []
for row in range(720):
    lat = -90 + (row + .5) / 4
    intersections = []
    for ring in rings:
        if not min(p[1] for p in ring) <= lat <= max(p[1] for p in ring):
            continue
        for (ax, ay), (bx, by) in zip(ring, ring[1:]):
            if (ay > lat) != (by > lat):
                intersections.append(ax + (lat - ay) * (bx - ax) / (by - ay))
    rows.append(sorted(intersections))

def is_land(lon, lat):
    row = min(719, max(0, int((lat + 90) * 4)))
    return bisect.bisect_right(rows[row], lon) % 2 == 1

for lon, lat in [(127, 37.5), (15, 48), (20, 0), (134, -25), (-100, 40), (-60, -10), (47, -20), (-42, 72)]:
    assert is_land(lon, lat), (lon, lat)
for lon, lat in [(0, 0), (-140, 0), (0, -30), (80, -30)]:
    assert not is_land(lon, lat), (lon, lat)

land, sea = [], []
for i in range(30000):
    lat = math.degrees(math.asin(1 - 2 * (i + .5) / 30000))
    lon = math.degrees((i * 2.399963229728653) % (math.pi * 2) - math.pi)
    (land if is_land(lon, lat) else sea).append([round(lon, 5), round(lat, 5)])
destinations = []
for pool, count, kind in [(land, 1500, 1), (sea, 420, 0)]:
    destinations.extend(pool[int((i + .5) * len(pool) / count)] + [kind] for i in range(count))

# Coastline samples with approximately even spherical spacing. Avoid giving the
# most finely indented fjords all the dots: simplify each ring to ~0.65 degrees.
segments, cumulative, total = [], [], 0
for ring in rings:
    simple = [ring[0]]
    for point in ring[1:]:
        a = simple[-1]
        d = math.hypot((point[0] - a[0]) * math.cos(math.radians((point[1] + a[1]) / 2)), point[1] - a[1])
        if d >= .65:
            simple.append(point)
    if len(simple) < 3:
        continue
    simple.append(simple[0])
    for a, b in zip(simple, simple[1:]):
        if abs(a[0] - b[0]) > 180:
            continue  # Dateline closure is not a coastline.
        length = math.hypot((b[0] - a[0]) * math.cos(math.radians((a[1] + b[1]) / 2)), b[1] - a[1])
        if length:
            segments.append((a, b, total, length))
            total += length
            cumulative.append(total)
for i in range(1080):
    distance = (i + .5) * total / 1080
    a, b, start, length = segments[bisect.bisect_left(cumulative, distance)]
    u = (distance - start) / length
    destinations.append([round(a[0] + (b[0] - a[0]) * u, 5), round(a[1] + (b[1] - a[1]) * u, 5), 2])
assert len(destinations) == 3000
# Additional destinations are separate: never replace or reshuffle base particles.
occupied = {tuple(p[:2]) for p in destinations}
detail_land = [p for p in land if tuple(p) not in occupied]
details = [detail_land[int((i + .5) * len(detail_land) / 900)] + [1] for i in range(900)]
for i in range(600):
    distance = (i + .25) * total / 600
    a, b, start, length = segments[bisect.bisect_left(cumulative, distance)]
    u = (distance - start) / length
    details.append([round(a[0] + (b[0] - a[0]) * u, 5), round(a[1] + (b[1] - a[1]) * u, 5), 2])
assert len({tuple(p[:2]) for p in destinations + details}) == 4500
result = {
    'source': 'Natural Earth 1:50m land, v' + version,
    'url': 'https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/',
    'download': 'https://naciscdn.org/naturalearth/50m/physical/ne_50m_land.zip',
    'license': 'Public domain',
    'licenseUrl': 'https://www.naturalearthdata.com/about/terms-of-use/',
    'sourceSha256': hashlib.sha256(archive.read_bytes()).hexdigest(),
    'sampling': '1500 equal-area land, 1080 coastline, 420 equal-area ocean; degrees lon/lat; kind 0 ocean / 1 land / 2 coastline',
    'points': destinations,
    'detailSampling': '900 additional land, 600 interleaved coastline; globe-only fade layer',
    'detailPoints': details,
}
(ROOT / 'src/content/earth-particles.json').write_text(json.dumps(result, separators=(',', ':')) + '\n', encoding='utf-8')
print('Generated 3000 base + 1500 globe-only detail destinations.')
