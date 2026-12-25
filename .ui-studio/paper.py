"""The paper look: pieces of cut paper on a table, and the few controls the game has."""

import contextlib
from core import *
import core
from art import *

SHADE = '#6B4A2A38'

PAL = {
    'watermelon': dict(
        skin='#3F7D4E', mark='#2F6440', pith='#EAF0D2', flesh='#E4574C', seed='#3B2F2A'
    ),
    'orange': dict(skin='#E98A2B', leaf='#4F8A55', pith='#FBEBCB', flesh='#F3A13C', mark='#FBEBCB'),
    'passionfruit': dict(
        skin='#F2C230',
        stem='#7A8B45',
        leaf='#4F8A55',
        mark='#FBE59A',
        spot='#DDA41C',
        pith='#FBF3DA',
        flesh='#EC9526',
        seed='#3B2F2A',
    ),
    'lime': dict(skin='#8DB03F', mark='#B9D071', pith='#F3F6DC', flesh='#C5DB7C', rib='#F3F6DC'),
    'jaboticaba': dict(
        skin='#4A2456',
        mark='#C7A5D3',
        star='#9A6FA9',
        ring='#B65A92',
        flesh='#F7F0F5',
        seed='#CDB6C6',
        juice='#B65A92',  # its white flesh would not show on the table
    ),
    'cashew': dict(skin='#E2553B', mark='#F29A7D', nut='#8B7355', flesh='#FBE3A4'),
    'bomb': dict(
        edge='#FFFDF7',
        skin='#3B2F2A',
        neck='#3B2F2A',
        fuse='#786857',
        spark='#E4574C',
        cross='#FFFDF7',
    ),
}

PHONE, DESK = (390, 844), (1280, 800)
DESK_K = 1.143  # the game's scale at 1280 x 800; 1 on the phone


def parts(kind):
    p = whole(kind)

    if kind == 'jaboticaba':  # a calyx: never mistaken for the bomb
        st = P()

        for i in range(5):
            t = math.radians(72 * i - 60)
            st = st + P().M(0.3, -0.42).L(0.3 + math.cos(t) * 0.24, -0.42 + math.sin(t) * 0.24)

        p.append(('star', st, 'line'))

    if kind == 'bomb':
        p.insert(0, ('edge', oval(0, 0, 1.13), 'fill'))  # a white paper rim only the bomb has

    return p


def piece(st, kind, x, y, r, rot=0, cut=False, sh=1, side=0):
    ps = half(kind, side) if cut else parts(kind)
    off = max(1.5, min(9, r * 0.13)) * sh

    for role, p, mode in ps:
        if role in ('skin', 'nut', 'neck', 'leaf', 'edge') and not (
            kind == 'bomb' and role == 'skin'
        ):
            vec(st, p.to(x + off * 0.4, y + off, r, rot), SHADE, name='shadow')

    for role, p, mode in ps:
        q = p.to(x, y, r, rot)
        c = PAL[kind][role]

        vec(st, q, c, name=role) if mode == 'fill' else vec(
            st, q, None, c, max(1.5, r * 0.08), role
        )


def slit(st, m, width, over=26, lift=3):
    """The signature: the stroke opens the table's paper. Dark inside; the lower lip rises `lift` px (2 to 4,
    by the speed of the gesture) and throws a short shadow."""

    L = math.hypot(m['b'][0] - m['a'][0], m['b'][1] - m['a'][1]) + over * 2
    w = width
    t = math.radians(m['ang'])
    x, y = m['a'][0] - math.cos(t) * over, m['a'][1] - math.sin(t) * over

    lip = lambda h: (
        P()
        .M(0, 0)
        .C(L * 0.3, 0, L * 0.75, 0, L, 0)
        .C(L * 0.75, w * 0.5 + h, L * 0.3, w * 0.1 + h, 0, 0)
        .Z()
    )

    vec(st, lip(lift * 2.6).to(x + 1, y + lift, 1, m['ang']), SHADE, name='lip shadow')
    vec(st, lip(lift * 1.7).to(x, y, 1, m['ang']), C['surface'], name='raised lip')
    vec(st, blade(m, width, over), C['slit'], name='slit')


def tear(st, x, y, R, seed=3, n=9, bits=7):
    """The bomb tears the table: a graphite hole, the paper folded outwards in tongues, graphite scraps."""
    rnd = random.Random(seed)
    tips = []

    for i in range(n):
        t = 2 * math.pi * (i + rnd.uniform(-0.38, 0.38)) / n
        r = R * rnd.uniform(0.72, 1.12)
        tips.append((x + math.cos(t) * r, y + math.sin(t) * r, t))

    tongues = []

    for i in range(n):
        a, b = tips[i], tips[(i + 1) % n]
        t = (a[2] + b[2] + (2 * math.pi if i == n - 1 else 0)) / 2
        r = R * (rnd.uniform(1.35, 1.7) if i % 3 == 0 else rnd.uniform(1.08, 1.3))
        t += rnd.uniform(-0.16, 0.16)

        tongues.append(
            P().M(a[0], a[1]).L(x + math.cos(t) * r, y + math.sin(t) * r).L(b[0], b[1]).Z()
        )

    k = R / 100

    for p in tongues:
        vec(st, p.to(3 * k, 9 * k), SHADE, name='shadow')

    hole = P().M(tips[0][0], tips[0][1])

    for a in tips[1:]:
        hole.L(a[0], a[1])

    vec(st, hole.Z(), C['ink'], name='hole')

    for p in tongues:
        vec(st, p, C['surface'], C['border'], 1, 'paper tongue')

    for i in range(bits):
        t = 2 * math.pi * (i + 0.4) / bits
        r = R * rnd.uniform(1.6, 1.85)
        s = R * rnd.uniform(0.05, 0.1)

        q = (
            P()
            .M(-1, -0.6)
            .L(0.8, -1)
            .L(1, 0.5)
            .L(-0.4, 1)
            .Z()
            .to(x + math.cos(t) * r, y + math.sin(t) * r, s, rnd.uniform(0, 180))
        )

        vec(st, q.to(1, 3), SHADE, name='shadow')
        vec(st, q, C['ink'], name='scrap')


def scene(W):
    """The match's moment, under the printed score: the score's area stays clear of most fruit."""
    m = match(W)

    if W < 700:
        m['air'][0] = ('cashew', 60, 322, 40, -18)

        return m

    old, m = m, line(404, 640, 884, 340, 1.4)
    at = lambda t: (404 + 480 * t, 640 - 300 * t)
    m['k'] = DESK_K

    m['cut'] = [
        (k, *at(t), r * DESK_K / 1.4) for (k, _, _, r), t in zip(old['cut'], (0.2, 0.54, 0.84))
    ]

    m['air'] = [
        ('cashew', 290, 400, 46, -18),
        ('lime', 960, 520, 41, 24),
        ('jaboticaba', 700, 690, 27, 0),
        ('bomb', 1080, 670, 39, 14),
    ]

    return m


def combo(st, W, m, n='3'):
    """Plain ink, off the halves: biggest radius + 40 from the stroke's middle, on its emptier side."""
    d = max(c[3] for c in m['cut'])
    t = math.radians(m['ang'] - 90)
    k = 1 if W < 700 else DESK_K
    d += 40 * k
    x = (m['a'][0] + m['b'][0]) / 2 + math.cos(t) * d
    y = (m['a'][1] + m['b'][1]) / 2 + math.sin(t) * d
    x = max(16 + 40, min(W - 56, x))
    text(st, x - 60, y - 24 * k, 120, '+' + n, 34 * k, 's', C['ink'], FONT, 'center')
    text(st, x - 60, y + 12 * k, 120, n + ' frutas', 14 * k, 'm', C['dim'], FONT, 'center')


def line(x1, y1, x2, y2, k=1):
    return dict(
        a=(x1, y1), b=(x2, y2), ang=math.degrees(math.atan2(y2 - y1, x2 - x1)), k=k, cut=[], air=[]
    )


STAGE_W = [390]


def stage(title, slug, W, H):
    STAGE_W[0] = W
    root = Board(title, slug, W, H, y=0 if W < 700 else 1000)

    return F(root, 'Table', w=W, h=H, fill=C['page'], clip=True)


@contextlib.contextmanager
def desktop():
    """Twins of the phone screens for the computer, on a second line of the page, linked among themselves."""
    core.PREFIX[:] = [' (computador)', 'desktop-']
    core.PAGE_X[0] = 0

    try:
        yield
    finally:
        core.PREFIX[:] = ['', '']


def both(fn):
    """fn(W, H) draws every frame of a page at one size."""
    fn(*PHONE)

    with desktop():
        fn(*DESK)


def hard(y=5):
    return [dict(color=SHADE, x=round(y * 0.4), y=y, blur=0)]


def Btn(parent, label, kind='default', icon=None, w=None, fw=False, x=None, y=None, side=26):
    bg, fg = {
        'primary': (C['brand'], C['onBrand']),
        'default': (C['surface'], C['ink']),
        'soft': (C['sunken'], C['ink']),
        'plain': (None, C['ink']),
    }[kind]

    b = F(
        parent,
        'Button ' + label,
        row=True,
        x=x,
        y=y,
        h=56 if kind != 'plain' else 48,
        w=w,
        fw=fw,
        pad=[0, side, 0, side],
        gap=10,
        r=28,
        fill=bg,
        align='center',
        cross='center',
        clip=False,
        shadow=hard() if kind in ('primary', 'default') else None,
    )

    if icon:
        I(b, icon, 22, fg, sw=2.4)

    T(b, label, 19 if kind != 'plain' else 17, 's' if kind == 'primary' else 'm', fg, lh='100%')

    return reg(b, 'button', label)


def IconBtn(parent, icon, x=None, y=None):
    b = F(parent, 'Icon ' + icon, row=True, x=x, y=y, w=48, h=48, align='center', cross='center')
    I(b, icon, 26, C['ink'], sw=2.4)

    return reg(b, 'icon', icon)


def Toggle(parent, on, label):
    s = F(
        parent,
        'Switch ' + label,
        row=True,
        w=54,
        h=32,
        r=16,
        pad=4,
        fill=C['green'] if on else C['borderStrong'],
        align='max' if on else 'min',
        cross='center',
    )

    F(s, 'knob', w=24, h=24, r=12, fill=C['surface'], shadow=hard(2))

    return s


def at(st, cy, s, size, wt='r', c=None, x=0, w=None, align='center', **kw):
    """A line of text by its middle, the way the game measures it."""

    return text(
        st, x, cy - size / 2, w or STAGE_W[0], s, size, wt, c or C['ink'], FONT, align, **kw
    )


class Panel:
    """A sheet of paper laid over the table, which fades under tracing paper. Everything inside is placed by its
    distance to the sheet's top, taken from the game."""

    def __init__(self, st, W, H, h, w=326):
        reg(F(st, 'Tracing paper', x=0, y=0, w=W, h=H, fill='#F3EBDDD9'), 'close', 'scrim')
        self.st, self.x, self.y, self.w, self.h = st, (W - w) / 2, (H - h) / 2, w, h

        F(
            st,
            'Sheet',
            x=self.x,
            y=self.y,
            w=w,
            h=h,
            r=28,
            fill=C['surface'],
            clip=False,
            shadow=hard(8),
        )

        self.ix, self.iw = self.x + 26, w - 52

    def text(self, dy, s, size, wt='r', c=None, align='center'):
        return at(self.st, self.y + dy, s, size, wt, c, self.ix, self.iw, align)

    def btn(self, dy, label, kind='primary', icon=None):
        if kind != 'plain':
            return Btn(self.st, label, kind, icon, w=self.iw, x=self.ix, y=self.y + dy)

        row = F(
            self.st,
            'Plain ' + label,
            row=True,
            x=self.ix,
            y=self.y + dy,
            w=self.iw,
            align='center',
            clip=False,
        )

        return Btn(row, label, 'plain')

    def rule(self, dy):
        F(self.st, 'line', x=self.ix, y=self.y + dy, w=self.iw, h=1.5, fill=C['border'])

    def switch(self, dy, on, label):
        s = F(
            self.st,
            'Switch ' + label,
            row=True,
            x=self.ix + self.iw - 54,
            y=self.y + dy - 16,
            w=54,
            h=32,
            r=16,
            pad=4,
            fill=C['green'] if on else C['borderStrong'],
            align='max' if on else 'min',
            cross='center',
        )

        F(s, 'knob', w=24, h=24, r=12, fill=C['surface'], shadow=hard(2))

        return reg(s, 'switch', label)
