"""Gộp hình gốc thành một atlas rồi nhúng vào index.html. Chạy: python3 nguon/build.py (cần Pillow)."""
import base64, colorsys, glob, io, json, os
from PIL import Image
R = os.path.dirname(os.path.abspath(__file__)); G = R + '/goc/'; T = G + 'Seasonal Tilesets/'
items = []                                       # (ảnh, hàm nhận vị trí)
def add(im, put): items.append((im, put))

def soften(im, sat=.80, lift=.05):
    """Cảnh gốc màu rất gắt; hạ xuống một chút cho ăn với màu lông."""
    im = im.convert('RGBA'); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a:
                h, s, v = colorsys.rgb_to_hsv(r/255, g/255, b/255)
                c = colorsys.hsv_to_rgb(h, s*sat, v*(1-lift)+lift); px[x, y] = tuple(round(k*255) for k in c) + (a,)
    return im

ANIM = {'idle': 'idle', 'walk': 'walk', 'run': 'run', 'sit': 'sitting', 'lick1': 'licking1', 'lick2': 'licking2', 'itch': 'itch',
        'talk': ('meow', 'bark'), 'stretch': 'stretching', 'lie': ('laying', 'lyingdown'), 'sleep': ('sleeping1', 'sleeping'), 'sleep2': 'sleeping2'}
pets = {}
def pet(key, folder, cell, name, kind):
    fs = {os.path.basename(f)[:-4].lower().replace(' ', '').replace('-', ''): f for f in glob.glob(folder + '/*.png')}
    strips = {}
    for a, pats in ANIM.items():
        pats = (pats,) if isinstance(pats, str) else pats
        hit = next((f for p in pats for k, f in fs.items() if k.endswith(p) or (a == 'itch' and 'itch' in k)), None)
        if hit:
            im = Image.open(hit).convert('RGBA'); strips[a] = [im.crop((i*cell, 0, (i+1)*cell, im.height)) for i in range(im.width//cell)]
    ground = max(f.getbbox()[3] for f in strips['idle'] + strips['walk'])
    P = pets[key] = {'name': name, 'kind': kind, 'anim': {}}
    for a, frs in strips.items():
        P['anim'][a] = [None]*len(frs)
        for i, f in enumerate(frs):
            b = f.getbbox()
            def put(x, y, a=a, i=i, b=b): P['anim'][a][i] = [x, y, b[2]-b[0], b[3]-b[1], b[0]-cell//2, ground-b[1]]
            add(f.crop(b), put)
    b = strips['idle'][0].getbbox(); P['w'] = b[2]-b[0]; P['h'] = b[3]-b[1]
for i, n in enumerate(['Mun', 'Vàng', 'Xiêm', 'Mướp', 'Bông', 'Trụi'], 1): pet(f'cat{i}', G + f'Pet Cats Pack/Cat-{i}', 50, n, 'cat')
for i, (d, n) in enumerate(zip(sorted(glob.glob(G + 'Pet Dogs Pack/Dog-*')), ['Mật', 'Đậu', 'Đốm', 'Xám', 'Gấu', 'Sói']), 1): pet(f'dog{i}', d, 100, n, 'dog')

spr = {}
def cut(name, file, box, soft=True):
    im = Image.open(T + file).convert('RGBA').crop(box)
    add(soften(im) if soft else im, lambda x, y, n=name, s=im.size: spr.__setitem__(n, [x, y, *s]))
g, a, t, w, m = '1 - Grassland/', '2 - Autumn Forest/', '3 - Tropics/', '4 - Winter World/', '5 - Misc. universal tiles/'
E16 = '_entities (16 x 16).png'
for n, f, b in [
    ('tree', g+'Grassland'+E16, (21,19,59,64)), ('treeF', g+'Grassland'+E16, (149,19,187,64)), ('pine', g+'Grassland'+E16, (83,20,125,64)),
    ('bush', g+'Grassland'+E16, (16,84,32,96)), ('sign', g+'Grassland'+E16, (49,81,63,96)), ('fence', g+'Grassland'+E16, (81,81,128,96)),
    ('treeBox', g+'Extra_plants (16 x 16).png', (17,16,63,64)), ('flowerBox', g+'Extra_plants (16 x 16).png', (87,46,137,64)),
    ('treeO', a+'Autumn'+E16, (19,20,61,64)), ('fenceO', a+'Autumn'+E16, (145,17,192,32)), ('bushO', a+'Autumn'+E16, (16,84,32,96)), ('leaves', a+'Autumn'+E16, (49,92,63,96)),
    ('palm', t+'Tropics'+E16, (26,27,55,64)), ('fenceT', t+'Tropics'+E16, (86,48,122,64)), ('rock', t+'Tropics'+E16, (144,52,160,64)),
    ('treeW', w+'Winter'+E16, (19,20,61,64)), ('pineW', w+'Winter'+E16, (83,20,125,64)), ('fenceW', w+'Winter'+E16, (145,16,192,32)), ('bushW', w+'Winter'+E16, (16,84,32,96)), ('snow', w+'Winter'+E16, (52,91,76,96)),
    ('bench', m+'Snack_machine_Bench_Trash_bin (16 x 16).png', (52,31,92,48)), ('bin', m+'Snack_machine_Bench_Trash_bin (16 x 16).png', (98,33,110,48)),
    *[(f'flower{i}', m+'Flowers (16 x 16).png', b) for i, b in enumerate([(3,7,12,16),(20,7,29,16),(36,7,45,16),(51,7,60,16)])],
    *[(f'ground{i}', f+'Terrain (16 x 16).png', (64,16,80,23)) for i, f in enumerate([g, a, t, w])]]: cut(n, f, b)
vfx = Image.open(G + 'Pet Cats Pack/Meow-VFX/Meow-VFX.png').convert('RGBA')
for i in range(3): add(vfx.crop((i*16, 0, i*16+16, 16)), lambda x, y, i=i: spr.__setitem__(f'talk{i}', [x, y, 16, 16]))

W = 512; x = y = h = 0; at = Image.new('RGBA', (W, 2048)); same = {}
for im, put in sorted(items, key=lambda q: -q[0].height):
    k = (im.size, im.tobytes())
    if k in same: put(*same[k]); continue
    if x + im.width + 1 > W: x = 0; y += h + 1; h = 0
    at.paste(im, (x, y)); same[k] = (x, y); put(x, y); x += im.width + 1; h = max(h, im.height)
at = at.crop((0, 0, W, y + h)); at.save(R + '/atlas.png', optimize=True)

def uri(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
def bg(f): return soften(Image.open(T + f), .62, .16).quantize(64) if 'color' in f or 'Distant' in f or 'Big' in f else soften(Image.open(T + f), .62, .16)
B = 'Background parts/'
walls = [[bg(g+B+f) for f in ('5 - Sky_color.png', '4 - Cloud_cover_2.png', '3 - Cloud_cover_1.png', '2 - Hills.png')],
         [bg(a+B+f) for f in ('6 - Distant_trees.png',)],
         [bg(t+B+os.path.basename(f)) for f in [glob.glob(T+t+B+k)[0] for k in ('5*', '4*', '3*', '1*')]],
         [bg(w+B+os.path.basename(f)) for f in [glob.glob(T+w+B+k)[0] for k in ('3*', '2*')]]]
data = {'pets': pets, 'spr': spr}
json.dump(data, open(R + '/atlas.json', 'w'), ensure_ascii=False)
page = open(R + '/app.html').read()
page = page.replace('/*DATA*/null', json.dumps(data, ensure_ascii=False, separators=(',', ':'))).replace('/*ATLAS*/', uri(at)).replace('/*WALLS*/null', json.dumps([[uri(i) for i in s] for s in walls]))
open(R + '/../index.html', 'w').write(page)
print('atlas', at.size, 'index.html', len(page)//1024, 'KB', {k: (v['w'], v['h'], len(v['anim'])) for k, v in pets.items()})
