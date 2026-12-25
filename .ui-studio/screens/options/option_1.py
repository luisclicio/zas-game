"""Paper (Papel): cut paper on a table. The score is the table's own print, behind the fruit."""

from core import *
from art import *

NAME, IDEA = (
    'Papel',
    'Recortes de papel sobre a mesa. O placar é parte do fundo e a fruta passa por cima dele.',
)

REF = 'Two Dots: formas simples e chapadas, legíveis pelo contraste com o fundo.'
TRADE = 'O mais calmo. Troca impacto por conforto em partidas longas.'
FONT_ = 'Fredoka'
BG, PRINT, INK, DIM, SHADE = '#F3EBDD', '#D9C8AC', '#3B2F2A', '#786857', '#6B4A2A38'

PAL = {
    'watermelon': dict(
        skin='#3F7D4E', mark='#2F6440', pith='#EAF0D2', flesh='#E4574C', seed='#3B2F2A'
    ),
    'orange': dict(skin='#E98A2B', leaf='#4F8A55', pith='#FBEBCB', flesh='#F3A13C', mark='#FBEBCB'),
    'passionfruit': dict(
        skin='#8A4668', leaf='#4F8A55', pith='#F6E4DC', flesh='#EDB52F', seed='#3B2F2A'
    ),
    'lime': dict(skin='#8DB03F', mark='#B9D071'),
    'jaboticaba': dict(skin='#4A3150', mark='#8A6C91'),
    'cashew': dict(skin='#E2553B', mark='#F29A7D', nut='#8B7355'),
    'bomb': dict(skin='#3B2F2A', neck='#5A4A42', fuse='#786857', spark='#E98A2B', cross='#F3EBDD'),
}


def piece(st, kind, parts, x, y, r, rot, k):
    for role, p, mode in parts:  # one hard shadow under the whole piece
        if role in ('skin', 'nut', 'neck', 'leaf'):
            vec(st, p.to(x + 3 * k, y + 7 * k, r, rot), SHADE, name='shadow')

    for role, p, mode in parts:
        c = PAL[kind][role]
        q = p.to(x, y, r, rot)
        vec(st, q, c, name=role) if mode == 'fill' else vec(st, q, None, c, max(2, r * 0.08), role)


def stage(parent, W, H):
    m = match(W)
    k = m['k']
    big = W > 700
    st = F(parent, 'Match', w=W, h=H, fill=BG, clip=True)
    size = 380 if big else 208
    text(st, 0, 190 if big else 96, W, GAME['score'], size, 's', PRINT, FONT_, 'center', ls='-2%')

    text(
        st,
        24 * k,
        38 * k - 8,
        200,
        f'{GAME["best_label"]} {GAME["best"]}',
        16 if not big else 18,
        'm',
        DIM,
        FONT_,
    )

    for i in range(GAME['lives_max']):
        x = W / 2 + (i - 1) * 30 * k
        y = 38 * k

        if i < GAME['lives']:
            piece(st, 'orange', whole('orange'), x, y, 9 * k, 0, 0.35)
        else:
            vec(st, oval(x, y, 8 * k), None, '#B9A88E', 2, 'lost life')

    b = F(
        st,
        'Pause',
        row=True,
        x=W - 24 * k - 44,
        y=38 * k - 22,
        w=44,
        h=44,
        align='center',
        cross='center',
    )

    I(b, 'pause', 24, INK)
    reg(b, 'icon', 'pause')

    for a in m['air']:
        piece(st, a[0], whole(a[0]), a[1], a[2], a[3], a[4], k)

    for kind, x, y, r, rot in halves(m):
        piece(st, kind, half(kind), x, y, r, rot, k)

    for kind, x, y, r, rot in drops(m, per=4):
        vec(st, oval(x, y, r), PAL[kind]['flesh'], name='confetti')

    vec(st, blade(m, 5 * k), '#FFFDF7', name='blade')
    tw, th = 124 * k, 40 * k
    tx, ty = (m['b'][0] - tw + 14, m['b'][1] - 112 * k) if big else (248, 462)
    F(st, 'tag shadow', x=tx + 3, y=ty + 5, w=tw, h=th, r=th / 2, fill=SHADE)

    t = F(
        st,
        'Combo',
        row=True,
        x=tx,
        y=ty,
        w=tw,
        h=th,
        r=th / 2,
        fill='#FFFDF7',
        align='center',
        cross='center',
        gap=7 * k,
    )

    T(t, GAME['combo'], 16 * k, 'm', INK, font=FONT_, lh='100%')
    T(t, GAME['bonus'], 18 * k, 's', '#C23F35', font=FONT_, lh='100%')


def draw():
    stage(Board('Papel, partida', 'paper-game', 390, 844), 390, 844)
    stage(Board('Papel, partida no computador', 'paper-game-desktop', 1280, 800), 1280, 800)
