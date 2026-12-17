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


def render(tris, out, view, size=(1900, 1420), colors=None, title='', ss=2):
    """tampon de profondeur : chaque pixel garde la face la plus proche de l'œil ; rendu en double taille puis réduit"""
    v = np.array(view, float); v /= np.linalg.norm(v); right = np.cross([0, 0, 1], v); right /= np.linalg.norm(right); up = np.cross(v, right)
    WW, HH = size[0] * ss, size[1] * ss; pts = np.concatenate(tris).reshape(-1, 3); px, py = pts @ right, pts @ up
    s = min((WW - 90 * ss) / np.ptp(px), (HH - 190 * ss) / np.ptp(py)); ox, oy = (WW - s * (px.max() + px.min())) / 2, (HH + 30 * ss + s * (py.max() + py.min())) / 2
    img = np.empty((HH, WW, 3), np.uint8); img[:] = (246, 247, 249); zb = np.full((HH, WW), -1e9, np.float32)
    light = np.array([-0.35, 0.45, 1.0]); light /= np.linalg.norm(light)
    for t, col in zip(tris, colors):
        n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); L = np.linalg.norm(n, axis=1); ok = (L > 1e-9) & (n @ v > 0); t = t[ok]; n = n[ok] / L[ok, None]
        c = (np.array(col) * (0.5 + 0.5 * np.clip(n @ light, 0, 1))[:, None]).astype(np.uint8); X, Y, Z = ox + s * (t @ right), oy - s * (t @ up), t @ v
        for a, b, d, k in zip(X, Y, Z, c):
            x0, x1, y0, y1 = max(0, int(a.min())), min(WW - 1, int(a.max()) + 1), max(0, int(b.min())), min(HH - 1, int(b.max()) + 1)
            den = (b[1] - b[2]) * (a[0] - a[2]) + (a[2] - a[1]) * (b[0] - b[2])
            if abs(den) < 1e-9:
                continue
            gx, gy = np.arange(x0, x1 + 1) + 0.5, (np.arange(y0, y1 + 1) + 0.5)[:, None]
            u = ((b[1] - b[2]) * (gx - a[2]) + (a[2] - a[1]) * (gy - b[2])) / den; w = ((b[2] - b[0]) * (gx - a[2]) + (a[0] - a[2]) * (gy - b[2])) / den; q = 1 - u - w
            z = u * d[0] + w * d[1] + q * d[2]; sub = zb[y0:y1 + 1, x0:x1 + 1]; m = (u >= -1e-6) & (w >= -1e-6) & (q >= -1e-6) & (z > sub); sub[m] = z[m]; img[y0:y1 + 1, x0:x1 + 1][m] = k
    im = Image.fromarray(img).resize(size, Image.LANCZOS); dr = ImageDraw.Draw(im)
    try:
        f1, f2 = ImageFont.truetype('arial.ttf', 30), ImageFont.truetype('arial.ttf', 22)
    except OSError:
        f1 = f2 = ImageFont.load_default()
    dr.text((30, 20), title, fill=(19, 32, 41), font=f1); dr.text((30, size[1] - 40), 'SignoBoard rév. D · by TunBraille · Project STEM4ALL', fill=(90, 100, 110), font=f2)
    im.save(out); print('image :', os.path.basename(out))


def serigraphie():
    """pictogrammes et textes de la carte, exportés par boitier.py"""
    f = os.path.join(STL, '.serigraphie.stl'); return load('.serigraphie.stl') if os.path.exists(f) else np.zeros((0, 3, 3))


if __name__ == '__main__':
    base, cadre, carte = load('SignoBoard_revD_base.stl'), load('SignoBoard_revD_cadre_FR.stl'), load('.carte_apercu.stl')
    cadre = cadre + np.array([0, 0, 9.7])                                         # le cadre pose sur la carte
    rel = cadre[:, :, 2].max(1) > 12.75; N = (30, 34, 42)                          # lettres, titres et points braille, en couleur contrastée
    pcb = carte[:, :, 2].max(1) < 9.75; B, C, V, G = (52, 60, 72), (245, 196, 48), (28, 92, 66), (172, 178, 186)
    render([cadre[~rel], cadre[rel]], os.path.join(HERE, 'apercu_cadre.png'), view=(0.0, -0.12, 1.0), size=(1900, 1420), colors=[C, N], title='Cadre : une fenêtre par zone, lettre en relief et braille français')
    render([base], os.path.join(HERE, 'apercu_base.png'), view=(0.3, -0.8, 0.9), colors=[B], title='Base : 4 entretoises, ouïes sous le L298P')
    seri = serigraphie(); W_ = (240, 240, 236); V = (30, 34, 38)                     # vernis noir mat, sérigraphie blanche
    render([base, carte[pcb], seri, carte[~pcb], cadre[~rel], cadre[rel]], os.path.join(HERE, 'apercu_monte.png'), view=(0.12, -0.55, 1.0), size=(1900, 1420), colors=[B, V, W_, G, C, N], title='Monté : 12,7 mm d\u2019épaisseur, 4 vis')
    haut = cadre + np.array([0, 0, 45.0]); mil = carte + np.array([0, 0, 18.0])
    render([base, mil[pcb], seri + np.array([0, 0, 18.0]), mil[~pcb], haut[~rel], haut[rel]], os.path.join(HERE, 'apercu_eclate.png'), view=(0.35, -1.0, 0.55), size=(1900, 1420), colors=[B, V, W_, G, C, N], title='Base, carte, cadre')
