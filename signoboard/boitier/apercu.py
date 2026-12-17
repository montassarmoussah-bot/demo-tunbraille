"""SignoBoard · images d'aperçu des pièces du boîtier (STL → PNG), sans logiciel de CAO : projection, ombrage et tri en profondeur.
python apercu.py   (Python 3 avec numpy et Pillow)
by TunBraille · Project STEM4ALL"""
import os, struct
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
STL = os.path.join(HERE, 'stl')


def load(name):
    d = open(os.path.join(STL, name), 'rb').read(); n = struct.unpack('<I', d[80:84])[0]
    rec = np.frombuffer(d[84:84 + 50 * n], dtype=[('n', '<f4', 3), ('v', '<f4', (3, 3)), ('a', '<u2')])
    return rec['v'].astype(np.float64)


def render(tris, out, view=(-0.55, -0.85, 0.75), size=(1800, 1300), colors=None, title=''):
    v = np.array(view); v /= np.linalg.norm(v)
    right = np.cross([0, 0, 1], v); right /= np.linalg.norm(right); up = np.cross(v, right)
    allp = np.concatenate(tris)
    pts = allp.reshape(-1, 3); px, py = pts @ right, pts @ up
    sx, sy = (size[0] - 80) / (px.max() - px.min()), (size[1] - 120) / (py.max() - py.min()); s = min(sx, sy)
    ox, oy = (size[0] - s * (px.max() + px.min())) / 2, (size[1] + 40 + s * (py.max() + py.min())) / 2
    img = Image.new('RGB', size, (246, 247, 249)); dr = ImageDraw.Draw(img)
    light = np.array([-0.3, -0.5, 1.0]); light /= np.linalg.norm(light)
    items = []
    for t, col in zip(tris, colors):
        n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
        vis = n @ v > 0                                            # faces tournées vers l'œil
        t = t[vis]; n = n[vis]
        sh = 0.45 + 0.55 * np.clip(n @ light, 0, 1)
        depth = (t.mean(1) @ v)
        for tri, k, d in zip(t, sh, depth):
            items.append((d, tri, tuple(int(c * k) for c in col)))
    items.sort(key=lambda a: a[0])
    for _, tri, c in items:
        dr.polygon([(ox + s * (p @ right), oy - s * (p @ up)) for p in tri], fill=c, outline=c)
    try:
        f1, f2 = ImageFont.truetype('arial.ttf', 30), ImageFont.truetype('arial.ttf', 22)
    except OSError:
        f1 = f2 = ImageFont.load_default()
    dr.text((30, 20), title, fill=(19, 32, 41), font=f1)
    dr.text((30, size[1] - 40), 'SignoBoard rév. C · by TunBraille · Project STEM4ALL', fill=(90, 100, 110), font=f2)
    img.save(out); print('image :', os.path.basename(out), len(items), 'faces')


if __name__ == '__main__':
    base, plaque, man = load('SignoBoard_base.stl'), load('SignoBoard_plaque_tactile_FR.stl'), load('SignoBoard_entretoises_x4.stl')
    render([plaque], os.path.join(HERE, 'apercu_plaque.png'), view=(0.0, -0.3, 1.0), colors=[(240, 200, 60)], title='Plaque tactile (braille français), vue de dessus')
    render([base], os.path.join(HERE, 'apercu_base.png'), view=(0.35, -0.9, 0.8), colors=[(70, 110, 200)], title='Base : entretoises de 8 mm, passage de la prise 7–12 V, encoches pour les doigts')
    monte = load('SignoBoard_apercu_monte.stl')
    render([monte], os.path.join(HERE, 'apercu_monte.png'), view=(0.35, -0.9, 0.8), colors=[(150, 160, 170)], title='Carte montée dans la base, sous la plaque tactile')
