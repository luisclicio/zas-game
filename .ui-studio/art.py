"""The game's drawings: fruits, bomb, blade trail and juice, as vector paths in unit coordinates (radius 1)."""

import math, random
from core import S, F, T

K = 0.5523


class P:
    """A path that can be moved, turned and scaled before it is written."""

    def __init__(self, cmds=None):
        self.c = cmds or []

    def M(self, x, y):
        self.c.append(('M', [(x, y)]))

        return self

    def L(self, x, y):
        self.c.append(('L', [(x, y)]))

        return self

    def C(self, *a):
        self.c.append(('C', [(a[0], a[1]), (a[2], a[3]), (a[4], a[5])]))

        return self

    def Z(self):
        self.c.append(('Z', []))

        return self

    def __add__(self, o):
        return P(self.c + o.c)

    def to(self, x=0, y=0, k=1, rot=0, ky=None):
        a = math.radians(rot)
        ca, sa = math.cos(a), math.sin(a)
        ky = ky or k
        f = lambda p: (x + p[0] * k * ca - p[1] * ky * sa, y + p[0] * k * sa + p[1] * ky * ca)

        return P([(c, [f(p) for p in pts]) for c, pts in self.c])

    def d(self):
        return ' '.join(c + ' ' + ' '.join(f'{x:.2f} {y:.2f}' for x, y in pts) for c, pts in self.c)


def oval(x=0, y=0, a=1, b=None):
    b = b or a
    k = K

    return (
        P()
        .M(x - a, y)
        .C(x - a, y - b * k, x - a * k, y - b, x, y - b)
        .C(x + a * k, y - b, x + a, y - b * k, x + a, y)
        .C(x + a, y + b * k, x + a * k, y + b, x, y + b)
        .C(x - a * k, y + b, x - a, y + b * k, x - a, y)
        .Z()
    )


def dome(a=1):
    """Half a disc: the cut is the flat side at y=0, the skin is above."""

    return P().M(-a, 0).C(-a, -a * K, -a * K, -a, 0, -a).C(a * K, -a, a, -a * K, a, 0).Z()


def smooth(pts):
    p = P().M(*pts[0])
    n = len(pts)

    for i in range(n):
        a, b, c, d = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]

        p.C(
            b[0] + (c[0] - a[0]) / 6,
            b[1] + (c[1] - a[1]) / 6,
            c[0] - (d[0] - b[0]) / 6,
            c[1] - (d[1] - b[1]) / 6,
            *c,
        )

    return p.Z()


def splat(seed, arms=11):
    rnd = random.Random(seed)
    pts = []

    for i in range(arms):
        t = 2 * math.pi * i / arms
        far = rnd.uniform(0.82, 1.3)

        for dt, r in ((-0.17, 0.62), (-0.07, far * 0.93), (0.07, far * 0.93), (0.17, 0.62)):
            pts.append((math.cos(t + dt) * r, math.sin(t + dt) * r))

    p = smooth(pts)

    for _ in range(5):
        t = rnd.uniform(0, 6.28)
        r = rnd.uniform(1.35, 1.65)
        p = p + oval(math.cos(t) * r, math.sin(t) * r, rnd.uniform(0.05, 0.13))

    return p


def drop(x, y, a, rot):
    return (
        P()
        .M(0, -1.5)
        .C(0.35, -0.8, 1, -0.4, 1, 0.15)
        .C(1, 0.7, 0.55, 1, 0, 1)
        .C(-0.55, 1, -1, 0.7, -1, 0.15)
        .C(-1, -0.4, -0.35, -0.8, 0, -1.5)
        .Z()
        .to(x, y, a, rot)
    )


def _leaf(x, y, k, rot):
    return (
        P()
        .M(0, 0)
        .C(0.25, -0.45, 0.8, -0.45, 1.1, 0)
        .C(0.8, 0.35, 0.25, 0.35, 0, 0)
        .Z()
        .to(x, y, k, rot)
    )


def _seeds(ring, n, a, b, start=200, end=340):
    p = P()

    for i in range(n):
        t = math.radians(start + (end - start) * i / max(1, n - 1))
        p = p + oval(0, 0, a, b).to(math.cos(t) * ring, math.sin(t) * ring, 1, math.degrees(t) + 90)

    return p


def whole(kind):
    """[(role, path, 'fill' or 'line')] of an uncut piece."""

    if kind == 'watermelon':
        st = P()

        for x in (-0.55, 0, 0.55):
            st = st + P().M(x * 0.5, -0.93).C(x * 1.5, -0.4, x * 1.5, 0.4, x * 0.5, 0.93)

        return [('skin', oval(), 'fill'), ('mark', st, 'line')]

    if kind == 'orange':
        return [('skin', oval(), 'fill'), ('leaf', _leaf(0, -0.9, 0.6, -25), 'fill')]

    if kind == 'passionfruit':
        spots = P()

        for x, y in ((0.45, 0.28), (0.12, 0.55), (0.62, -0.12), (-0.3, 0.42), (0.28, -0.02)):
            spots = spots + oval(x, y, 0.045)

        return [
            ('stem', P().M(0, -0.9).C(0, -1.05, 0.04, -1.15, 0.12, -1.25), 'line'),
            ('skin', oval(0, 0, 1.07, 0.96), 'fill'),
            ('leaf', _leaf(0, -0.9, 0.5, -150), 'fill'),
            ('mark', P().M(-0.68, -0.3).C(-0.56, -0.52, -0.42, -0.62, -0.22, -0.68), 'line'),
            ('spot', spots, 'fill'),
        ]

    if kind == 'lime':
        b = (
            P()
            .M(-1.22, 0)
            .C(-1.05, -0.12, -0.95, -0.35, -0.75, -0.55)
            .C(-0.4, -0.9, 0.4, -0.9, 0.75, -0.55)
            .C(0.95, -0.35, 1.05, -0.12, 1.22, 0)
            .C(1.05, 0.12, 0.95, 0.35, 0.75, 0.55)
            .C(0.4, 0.9, -0.4, 0.9, -0.75, 0.55)
            .C(-0.95, 0.35, -1.05, 0.12, -1.22, 0)
            .Z()
        )

        return [
            ('skin', b, 'fill'),
            ('mark', P().M(-0.45, -0.42).C(-0.25, -0.58, 0.05, -0.62, 0.25, -0.58), 'line'),
        ]

    if kind == 'jaboticaba':
        return [
            ('skin', oval(), 'fill'),
            ('mark', P().M(-0.55, -0.3).C(-0.45, -0.5, -0.3, -0.62, -0.1, -0.66), 'line'),
        ]

    if kind == 'cashew':
        b = (
            P()
            .M(0, -1.15)
            .C(0.45, -1.15, 0.62, -0.85, 0.7, -0.4)
            .C(0.78, 0.1, 0.85, 0.75, 0, 0.75)
            .C(-0.85, 0.75, -0.78, 0.1, -0.7, -0.4)
            .C(-0.62, -0.85, -0.45, -1.15, 0, -1.15)
            .Z()
        )

        n = (
            P()
            .M(-0.42, 0.72)
            .C(-0.5, 1.2, -0.1, 1.5, 0.3, 1.4)
            .C(0.62, 1.3, 0.62, 0.98, 0.4, 0.93)
            .C(0.2, 0.9, 0.12, 0.8, 0.1, 0.68)
            .C(-0.05, 0.6, -0.38, 0.58, -0.42, 0.72)
            .Z()
        )

        return [
            ('nut', n, 'fill'),
            ('skin', b, 'fill'),
            ('mark', P().M(-0.42, -0.45).C(-0.36, -0.7, -0.25, -0.85, -0.08, -0.9), 'line'),
        ]

    if kind == 'bomb':
        neck = P().M(-0.26, -1.14).L(0.26, -1.14).L(0.26, -0.85).L(-0.26, -0.85).Z()
        fuse = P().M(0, -1.14).C(0, -1.6, 0.45, -1.65, 0.62, -1.42)
        sp = P()

        for i in range(8):
            t = math.pi / 4 * i

            sp = sp + P().M(0.7 + math.cos(t) * 0.14, -1.32 + math.sin(t) * 0.14).L(
                0.7 + math.cos(t) * 0.32, -1.32 + math.sin(t) * 0.32
            )

        return [
            ('neck', neck, 'fill'),
            ('skin', oval(), 'fill'),
            ('fuse', fuse, 'line'),
            ('spark', sp, 'line'),
            ('cross', P().M(-0.3, -0.3).L(0.3, 0.3).M(0.3, -0.3).L(-0.3, 0.3), 'line'),
        ]

    raise ValueError(kind)


def half(kind, side=0):
    """One half, cut side at y=0. side 1 is the lower half (only the cashew tells them apart: its nut stays whole)."""

    if kind == 'lime':
        sp = P()

        for t in (210, 240, 270, 300, 330):
            sp = sp + P().M(0, -0.04).L(
                math.cos(math.radians(t)) * 0.78, math.sin(math.radians(t)) * 0.78
            )

        return [
            ('skin', dome(), 'fill'),
            ('pith', dome(0.91), 'fill'),
            ('flesh', dome(0.82), 'fill'),
            ('rib', sp, 'line'),
        ]

    if kind == 'jaboticaba':
        return [
            ('skin', dome(), 'fill'),
            ('ring', dome(0.88), 'fill'),
            ('flesh', dome(0.74), 'fill'),
            ('seed', dome(0.34), 'fill'),
        ]

    if kind == 'cashew':
        top = (
            P()
            .M(-0.73, 0)
            .C(-0.66, -0.5, -0.5, -0.95, 0, -0.95)
            .C(0.5, -0.95, 0.66, -0.5, 0.73, 0)
            .Z()
        )

        low = (
            P()
            .M(-0.73, 0)
            .C(-0.82, -0.6, -0.8, -0.95, 0, -0.95)
            .C(0.8, -0.95, 0.82, -0.6, 0.73, 0)
            .Z()
        )

        if side == 0:
            return [('skin', top, 'fill'), ('flesh', top.to(0, 0, 0.83), 'fill')]

        nut = dict((r, p) for r, p, _ in whole('cashew'))['nut'].to(0, -0.2, 1, 180)

        return [('nut', nut, 'fill'), ('skin', low, 'fill'), ('flesh', low.to(0, 0, 0.83), 'fill')]

    if kind == 'watermelon':
        return [
            ('skin', dome(), 'fill'),
            ('pith', dome(0.88), 'fill'),
            ('flesh', dome(0.8), 'fill'),
            ('seed', _seeds(0.52, 5, 0.045, 0.085), 'fill'),
        ]

    if kind == 'orange':
        sp = P()

        for t in (216, 252, 288, 324):
            sp = sp + P().M(0, -0.04).L(
                math.cos(math.radians(t)) * 0.74, math.sin(math.radians(t)) * 0.74
            )

        return [
            ('skin', dome(), 'fill'),
            ('pith', dome(0.89), 'fill'),
            ('flesh', dome(0.78), 'fill'),
            ('mark', sp, 'line'),
        ]

    if kind == 'passionfruit':
        return [
            ('skin', dome(), 'fill'),
            ('pith', dome(0.88), 'fill'),
            ('flesh', dome(0.7), 'fill'),
            ('seed', _seeds(0.48, 5, 0.055, 0.09) + _seeds(0.2, 2, 0.055, 0.09, 225, 315), 'fill'),
        ]

    raise ValueError(kind)


def vec(parent, path, fill=None, stroke=None, sw=1, name='shape'):
    p = {'fill': fill}

    if stroke:
        p.update(stroke=stroke, strokeWidth=sw, cap='round', join='round')

    return S.node('vector', parent, name, p, x=0, y=0, path=path.d())


def text(parent, x, y, w, s, size, wt, c, font, align='min', lh='100%', ls=None, tnum=True):
    """Text at a point; align is min, center or max inside w."""
    b = F(parent, 'text ' + s, col=True, x=x, y=y, w=w, cross=align, clip=False)
    T(b, s, size, wt, c, font=font, lh=lh, ls=ls, tnum=tnum)

    return b


# ---------- the match every option draws ----------
GAME = dict(
    score='128',
    best='342',
    best_label='Recorde',
    combo='3 frutas',
    bonus='+3',
    lives=2,
    lives_max=3,
)


def match(W):
    """Same moment on every option: three fruits cut in one stroke, three in the air, one bomb."""

    if W < 700:
        a, b, k = (48, 556), (352, 296), 1

        air = [
            ('cashew', 92, 300, 40, -18),
            ('lime', 304, 548, 36, 24),
            ('jaboticaba', 186, 622, 24, 0),
            ('bomb', 318, 690, 34, 14),
        ]
    else:
        a, b, k = (404, 590), (884, 236), 1.4

        air = [
            ('cashew', 300, 300, 56, -18),
            ('lime', 902, 520, 50, 24),
            ('jaboticaba', 676, 636, 34, 0),
            ('bomb', 1052, 640, 48, 14),
        ]

    ang = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
    at = lambda t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)

    cut = [
        ('watermelon', *at(0.2), 58 * k),
        ('orange', *at(0.54), 42 * k),
        ('passionfruit', *at(0.84), 36 * k),
    ]

    return dict(a=a, b=b, ang=ang, k=k, cut=cut, air=air)


def halves(m, gap=11):
    """[(kind, x, y, r, rot)]: each cut fruit as two halves pushed away from the stroke."""
    out = []
    n = math.radians(m['ang'] - 90)
    g = gap * m['k']

    for kind, x, y, r in m['cut']:
        out.append((kind, x + math.cos(n) * g, y + math.sin(n) * g, r, m['ang'] - 5))
        out.append((kind, x - math.cos(n) * g, y - math.sin(n) * g, r, m['ang'] + 185))

    return out


def blade(m, width, over=26):
    """The stroke: thin at the start, widest near the end, bowed a little."""
    L = math.hypot(m['b'][0] - m['a'][0], m['b'][1] - m['a'][1]) + over * 2
    w = width

    return (
        P()
        .M(0, 0)
        .C(L * 0.3, -w * 0.9, L * 0.75, -w * 1.1, L, 0)
        .C(L * 0.75, w * 0.5, L * 0.3, w * 0.1, 0, 0)
        .Z()
        .to(
            m['a'][0] - math.cos(math.radians(m['ang'])) * over,
            m['a'][1] - math.sin(math.radians(m['ang'])) * over,
            1,
            m['ang'],
        )
    )


def drops(m, seed=4, per=5):
    rnd = random.Random(seed)
    out = []

    for kind, x, y, r in m['cut']:
        for i in range(per):
            t = m['ang'] + rnd.choice((-90, 90)) + rnd.uniform(-50, 50)
            d = r * rnd.uniform(1.35, 1.75)

            out.append(
                (
                    kind,
                    x + math.cos(math.radians(t)) * d,
                    y + math.sin(math.radians(t)) * d,
                    rnd.uniform(2.2, 5) * m['k'],
                    t + 90,
                )
            )

    return out
