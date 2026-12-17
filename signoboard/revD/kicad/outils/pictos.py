"""SignoBoard · pictogrammes : des dessins simples, pleins, sans texte, pour repérer chaque module sans lire.
Le même dessin sert sur la carte (sérigraphie) et sur le cadre (gravure au-dessus du groupe de broches).
Dessins originaux. Chaque pictogramme tient dans une case de 24 × 24, y vers le bas.
by TunBraille · Project STEM4ALL"""
import math
import pcbnew as P

mm = P.FromMM


def polyset(pts):
    s = P.SHAPE_POLY_SET(); c = P.SHAPE_LINE_CHAIN()
    for x, y in pts:
        c.Append(mm(x), mm(y))
    c.SetClosed(True); s.AddOutline(c); return s


class Crayon:
    """dessine en unités de la case ; (cx, cy) centre et taille en mm"""
    def __init__(self, cx, cy, taille, base=24.0):
        self.k = taille / base; self.x0 = cx - taille / 2; self.y0 = cy - taille / 2; self.s = P.SHAPE_POLY_SET()

    def t(self, pts):
        return [(self.x0 + x * self.k, self.y0 + y * self.k) for x, y in pts]

    def plus(self, pts):
        self.s.BooleanAdd(polyset(self.t(pts))); return self

    def moins(self, pts):
        self.s.BooleanSubtract(polyset(self.t(pts))); return self

    @staticmethod
    def disque(x, y, r, n=40):
        return [(x + r * math.cos(2 * math.pi * k / n), y + r * math.sin(2 * math.pi * k / n)) for k in range(n)]

    @staticmethod
    def rect(x, y, w, h, r=0.0):
        if not r:
            return [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
        return [(cx + r * math.cos(math.radians(a + 15 * k)), cy + r * math.sin(math.radians(a + 15 * k)))
                for cx, cy, a in ((x + w - r, y + r, -90), (x + w - r, y + h - r, 0), (x + r, y + h - r, 90), (x + r, y + r, 180)) for k in range(7)]

    @staticmethod
    def trait(x0, y0, x1, y1, e):
        a = math.atan2(y1 - y0, x1 - x0)
        return [(x + e / 2 * math.cos(a + s + math.pi * k / 10), y + e / 2 * math.sin(a + s + math.pi * k / 10)) for x, y, s in ((x1, y1, -math.pi / 2), (x0, y0, math.pi / 2)) for k in range(11)]

    def ligne(self, pts, e):
        for a, b in zip(pts, pts[1:]):
            self.plus(self.trait(*a, *b, e))
        return self

    def arc(self, x, y, r, a0, a1, e):
        n = max(6, int(abs(a1 - a0) / 9)); return self.ligne([(x + r * math.cos(math.radians(a0 + (a1 - a0) * k / n)), y + r * math.sin(math.radians(a0 + (a1 - a0) * k / n))) for k in range(n + 1)], e)

    def anneau(self, x, y, r, e):
        o = P.SHAPE_POLY_SET(polyset(self.t(self.disque(x, y, r + e / 2)))); o.BooleanSubtract(polyset(self.t(self.disque(x, y, r - e / 2)))); self.s.BooleanAdd(o); return self

    def rayons(self, x, y, r0, r1, angles, e):
        for a in angles:
            c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); self.plus(self.trait(x + r0 * c, y + r0 * s, x + r1 * c, y + r1 * s, e))
        return self

    def fleche(self, x0, y0, x1, y1, e, t=2.6):
        a = math.atan2(y1 - y0, x1 - x0); c, s = math.cos(a), math.sin(a); bx, by = x1 - t * 1.3 * c, y1 - t * 1.3 * s
        self.plus(self.trait(x0, y0, bx, by, e)); return self.plus([(x1, y1), (bx - t * s, by + t * c), (bx + t * s, by - t * c)])

    def texte(self, s, x, y, h, gras=0.2):
        t = P.PCB_TEXT(P.BOARD()); t.SetText(s); (X, Y), = self.t([(x, y)]); t.SetPosition(P.VECTOR2I(mm(X), mm(Y))); q = mm(h * self.k)
        t.SetTextSize(P.VECTOR2I(q, q)); t.SetTextThickness(int(q * gras)); t.SetLayer(P.F_SilkS); o = P.SHAPE_POLY_SET(); t.TransformTextToPolySet(o, 0, mm(0.01), P.ERROR_INSIDE); self.s.BooleanAdd(o); return self


D, R_ = Crayon.disque, Crayon.rect


# ------------------------------------------------------------------ pictogrammes simples (carte et cadre)
def ampoule(c):
    c.plus(D(12, 10.5, 6)).plus([(8.2, 14), (15.8, 14), (14.6, 18), (9.4, 18)]).plus(R_(9.2, 18.9, 5.6, 1.5)).plus(R_(10.3, 21.2, 3.4, 1.6, 0.7)).rayons(12, 10.5, 8.6, 11, (-170, -130, -90, -50, -10), 1.7)


def sirene(c):
    c.plus(D(12, 13, 5.6)).plus(R_(6.4, 13, 11.2, 5)).moins(R_(0, 17.2, 24, 1.2)).moins(R_(0, 18.4, 24, 6)).plus(R_(3.5, 18.6, 17, 3.6, 1)).rayons(12, 13, 8, 11.2, (-165, -127, -90, -53, -15), 1.8)


def feu(c):
    c.plus(R_(7, 1, 10, 18, 2.6)).plus(R_(10.8, 18.5, 2.4, 5))
    for y in (4.7, 10, 15.3):
        c.moins(D(12, y, 2.05))


def couleurs(c):
    for a in (-90, 30, 150):
        c.anneau(12 + 4.3 * math.cos(math.radians(a)), 12.8 + 4.3 * math.sin(math.radians(a)), 6, 1.7)


def distance(c):
    c.plus(R_(0.8, 6.5, 4, 11, 1)).plus(R_(20.6, 2.5, 2.6, 19, 0.6))
    for r in (5, 9, 13):
        c.arc(4, 12, r, -38, 38, 1.8)


def telephone(c):
    c.plus(R_(2, 1.5, 11.5, 21, 2.2)).moins(R_(4, 5, 7.5, 11.5)).moins(D(7.75, 19.5, 1.2)).arc(11.5, 11, 5.5, -42, 42, 1.8).arc(11.5, 11, 9.8, -42, 42, 1.8)


def chiffres(c):
    c.texte('123', 12, 12, 8.6, 0.21)


def ecran(c):
    c.plus(R_(0.8, 2, 22.4, 16, 2)).moins(R_(3, 4.2, 18, 11.6, 0.6)).plus(R_(10.4, 18, 3.2, 2.5)).plus(R_(6.5, 20.2, 11, 2, 0.9)).plus(D(9, 8.2, 1.35)).plus(D(15, 8.2, 1.35)).arc(12, 8.6, 4.6, 35, 145, 1.5)


def joystick(c):
    c.plus(D(12, 5.4, 4.2)).plus(R_(10.8, 8.5, 2.4, 9)).plus(R_(4, 16.5, 16, 5.6, 2.2)).plus([(0.6, 8.5), (4.2, 5.6), (4.2, 11.4)]).plus([(23.4, 8.5), (19.8, 5.6), (19.8, 11.4)])


def bouton(c):
    c.plus(R_(6.8, 0.4, 13.2, 7, 2.4)).plus(R_(6.8, 3, 4.6, 13.4, 2.25)).plus(R_(12.1, 4, 3.6, 7, 1.8)).plus(R_(16.4, 4, 3.6, 5.8, 1.8)).plus(c.trait(7.6, 5, 3.6, 9.6, 2.6)).plus(R_(5.5, 17.7, 13, 2.4, 1)).plus(R_(2, 20.6, 20, 2.6, 0.8))


def soleil(c):
    c.plus(D(12, 12, 4.9)).rayons(12, 12, 7.6, 10.7, range(0, 360, 45), 2)


def lune(c):
    c.plus(D(11, 12, 9)).moins(D(15.5, 9, 7.6))


def thermometre(c):
    c.plus(R_(5.6, 1, 6.4, 15, 3.2)).plus(D(8.8, 18, 5)).moins(R_(7.8, 4, 2, 5.4, 0.9)).plus(R_(14, 3, 5, 1.7)).plus(R_(14, 7, 3.4, 1.7)).plus(R_(14, 11, 5, 1.7))


def goutte(c):
    c.plus(D(12, 15.2, 6.6)).plus([(12, 1), (17.9, 12.2), (6.1, 12.2)]).moins(R_(0, 0, 0.01, 0.01))


def haut_parleur(c):
    c.plus([(1.5, 8.6), (5.8, 8.6), (12, 3), (12, 21), (5.8, 15.4), (1.5, 15.4)]).arc(11, 12, 5.4, -42, 42, 1.9).arc(11, 12, 10, -42, 42, 1.9)


def roue(c):
    c.anneau(12, 12, 9, 3.6).plus(D(12, 12, 2.7)).rayons(12, 12, 2, 8, (0, 60, 120, 180, 240, 300), 1.6)


def bras(c):
    c.plus(R_(1, 15.6, 13.5, 7, 1.3)).plus(D(7.8, 13.6, 3.1)).plus(c.trait(7.8, 13.6, 18.6, 5.2, 3)).moins(D(7.8, 13.6, 1.1)).arc(7.8, 13.6, 14, -14, 14, 1.6).plus([(21.1, 7.1), (18.6, 11.2), (23.8, 10.6)])


def pile(c):
    c.plus(R_(0.6, 5, 20, 14, 2)).plus(R_(20.6, 9, 2.8, 6, 0.8)).moins([(12.6, 6.6), (6, 13), (10, 13), (8.4, 17.6), (15.2, 11), (11.2, 11)])


def marche(c):
    c.arc(12, 13, 8, -50, 230, 2.6).plus(c.trait(12, 2.4, 12, 11.5, 2.6))


PICTO = {'A': ampoule, 'B': sirene, 'C': feu, 'D': couleurs, 'E': distance, 'F': telephone, 'G': chiffres, 'H': ecran, 'I': joystick, 'J': bouton, 'K': soleil, 'L': roue, 'M': thermometre, 'N': haut_parleur, 'O': bras, 'ALIM': pile}


# ------------------------------------------------------------------ dessins pour la carte seulement : ils entourent les vrais composants (cotes en mm)
def note(c):
    c.plus(D(6, 18.6, 3.4)).plus(D(17.6, 16.6, 3.4)).plus(R_(7.6, 4.5, 1.8, 14)).plus(R_(19.2, 2.5, 1.8, 14)).plus([(7.6, 4.5), (21, 2.1), (21, 6), (7.6, 8.4)])


def pieton(c):
    c.plus(D(12, 3, 2.6)).ligne([(12, 7.5), (12, 14)], 3.6).ligne([(12, 8), (7.4, 11), (6.6, 14.4)], 1.9).ligne([(12, 8), (16.8, 10.6), (18.2, 13.6)], 1.9).ligne([(12, 14), (8.4, 18.4), (7.4, 22.6)], 2.3).ligne([(12, 14), (15.4, 18.2), (17.6, 22.4)], 2.3)


def main(c):
    c.plus(R_(6.4, 10.5, 11.6, 11.8, 3.4)).plus(c.trait(5.6, 17, 2.6, 11.4, 3))
    for x, y in ((7.8, 4.2), (10.8, 2.2), (13.8, 2.6), (16.6, 5)):
        c.plus(c.trait(x, 13, x, y, 2.5))


def chauve_souris(c):
    c.plus(D(12, 10.6, 2.9)).plus([(9.6, 9), (9.8, 4.6), (11.6, 7.8)]).plus([(14.4, 9), (14.2, 4.6), (12.4, 7.8)]).plus(R_(10.4, 11, 3.2, 6, 1.5))
    for s in (1, -1):
        c.plus([(12 + s * x, y) for x, y in ((0, 10), (4, 8.4), (8, 6), (12, 7.4), (11, 14.6), (8.6, 12.8), (6.6, 15.6), (4.2, 13.4), (0, 15.4))][::s])
    c.moins(D(10.9, 10, 0.6)).moins(D(13.1, 10, 0.6))


def robot(c):
    c.plus(R_(6, 4, 12, 17, 3)).plus(R_(1.6, 5, 3.6, 7, 1.2)).plus(R_(18.8, 5, 3.6, 7, 1.2)).plus(D(12, 21.4, 1.9)).moins(D(9.4, 8.6, 1.5)).moins(D(14.6, 8.6, 1.5)).moins(R_(8.8, 13, 6.4, 1.6, 0.7))


def vibreur(c):
    c.anneau(12, 12, 4.6, 1.7).plus(D(12, 12, 1.4))
    for s in (1, -1):
        for d in (8, 11):
            c.ligne([(12 + s * d, 7.2), (12 + s * (d + 1), 10.4), (12 + s * (d - 1), 13.6), (12 + s * d, 16.8)], 1.3)


def croix_fleches(c):
    for x, y, a, b in ((12, 8.4, 12, 0.8), (12, 15.6, 12, 23.2), (8.4, 12, 0.8, 12), (15.6, 12, 23.2, 12)):
        c.fleche(x, y, a, b, 2.2, 3.1)
    c.anneau(12, 12, 2, 1.4)


def scene_ampoule(c):                                   # (0, 0) = centre de la LED A
    c.arc(0, 0, 6.2, 122, 418, 0.55).ligne([(-3.28, 5.26), (-2.5, 7.6), (2.5, 7.6), (3.28, 5.26)], 0.55).plus(R_(-2.4, 8.5, 4.8, 0.8, 0.3)).plus(R_(-1.7, 9.8, 3.4, 0.8, 0.3)).rayons(0, 0, 7.2, 8.3, (-150, -110, -30, 0, 180), 0.6)


def scene_ambulance(c):                                 # (0, 0) = milieu des deux LED, posées sur le toit
    c.plus(R_(-5.6, 3.1, 11.2, 0.9, 0.3)).plus([(-9.6, 4.5), (5.2, 4.5), (8.2, 9.2), (9.9, 10), (9.9, 14.6), (-9.6, 14.6)])
    c.moins([(3.2, 5.7), (4.7, 5.7), (6.9, 9.3), (3.2, 9.3)]).moins(D(-5.6, 14.6, 2.5)).moins(D(5.6, 14.6, 2.5)).plus(D(-5.6, 14.7, 1.9)).plus(D(5.6, 14.7, 1.9)).moins(D(-5.6, 14.7, 0.7)).moins(D(5.6, 14.7, 0.7))
    c.moins(D(-3.2, 8.7, 2.5)); o = Crayon(0, 0, 1, 1); o.x0, o.y0 = c.x0, c.y0; o.k = c.k; o.plus(D(-3.4, 8.7, 2.0)).moins(D(-2.6, 8.7, 1.55)); c.s.BooleanAdd(o.s)


def scene_feu(c):                                       # (0, 0) = LED jaune ; boîtier autour des trois LED
    c.plus(R_(-4.3, -11.9, 8.6, 23.6, 2)).moins(R_(-3.8, -11.4, 7.6, 22.6, 1.6)).plus(R_(-0.7, 11.6, 1.4, 1.9))


def scene_couleurs(c):                                  # (0, 0) = LED RVB au croisement des trois cercles
    for a, l in ((-90, 'R'), (150, 'V'), (30, 'B')):
        x, y = 4.0 * math.cos(math.radians(a)), 4.0 * math.sin(math.radians(a)); c.anneau(x, y, 4.9, 0.45); c.texte(l, x * 1.62, y * 1.62, 1.9)


def scene_distance(c):                                  # (0, 0) = support du HC-SR04 ; les ondes partent vers la main
    for r in (5.2, 7.6, 10.0):
        c.arc(0, 0, r, -128, -52, 0.6)


def scene_mesure(c):
    c.fleche(0, 0, 0, -7.2, 0.6, 1.2).fleche(0, 0, 0, 7.2, 0.6, 1.2).plus(R_(-2, -7.9, 4, 0.6)).plus(R_(-2, 7.3, 4, 0.6)).texte('cm', 3.4, 0, 2.2)


def scene_soleil(c):                                    # (0, 0) = photorésistance au centre du soleil
    c.rayons(0, 0, 4.4, 6.2, range(0, 360, 45), 0.8)


def scene_segments(c):                                  # rappel des lettres des segments
    for x0, y0, x1, y1, l, lx, ly in ((-2, -4.4, 2, -4.4, 'a', 0, -6.1), (2.5, -3.9, 2.5, -0.6, 'b', 4.1, -2.2), (2.5, 0.6, 2.5, 3.9, 'c', 4.1, 2.3), (-2, 4.4, 2, 4.4, 'd', 0, 6.2), (-2.5, 0.6, -2.5, 3.9, 'e', -4.1, 2.3), (-2.5, -3.9, -2.5, -0.6, 'f', -4.1, -2.2), (-2, 0, 2, 0, 'g', 0, -1.75)):
        c.plus(c.trait(x0, y0, x1, y1, 0.75)).texte(l, lx, ly, 1.35, 0.16)


def coche(c):                                           # « c'est bon » : à côté de la LED verte
    c.ligne([(4, 13), (10, 19), (20, 5)], 3.6)


def stop(c):                                            # « stop, débranche » : panneau à huit côtés avec une croix, à côté de la LED rouge
    c.plus([(12 + 11.5 * math.cos(math.radians(22.5 + 45 * k)), 12 + 11.5 * math.sin(math.radians(22.5 + 45 * k))) for k in range(8)])
    c.moins(c.trait(7.6, 7.6, 16.4, 16.4, 2.8)).moins(c.trait(16.4, 7.6, 7.6, 16.4, 2.8))


def rond(c):
    c.plus(D(12, 12, 11))


def carre(c):
    c.plus(R_(1.5, 1.5, 21, 21, 1.5))


def dessin(nom, cx, cy, taille=None):
    """pictogramme simple (taille en mm) ou scène à l'échelle 1 (sans taille), en polygones"""
    c = Crayon(cx, cy, taille) if taille else Crayon(0, 0, 1, 1)
    if not taille:
        c.x0, c.y0, c.k = cx, cy, 1.0
    (PICTO.get(nom) or globals()[nom])(c); c.s.Simplify(); return c.s
