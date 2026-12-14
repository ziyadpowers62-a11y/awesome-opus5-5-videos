"""HIMRA, D'ABIDJAN À LA FLAMME — mini-documentaire vertical (1080x1920), ~51 s, look « night ».

Un seul tableau: la carte Afrique de l'Ouest / Europe, Paris en haut, Abidjan en bas, et sous Abidjan
une colonne de fiches qui descend dans le golfe de Guinée (l'ascension, dans l'ordre). La caméra
suit la route Paris → Abidjan, descend la colonne, puis remonte d'un trait jusqu'à la Flamme.
Aucune photo: Himra est une vraie personne, on ne fabrique pas son image. Tout est dessiné en code.
Les temps viennent de la voix: doc.L(i) début de ligne, doc.W(i, "mot") quand le mot est dit.
"""
import math
import skia
from engine import (HILITE, WHITE, BigText, Card, Film, GeoMap, Item, MapPin, Route, Stamp, clamp, draw_text,
                    ease_out_back, paint, ramp)

K = 12000
GOLD = (244, 183, 64)
ORANGE = (255, 122, 26)
CARD = (44, 42, 58)
FRAME_H = 6827           # world px tall at zoom 1 for a 1080x1920 frame


class Flame(Item):
    """Une flamme vivante (trophée des Flammes), qui grandit à t_in et s'embrase à burst_t."""
    z = 60

    def __init__(self, x, y, h, t_in, burst_t=None, t_out=None):
        super().__init__(t_in, t_out)
        self.x, self.y, self.h, self.burst_t = x, y, h, burst_t

    def bounds(self, res):
        r = self.h * 1.6
        return skia.Rect.MakeLTRB(self.x - r, self.y - r * 1.4, self.x + r, self.y + r * .6)

    def cues(self):
        c = [("riser", self.t_in - 0.6, 0.35, {"dur": 0.6}), ("impact", self.t_in, 0.5, {})]
        if self.burst_t:
            c.append(("boom", self.burst_t, 0.8, {}))
        return c

    def draw(self, c, res, t):
        g = ease_out_back(ramp(t, self.t_in, 0.7), 1.1) * self.fade(t)
        if g <= 0:
            return
        b = 0.0 if not self.burst_t else math.sin(math.pi * clamp((t - self.burst_t) / 1.2)) * (t > self.burst_t)
        h, w = self.h * g * (1 + 0.45 * b), self.h * 0.55 * g * (1 + 0.3 * b)
        x0, y0 = self.x, self.y
        # pedestal
        c.drawRect(skia.Rect.MakeXYWH(x0 - self.h * .3, y0, self.h * .6, self.h * .08), paint((30, 22, 12), 1))
        c.drawRect(skia.Rect.MakeXYWH(x0 - self.h * .36, y0 + self.h * .08, self.h * .72, self.h * .05), paint(GOLD, 1))
        glow = skia.Paint(AntiAlias=True, Color=skia.Color(255, 110, 20, int(110 * g)),
                          MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, h * 0.25))
        c.drawCircle(x0, y0 - h * 0.35, h * 0.45, glow)
        cols = [(255, 80, 10, 170), (255, 140, 30, 170), (255, 205, 90, 190), (255, 246, 214, 230)]
        for l, col in enumerate(cols):
            hh, ww = h * (1 - l * .17), w * (1 - l * .22)
            path = skia.Path()
            pts_l, pts_r = [], []
            for i in range(25):
                s = i / 24
                wob = math.sin(s * 9 - t * 11 + l) * ww * .09 * s + math.sin(s * 5 - t * 7 + l * 2) * ww * .06
                half = ww / 2 * (1 - s) ** .8 * math.sin(math.pi * (.5 + s * .5)) * (1 + .12 * math.sin(t * 13 + l))
                pts_l.append((x0 - half + wob, y0 - hh * s)); pts_r.append((x0 + half + wob, y0 - hh * s))
            path.moveTo(*pts_l[0])
            for p in pts_l[1:]:
                path.lineTo(*p)
            for p in reversed(pts_r):
                path.lineTo(*p)
            path.close()
            p = skia.Paint(AntiAlias=True, Color=skia.Color(*col))
            p.setBlendMode(skia.BlendMode.kPlus)
            c.drawPath(path, p)
        for i in range(30):          # braises
            life = (t * .7 + (i * 0.618) % 1) % 1
            ex = x0 + ((i * 0.37) % 1 - .5) * w * .8 + math.sin(t * 3 + i) * w * .05
            ey = y0 - h * .3 - life * h * 1.1
            c.drawCircle(ex, ey, h * 0.012, paint((255, 190, 90), (1 - life) * g))


class Subscribe(Item):
    """Bouton S'ABONNER: arrive, le curseur entre en grand, clique; le bouton devient ABONNÉ ✓ et la cloche sonne."""
    z = 90

    def __init__(self, x, y, w, t_in, press_t):
        super().__init__(t_in)
        self.x, self.y, self.w, self.press_t = x, y, w, press_t

    def bounds(self, res):
        return skia.Rect.MakeLTRB(self.x - self.w * 2, self.y - self.w, self.x + self.w * 2, self.y + self.w * 1.5)

    def cues(self):
        return [("pop", self.t_in, 0.7, {}), ("whoosh", self.press_t - 1.1, 0.3, {}), ("click", self.press_t, 0.9, {}),
                ("shimmer", self.press_t + 0.35, 0.5, {})]

    def draw(self, c, res, t):
        u = ease_out_back(ramp(t, self.t_in, 0.45), 1.2)
        if u <= 0:
            return
        done = t >= self.press_t + 0.08
        press = 0.9 if self.press_t <= t < self.press_t + 0.12 else 1.0
        W, H = self.w, self.w * 0.25
        c.save(); c.translate(self.x, self.y); c.scale((0.6 + 0.4 * u) * press, (0.6 + 0.4 * u) * press)
        rr = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-W / 2, -H / 2, W, H), H / 2, H / 2)
        c.drawRRect(rr, paint((60, 60, 66) if done else (230, 33, 23), min(1, u * 2)))
        draw_text(c, res, "ABONNÉ ✓" if done else "S'ABONNER", 0, H * 0.18, H * 0.5, "label", WHITE, min(1, u * 2), 0.02, "center")
        c.restore()
        if t > self.press_t + 0.3:          # cloche
            k = ease_out_back(ramp(t, self.press_t + 0.3, 0.35), 1.6)
            sw = math.sin((t - self.press_t) * 30) * math.exp(-(t - self.press_t) * 3) * 22
            c.save(); c.translate(self.x + W * 0.72, self.y); c.rotate(sw); c.scale(k, k)
            s = H * 0.5; p = skia.Path()
            p.moveTo(-s * .8, s * .55); p.quadTo(-s * .8, -s, 0, -s * 1.05); p.quadTo(s * .8, -s, s * .8, s * .55)
            p.lineTo(s, s * .8); p.lineTo(-s, s * .8); p.close()
            c.drawPath(p, paint(GOLD, 1)); c.drawCircle(0, s * 1.05, s * .22, paint(GOLD, 1)); c.restore()
        # curseur: entre en grand, se pose, presse
        if t > self.press_t - 1.4:
            k = clamp((t - (self.press_t - 1.4)) / 1.0); k = 1 - (1 - k) ** 3
            sc = (3.2 - 2.2 * k) * (0.82 if self.press_t <= t < self.press_t + 0.15 else 1)
            cx = self.x + W * 0.9 * (1 - k) + W * 0.18 * k
            cy = self.y + W * 0.9 * (1 - k) + H * 0.2 * k
            s = H * 0.55
            c.save(); c.translate(cx, cy); c.scale(sc, sc)
            p = skia.Path(); p.moveTo(0, 0); p.lineTo(0, s); p.lineTo(s * .26, s * .77); p.lineTo(s * .43, s * 1.17)
            p.lineTo(s * .6, s * 1.08); p.lineTo(s * .43, s * .71); p.lineTo(s * .74, s * .71); p.close()
            c.drawPath(p, paint(WHITE, 1)); c.drawPath(p, paint((0, 0, 0), 1, stroke=s * .05)); c.restore()


def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    film = Film(doc.duration, fps=30, look="night")
    m = film.add(GeoMap(doc.map("world"), K, look="explainer"))
    P, A = m.place("Paris"), m.place("Abidjan")
    FX, FY = P[0] + 3300, P[1] + 900            # la Flamme, à l'est de Paris
    CX = A[0]                                   # la colonne des fiches, sous Abidjan

    def sh(t, x, y, z, rot=0.0, **kw):          # le héros au-dessus de la bande des sous-titres
        film.shot(t, x, y + 0.02 * FRAME_H / z, z, rot, **kw)

    # ============================================================ OUVERTURE (1-3) : Paris, la Flamme
    film.add(BigText("23 AVRIL 2026", P[0], P[1] - 2300, 820, L(1) - 0.1, t_out=L(3) + 1.5, type_on=0.6, bar=HILITE, bar_h=0.92,
                     rgb=(26, 20, 10), shadow=False))
    film.add(MapPin(*P, "PARIS", t_in=W(1, "Paris") - 0.1, label_side="left", size=4.0, label_size=200))
    film.add(Flame(FX, FY, 2400, W(2, "Flamme") - 0.15, burst_t=W(10, "Flamme")))
    film.add(Stamp("PREMIÈRE FOIS", FX, FY + 900, size=430, rot=-7, t_in=W(2, "première") - 0.1, t_out=L(3) + 0.5))
    film.add(BigText("UN ARTISTE AFRICAIN", FX, FY + 1900, 420, W(2, "africain") - 0.2, t_out=L(3) + 0.5, rgb=WHITE))
    sh(0.0, P[0] + 300, P[1] - 1900, 0.95, -0.8)
    sh(W(1, "Paris") + 0.3, P[0] - 500, P[1] - 900, 0.62, -0.3)
    sh(L(2) + 0.4, FX - 200, FY - 600, 0.62, 0.4)
    sh(W(2, "première") + 0.2, FX, FY + 400, 0.72, 0.8)
    sh(E(2), FX, FY + 700, 0.66, 0.4)

    # 3 : la route descend jusqu'à Abidjan
    film.add(Route(P, A, t_in=L(3) + 0.15, dur=1.8, bend=0.28, width=70, rgb=GOLD))
    film.add(MapPin(*A, "ABIDJAN", t_in=L(3) + 1.8, label_side="left", size=4.0, label_size=200))
    sh(L(3) + 0.5, (P[0] + A[0]) / 2 - 900, (P[1] + A[1]) / 2 - 800, 0.42, 0.0, strength=0.2)
    sh(E(3) + 0.1, A[0] - 700, A[1] + 300, 0.6, -0.4)

    # ============================================================ ORIGINES (4-6)
    Y = [A[1] + 2500 + i * 2300 for i in range(6)]          # la colonne
    title = dict(rgb=CARD, text_rgb=WHITE, accent=GOLD, title_size=330, body_size=240)
    film.add(Route((A[0], A[1] + 300), (CX, Y[0] - 800), t_in=L(4) - 0.15, dur=0.4, bend=0.0, width=40, rgb=GOLD))
    film.add(Card(CX, Y[0], 3500, 1700, L(4) + 0.05, "BAKAYOKO", ["Abdoul Rahim", "Né à Abidjan, 1998"], **title))
    film.add(BigText("HIMRA", CX, Y[1] + 380, 1250, W(5, "Himra") - 0.1, bar=HILITE, bar_h=0.92, rgb=(26, 20, 10), shadow=False, hit=0.8))
    film.add(Card(CX, Y[2], 3500, 1900, L(6) + 0.05, "DRILL + NOUCHI", ["La drill de la rue", "+ le nouchi, l'argot", "d'Abidjan"], **title))
    sh(L(4) + 0.35, CX, Y[0], 0.78, 0.5)
    sh(E(4), CX + 100, Y[0] + 150, 0.74, 0.2)
    sh(W(5, "Himra") + 0.25, CX, Y[1], 0.8, -0.6)
    sh(L(6) + 0.4, CX, Y[2], 0.78, 0.4)
    sh(E(6) - 0.2, CX + 80, Y[2] + 200, 0.72, 0.1)

    # ============================================================ ASCENSION (7-9)
    for i, (line, ttl, body) in enumerate([(7, "OMEGA", ["2018", "Premier projet"]),
                                           (8, "JEUNE & RICHE", ["2024", "L'album qui explose"]),
                                           (9, "NUMBER ONE", ["Avec Minz", "Certifié en France"])]):
        y = Y[3 + i]
        film.add(Route((CX, y - 2300 + 800), (CX, y - 800), t_in=L(line) - 0.25, dur=0.35, bend=0.0, width=40, rgb=GOLD))
        film.add(Card(CX, y, 3500, 1700, L(line) + 0.05, ttl, body, **title))
        sh(L(line) + 0.35, CX, y, 0.78, (-1) ** i * 0.5)
        sh(E(line) - 0.2, CX + 80, y + 180, 0.72, (-1) ** i * 0.2)
    film.add(Stamp("DISQUE D'OR", CX + 800, Y[5] + 1150, size=380, rot=-8, t_in=W(9, "disque") - 0.1, rgb=(222, 166, 36)))

    # ============================================================ LA FLAMME (10-11)
    film.add(Route((CX + 1800, Y[5]), (FX, FY + 300), t_in=L(10) + 0.05, dur=1.5, bend=-0.22, width=90, rgb=GOLD))
    film.add(BigText("LA FLAMME", FX, FY - 2700, 800, W(10, "Flamme") - 0.05, rgb=WHITE, hit=None))
    sh(L(10) + 0.5, (CX + FX) / 2 + 1500, (Y[5] + FY) / 2, 0.24, 0.0, strength=0.15)
    sh(W(10, "Flamme") + 0.15, FX, FY - 1100, 0.55, 0.6)
    sh(E(10) + 0.2, FX, FY - 1000, 0.5, 0.3)
    sh(W(11, "chemin"), 1200, (P[1] + Y[5]) / 2 - 1500, 0.21, 0.0, radius=26000, strength=0.08)

    # ============================================================ ABONNE-TOI (12)
    sub = film.add(Subscribe(FX, FY + 1500, 2600, L(12) - 0.05, press_t=W(12, "secondes")))
    sh(L(12) + 0.4, FX, FY + 300, 0.78, 0.0)
    sh(film.duration, FX, FY + 400, 0.84, 0.2)
    film.fade_in, film.fade_out = 0.4, 0.6
    return film
