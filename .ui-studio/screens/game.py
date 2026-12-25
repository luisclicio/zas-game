"""Match: the four modes, the moments that change the screen, and the pause."""

from paper import *

TXT = {
    'classic': dict(score='128', left='Recorde 342'),
    'timed': dict(score='64', left='Recorde 87'),
    'zen': dict(score=None, left=None),
    'daily': dict(score='93', left='25 de dezembro'),
}


def lives(st, W, k, n):
    for i in range(3):
        x = W / 2 + (i - 1) * 32 * k + (0 if W > 700 else 14)
        y = 44

        if i < n:
            piece(st, 'orange', x, y, 10 * k)
        else:
            vec(st, oval(x, y, 9 * k), None, C['borderStrong'], 2, 'lost life')


def points(st, W, H, s):
    big = W > 700
    size = 240 if big else 179.4
    at(st, H * (0.23 if big else 0.22) - 4, s, size, 's', C['print'], tnum=False)


def table(
    title, slug, W, H, mode='classic', left=2, moment=None, score=None, live=True, last=False
):
    t = TXT[mode]
    m = scene(W)
    k = m['k']
    big = W > 700
    cy = 44
    st = stage(title, slug, W, H)

    if t['score']:
        points(st, W, H, score or t['score'])

    if t['left']:
        at(st, cy, t['left'], 17, 'm', C['dim'], 24, 200, 'min')

    if mode in ('classic', 'daily'):
        lives(st, W, k, left)

    if mode == 'timed':
        size = 40 if last else 28  # the last ten seconds grow and turn red

        clock = text(
            st,
            W / 2 - 60 + (0 if big else 14),
            cy - size / 2,
            120,
            '0:07' if last else '0:42',
            size,
            's',
            C['brandText'] if last else C['ink'],
            FONT,
            'center',
        )

        if live:
            reg(clock, 'piece', 'clock')

    IconBtn(st, 'pause', W - 61, cy - 24)

    if moment not in ('miss', 'boom'):
        slit(st, m, 6 * k)

        for i, (kind, x, y, r, rot) in enumerate(halves(m, 12)):
            piece(st, kind, x, y, r, rot, True, side=i % 2)

        for kind, x, y, r, rot in drops(m, per=4):
            vec(st, oval(x, y, r), PAL[kind]['flesh'], name='confetti')

    for kind, x, y, r, rot in m['air']:
        if kind == 'bomb' and mode == 'zen':
            kind = 'orange'

        if (
            moment in ('miss', 'boom')
            and kind == 'lime'
            or moment == 'boom'
            and kind == 'jaboticaba'
        ):
            continue

        if kind == 'bomb' and moment == 'boom':
            continue

        if (
            kind == 'bomb' and moment == 'minus'
        ):  # against the clock the bomb costs points, not the match
            slit(
                st, line(x - 128, y + 50, x - 30, y + 10), 4, 0, 3
            )  # this gesture's own slit, open for 350 ms

            tear(st, x - 6, y, r * 1.15, bits=0)
            text(st, x - 66, y - 13, 120, '−10', 26, 's', C['surface'], FONT, 'center')
            continue

        piece(st, kind, x, y, r, rot)

        if kind == 'bomb' and live:
            reg(F(st, 'Bomb', x=x - r * 1.2, y=y - r * 1.6, w=r * 2.6, h=r * 2.8), 'piece', 'bomb')

    if moment is None and mode != 'zen':
        combo(st, W, m)

    if moment == 'miss':  # the fruit leaves through the table's lower edge
        x = W * (0.35 if big else 0.28)
        piece(st, 'watermelon', x, H + 8, 58 * k, 20)
        notice(st, x, H)

        reg(
            F(st, 'Missed fruit', x=x - 58 * k, y=H - 54 * k, w=116 * k, h=54 * k),
            'piece',
            'missed',
        )

    if moment == 'boom':
        boom(st, W, H, m)
        notice(st, 900 if big else 246, H)

    return st


def notice(st, x, H, label='Última vida'):
    tag = F(
        st,
        'Notice',
        row=True,
        x=x - 82,
        y=(689 if H > 800 else 643),
        w=164,
        h=46,
        r=23,
        fill=C['ink'],
        align='center',
        cross='center',
    )

    T(tag, label, 18, 'm', C['surface'], lh='100%')


STARTS = {
    'timed': ('Contra o tempo', '60 segundos para cortar', 'A bomba tira 10 pontos', 'orange'),
    'zen': ('Zen', 'Sem bombas e sem fim', 'Corte à vontade', 'lime'),
    'daily': (
        'Desafio do dia',
        'Hoje, todos cortam as mesmas frutas',
        'Faça mais pontos que seus amigos',
        'passionfruit',
    ),
}


def start(slug, W, H, mode):
    """The fruit sliced on the home is still falling; the rule shows as soon as it has fallen past, for up to 2 s."""
    big = W > 700
    head, l1, l2, fruit = STARTS[mode]
    i = list(STARTS).index(mode)
    cy = 44
    st = stage(head + ', começo', slug, W, H)

    if mode != 'zen':
        points(st, W, H, '0')

    if TXT[mode]['left']:
        at(st, cy, TXT[mode]['left'], 17, 'm', C['dim'], 24, 200, 'min')

    if mode == 'daily':
        lives(st, W, scene(W)['k'], 3)

    if mode == 'timed':
        text(
            st,
            W / 2 - 60 + (0 if big else 14),
            cy - 14,
            120,
            '1:00',
            28,
            's',
            C['ink'],
            FONT,
            'center',
        )

    y = 354 if big else 372
    at(st, y, head, 34, 's')

    for n, l in enumerate((l1, l2)):
        at(st, y + 41 + n * 27, l, 19 if big else 18.7, 'm', C['dim'])

    x, fy, r = (604 + i * 178, 600, 58) if big else (73 + i * 122, 690, 38)
    d = r * (0.5 if big else 0.3)

    if not big:
        slit(st, line(x - r * 1.5, fy - 28 + r * 0.6, x + r * 1.5, fy - 28 - r * 0.6), 4, 6)

    piece(st, fruit, x - d * 0.4, fy - d, r, -22, True, side=0)
    piece(st, fruit, x + d * 0.4, fy + d, r, 158, True, side=1)
    reg(F(st, 'Começar', x=0, y=100, w=W, h=H - 100), 'piece', 'start')
    IconBtn(st, 'pause', W - 61, cy - 24)


def boom(st, W, H, m):
    """220 ms of tearing, then 500 ms still: the open slit ties the finger to the bomb, so the loss explains itself."""
    x, y, R = (900, 470, 105) if W > 700 else (246, 520, 92)
    slit(st, line(x - R * 2.3, y + R * 0.7, x - R * 0.4, y + R * 0.1), 7 if W > 700 else 5, 0, 4)
    tear(st, x, y, R)
    reg(F(st, 'Continuar', x=0, y=100, w=W, h=H - 100), 'piece', 'blast')


def pause(slug, W, H, mode, title=None):
    st = table(
        title
        or 'Pausa, '
        + dict(classic='Clássico', timed='Contra o tempo', zen='Zen', daily='Desafio do dia')[mode],
        slug,
        W,
        H,
        mode,
        live=False,
    )

    zen = mode == 'zen'
    p = Panel(st, W, H, 283 if zen else 353)
    p.text(45.5, 'Pausa', 32, 's')
    reg(p.btn(82, 'Continuar', 'primary', 'play'), 'close', 'Continuar')

    if not zen:
        p.btn(152, 'Recomeçar', 'soft', 'restart')

    p.btn(152 if zen else 222, 'Ajustes', 'soft', 'sliders')
    p.btn(222 if zen else 292, 'Terminar' if zen else 'Sair', 'plain')

    return st


def draw():
    def page(W, H):
        table('Clássico', 'game', W, H)
        table('Clássico, última vida', 'game-miss', W, H, left=1, moment='miss', score='131')
        table('Clássico, bomba', 'game-boom', W, H, left=1, moment='boom')

        for md in STARTS:
            start('start-' + md, W, H, md)

        table('Contra o tempo', 'game-timed', W, H, 'timed')

        table(
            'Contra o tempo, 10 segundos finais',
            'game-timed-last',
            W,
            H,
            'timed',
            score='91',
            last=True,
        )

        table('Contra o tempo, bomba', 'game-timed-bomb', W, H, 'timed', moment='minus', score='54')
        table('Zen', 'game-zen', W, H, 'zen')
        table('Desafio do dia', 'game-daily', W, H, 'daily')
        table('Desafio do dia, bomba', 'game-daily-boom', W, H, 'daily', left=1, moment='boom')

        for md, s in (
            ('classic', 'pause'),
            ('timed', 'pause-timed'),
            ('zen', 'pause-zen'),
            ('daily', 'pause-daily'),
        ):
            pause(s, W, H, md)

    both(page)
