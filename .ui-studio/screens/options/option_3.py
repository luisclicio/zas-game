"""Juice (Suco): a flat, loud colour that the match itself paints. Each cut leaves its juice on the wall."""

from core import *
from art import *

NAME, IDEA = (
    'Suco',
    'Cor chapada e frutas grandes. Cada corte mancha o fundo, e a tela vira o retrato da partida.',
)

REF = 'Splatoon: a tinta espalhada mostra o que o jogador fez.'
TRADE = 'O mais divertido e marcante. As manchas precisam clarear com o tempo para não esconder as frutas.'
FONT_ = 'Bricolage Grotesque'
BG, INK, WHITE = '#FFCB3D', '#1F1A17', '#FFF9EC'
SCORE = '#A85F00'  # never the bomb's black: it flies over the score

PAL = {
    'watermelon': dict(
        skin='#14804A', mark='#0C5F36', pith='#FFF9EC', flesh='#F2384A', seed='#1F1A17'
    ),
    'orange': dict(skin='#F26A1B', leaf='#14804A', pith='#FFF9EC', flesh='#FF8A2A', mark='#FFF9EC'),
    'passionfruit': dict(
        skin='#6B2A63', leaf='#14804A', pith='#FFF9EC', flesh='#F5A300', seed='#1F1A17'
    ),
    'lime': dict(skin='#4FA52E', mark='#A6DB6B'),
    'jaboticaba': dict(skin='#3A1B4A', mark='#8E63A6'),
    'cashew': dict(skin='#E8402A', mark='#FF9C7E', nut='#7A6247'),
    'bomb': dict(skin='#1F1A17', neck='#1F1A17', fuse='#1F1A17', spark='#E8402A', cross='#FFF9EC'),
}

STAIN = {'watermelon': '#FF8F6B', 'orange': '#FFAE3B', 'passionfruit': '#FFE48A'}


def piece(st, kind, parts, x, y, r, rot, k):
    for role, p, mode in parts:
        c = PAL[kind][role]
        q = p.to(x, y, r, rot)

        vec(st, q, c, name=role) if mode == 'fill' else vec(
            st, q, None, c, max(2.5, r * 0.09), role
        )


def stage(parent, W, H):
    m = match(W)
    k = m['k']
    big = W > 700
    pad = 40 if big else 24
    st = F(parent, 'Match', w=W, h=H, fill=BG, clip=True)

    old = [
        ('watermelon', 0.86, 0.13, 74, 21),
        ('passionfruit', 0.16, 0.17, 58, 8),
        ('orange', 0.1, 0.70, 66, 13),
        ('watermelon', 0.74, 0.93, 52, 5),
    ]

    for kind, fx, fy, r, seed in old:
        vec(st, splat(seed).to(W * fx, H * fy, r * k * 1.05, 20), STAIN[kind], name='old juice')

    for i, (kind, x, y, r) in enumerate(m['cut']):
        vec(st, splat(30 + i).to(x, y, r * 1.62, 10), STAIN[kind], name='juice')

    size = 220 if big else 150

    text(
        st,
        pad - 6,
        H - size * 0.8 - (72 if big else 66),
        520,
        GAME['score'],
        size,
        'b',
        SCORE,
        FONT_,
        ls='-5%',
        lh='80%',
    )

    text(
        st,
        pad,
        H - (52 if big else 44),
        220,
        f'{GAME["best_label"]} {GAME["best"]}',
        20 if big else 17,
        's',
        INK,
        FONT_,
    )

    for i in range(GAME['lives_max']):  # lives: seeds, a lost one is hollow
        q = drop(pad + 10 * k + i * 28 * k, 48 * (1.1 if big else 1), 9 * k, 0)
        vec(st, q, INK, name='life') if i < GAME['lives'] else vec(st, q, None, INK, 2, 'lost life')

    b = F(st, 'Pause', row=True, x=W - pad - 34, y=26, w=44, h=44, align='center', cross='center')
    I(b, 'pause', 28, INK, sw=3)
    reg(b, 'icon', 'pause')

    for a in m['air']:
        piece(st, a[0], whole(a[0]), a[1], a[2], a[3] * 1.14, a[4], k)

    for kind, x, y, r, rot in halves(m, 12):
        piece(st, kind, half(kind), x, y, r * 1.12, rot, k)

    for kind, x, y, r, rot in drops(m, per=4):
        vec(st, drop(x, y, r * 1.1, rot), PAL[kind]['flesh'], name='drop')

    vec(st, blade(m, 8 * k), WHITE, name='blade')
    cx, cy = m['b'][0] - 200 * k + 14, m['b'][1] - 138 * k
    text(st, cx, cy, 200 * k, GAME['bonus'], 64 * k, 'b', INK, FONT_, 'max', ls='-4%')
    text(st, cx, cy + 62 * k, 200 * k, GAME['combo'], 17 * k, 's', INK, FONT_, 'max')


def draw():
    stage(Board('Suco, partida', 'juice-game', 390, 844), 390, 844)
    stage(Board('Suco, partida no computador', 'juice-game-desktop', 1280, 800), 1280, 800)
