"""Night (Noite): line drawings on black. Everything that is not the stroke stays thin and out of the way."""

from core import *
from art import *

NAME, IDEA = (
    'Noite',
    'Frutas só em contorno no escuro. O placar fica numa faixa no topo e a linha de vidas o acompanha.',
)

REF = 'Super Hexagon: uma informação por vez e recomeço imediato.'
TRADE = 'O mais focado e econômico em telas OLED. As frutas ficam menos apetitosas.'
FONT_ = 'Outfit'
BG, INK, DIM, OFF = '#0B0F0D', '#F1F5EF', '#8E9A92', '#2B332E'

COL = {
    'watermelon': '#FF5D62',
    'orange': '#FF9D3D',
    'passionfruit': '#FFD84A',
    'lime': '#B6F05A',
    'jaboticaba': '#C79BFF',
    'cashew': '#FF7A4D',
    'bomb': '#F1F5EF',
}

SKIN = {'watermelon': '#5BE38B', 'passionfruit': '#E58AC0'}


def piece(st, kind, parts, x, y, r, rot, k):
    for role, p, mode in parts:
        if role in ('pith', 'neck'):
            continue

        c = COL[kind]

        if role == 'skin':
            c = SKIN.get(kind, c)

        if role == 'mark' and kind == 'watermelon':
            c = SKIN[kind]

        if role == 'leaf':
            c = '#5BE38B'

        if role in ('spark', 'cross'):
            c = '#FF5D62'

        q = p.to(x, y, r, rot)

        if role == 'seed':
            vec(st, q, c, name=role)
            continue

        if role in ('skin', 'nut'):
            vec(st, q, BG, c + '1F', 9 * k, 'glow')

        vec(
            st,
            q,
            c + '1A' if role == 'flesh' else None,
            c,
            (2.2 if role == 'skin' else 1.6) * k,
            role,
        )


def stage(parent, W, H):
    m = match(W)
    k = m['k']
    big = W > 700
    pad = 40 if big else 24
    st = F(parent, 'Match', w=W, h=H, fill=BG, clip=True)
    text(st, pad, 28, 260, GAME['score'], 72 if big else 56, 'r', INK, FONT_, ls='-2%')
    b = F(st, 'Pause', row=True, x=W - pad - 34, y=22, w=44, h=44, align='center', cross='center')
    I(b, 'pause', 24, INK)
    reg(b, 'icon', 'pause')

    text(
        st,
        W - pad - 220,
        72 if not big else 82,
        220,
        f'{GAME["best_label"]} {GAME["best"]}',
        14 if not big else 16,
        'r',
        DIM,
        FONT_,
        'max',
    )

    n = GAME['lives_max']
    gap = 6
    w = (W - pad * 2 - gap * (n - 1)) / n

    for i in range(n):
        F(
            st,
            'life',
            x=pad + i * (w + gap),
            y=112 if big else 98,
            w=w,
            h=3,
            r=1.5,
            fill=INK if i < GAME['lives'] else OFF,
        )

    for a in m['air']:
        piece(st, a[0], whole(a[0]), a[1], a[2], a[3], a[4], k)

    for kind, x, y, r, rot in halves(m, 13):
        piece(st, kind, half(kind), x, y, r, rot, k)

    for kind, x, y, r, rot in drops(m, per=6):
        vec(st, oval(x, y, r * 0.5), COL[kind], name='spark')

    for w_, a_ in ((17, '14'), (9, '2E')):
        vec(st, blade(m, w_ * k), '#D8FFE6' + a_, name='blade glow')

    vec(st, blade(m, 3.2 * k), '#FFFFFF', name='blade')
    cx, cy = (m['b'][0] - 40, m['b'][1] - 8) if big else (m['b'][0] - 104, m['b'][1] - 108)
    text(st, cx, cy, 120 * k, GAME['bonus'], 34 * k, 'm', INK, FONT_, 'max')
    text(st, cx, cy + 38 * k, 120 * k, GAME['combo'], 14 * k, 'r', DIM, FONT_, 'max')


def draw():
    stage(Board('Noite, partida', 'night-game', 390, 844), 390, 844)
    stage(Board('Noite, partida no computador', 'night-game-desktop', 1280, 800), 1280, 800)
