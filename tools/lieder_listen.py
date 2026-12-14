# Baut aus tools/lieder_listen.txt die festen Playlists für das Lieder-Raten (public/lieder/listen/*.json + listen.json).
# Zeilenformat: Titel|Künstler|weitere Titel (mit / getrennt)|weitere Künstler (mit / getrennt); "# id | Name | Text | Farbe" beginnt eine Liste.
# Hörproben und Cover sucht der Browser beim Rundenstart selbst bei iTunes.
import json, re, unicodedata, os
hier = os.path.dirname(os.path.abspath(__file__))
ziel = os.path.join(hier, '..', 'public', 'lieder')
def norm(s):
    s = unicodedata.normalize('NFD', s.lower().replace('ß', 'ss'))
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in s if not unicodedata.combining(c)))
listen, akt = [], None
for z in open(os.path.join(hier, 'lieder_listen.txt'), encoding='utf-8'):
    z = z.strip()
    if not z: continue
    if z.startswith('#'):
        i, n, t, f = [x.strip() for x in z[1:].split('|')]
        akt = {'id': i, 'name': n, 'text': t, 'farbe': f, 'lieder': []}; listen.append(akt); continue
    t, k, ta, ka = (z.split('|') + ['', '', ''])[:4]
    if any(norm(l['t']) == norm(t) and norm(l['k']) == norm(k) for l in akt['lieder']): continue
    akt['lieder'].append({'t': t, 'k': k, 'ta': [x for x in ta.split('/') if x], 'ka': [x for x in ka.split('/') if x]})
alle = {'id': 'alle', 'name': 'Alles gemischt', 'text': 'Jede feste Liste auf einmal', 'farbe': '#7c6cf0', 'lieder': []}
for l in listen:
    for s in l['lieder']:
        if not any(norm(x['t']) == norm(s['t']) and norm(x['k']) == norm(s['k']) for x in alle['lieder']): alle['lieder'].append(s)
listen.insert(0, alle)
for l in listen:
    json.dump(l['lieder'], open(os.path.join(ziel, 'listen', l['id'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
CHARTS = [('charts', 'Charts', 'Die aktuellen iTunes-Charts', None, '#ff5c7a'), ('charts-hiphop', 'Charts Hip-Hop', 'Was gerade im Rap läuft', 18, '#4f8cff'),
          ('charts-pop', 'Charts Pop', 'Aktuelle Pop-Hits', 14, '#ff8fc4'), ('charts-dance', 'Charts Dance', 'Aktuelle Clubhits', 17, '#38d1c0'),
          ('charts-rock', 'Charts Rock', 'Aktuelle Rocksongs', 21, '#e0553d'), ('charts-alternative', 'Charts Alternative', 'Indie und Alternative', 20, '#9fb84a'),
          ('charts-deutsch', 'Charts Deutschpop', 'Aktueller Deutschpop', 50000066, '#f0b429'), ('charts-rnb', 'Charts R&B', 'Aktueller R&B und Soul', 15, '#b07cff')]
katalog = [{'id': l['id'], 'name': l['name'], 'text': l['text'], 'farbe': l['farbe'], 'anzahl': len(l['lieder'])} for l in listen]
katalog += [{'id': i, 'name': n, 'text': t, 'farbe': f, 'genre': g, 'charts': True} for i, n, t, g, f in CHARTS]
json.dump(katalog, open(os.path.join(ziel, 'listen.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for k in katalog: print(k['id'], k.get('anzahl', 'live'))
