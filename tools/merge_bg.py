"""Build combined backgrounds.json (+full/thumb) from V1.1 manifests. Usage: merge_bg.py OUT pack1:webpdir1 pack2:webpdir2 ..."""
import json, os, shutil, sys
OUT = sys.argv[1]; os.makedirs(OUT + '/full', exist_ok=True); os.makedirs(OUT + '/thumb', exist_ok=True)
KEEP = ['id', 'category', 'title', 'tags', 'themes', 'season', 'tone', 'ink', 'focal', 'safe', 'files', 'source', 'license', 'review']
assets, packs = [], []
for arg in sys.argv[2:]:
    man, web = arg.split(':')
    m = json.load(open(man, encoding='utf-8')); packs.append(m['project'])
    for a in m['assets']:
        P = a['production']
        rec = {k: a[k] for k in KEEP}
        rec['provenance'] = {'pack': m['project'], 'original_sha256': P['original']['sha256'], 'delivery_sha256': P['delivery']['sha256'],
                             'native': [P['original']['width'], P['original']['height']], 'upscaled': P.get('upscaled'), 'qc': P['qc']['score']}
        assets.append(rec)
        for d in ('full', 'thumb'): shutil.copy(f'{web}/{d}/{a["id"]}.webp', f'{OUT}/{d}/{a["id"]}.webp')
ids = [a['id'] for a in assets]; assert len(ids) == len(set(ids)), 'duplicate ids across packs'
json.dump({'schema': 'rrht-backgrounds/1.1', 'packs': packs, 'assets': assets}, open(OUT + '/backgrounds.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(assets), 'assets', packs)
