"""Home: picking a mode is slicing its fruit."""

from paper import *

MODES = [
    ('classic', 'Clássico', 'Recorde 342', 'watermelon'),
    ('timed', 'Contra o tempo', 'Recorde 87', 'orange'),
    ('zen', 'Zen', 'Sem bombas', 'lime'),
    ('daily', 'Desafio do dia', '25 de dezembro', 'passionfruit'),
]


def mode(st, m, x, y, r, note, live=True):
    """note: the middle of the mode's name."""
    slug, label, cap, fruit = m
    big = slug == 'classic'
    piece(st, fruit, x, y, r, -12)
    at(st, note, label, 26 if big else 16, 's' if big else 'm', x=x - 100, w=200)
    at(st, note + (27 if big else 20), cap, 16 if big else 14, 'r', C['dim'], x=x - 100, w=200)

    if live:
        reg(
            F(
                st,
                'Mode ' + label,
                x=x - (100 if big else 58),
                y=y - r - 8,
                w=200 if big else 116,
                h=note - y + r + 44,
            ),
            'mode',
            slug,
        )


def home(W, H, title='Início', slug='home', live=True, **caps):
    """caps: the captions that differ from MODES, by mode. live=False: only the background of a panel."""
    big = W > 700
    modes = [(m, l, caps.get(m, c), f) for m, l, c, f in MODES]
    st = stage(title, slug, W, H)
    at(st, 123 if big else 130, 'Zás', 136 if big else 143.5, 's', ls='-2%')
    # the name itself is cut: a strip of table, then the slit over it
    slit(st, line(501, 153, 779, 104) if big else line(48, 161, 342, 109), 9, 0)
    at(st, 219 if big else 229, 'Corte uma fruta para começar', 17, 'r', C['dim'])

    if big:
        mode(st, modes[0], 372, 445, 108, 587, live)

        for i, m in enumerate(modes[1:]):
            mode(st, m, 604 + i * 178, 453, 58, 539, live)
    else:
        mode(st, modes[0], 195, 384, 108, 526, live)

        for i, m in enumerate(modes[1:]):
            mode(st, m, 73 + i * 122, 662, 38, 728, live)

    row = F(st, 'Shortcuts', row=True, x=0, y=728 if big else 771, w=W, align='center', clip=False)

    for ic, l in (('trophy', 'Recordes'), ('sliders', 'Ajustes'), ('about', 'Sobre')):
        Btn(row, l, 'plain', ic, side=14)

    return st


def first_run(W, H):
    big = W > 700
    c = W / 2
    y = 291 if big else 298
    r = 108
    st = stage('Primeira vez', 'first-run', W, H)
    at(st, 113 if big else 119, 'Deslize para cortar', 32 if big else 33.8, 's')
    piece(st, 'watermelon', c, y, r, -12)

    for i in range(13):  # the gesture, as perforated paper
        u = i / 6 - 1
        vec(st, oval(c + u * r * 1.6, y - u * r * 0.7, 4.5), C['surface'], C['ink'], 1.5, 'guide')

    reg(F(st, 'Fruit', x=c - 173, y=y - 112, w=346, h=224), 'piece', 'fruit')
    at(st, 465 if big else 472, 'Mas nunca a bomba', 26, 's')
    at(st, 497 if big else 504, 'Ela tira uma vida', 17, 'r', C['dim'])
    piece(st, 'bomb', c, 612 if big else 624, 54 if big else 57, 10)


def draw():
    def page(W, H):
        home(W, H)
        home(W, H, 'Início, desafio já jogado', 'home-daily-done', daily='Hoje: 156')

        home(
            W,
            H,
            'Início, depois da primeira partida',
            'home-new',
            classic='Recorde 12',
            timed='60 segundos',
        )

        first_run(W, H)

    both(page)
