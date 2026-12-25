"""Foundations: colours, type, fruits, bomb, the game's controls, the app's icon and the link's banner."""

from paper import *


def app_icon(st, x, y, size, corner):
    """The same drawing as ../src/icon.svg, on 64 x 64."""
    k = size / 64
    box = F(
        st,
        'App icon',
        x=x,
        y=y,
        w=size,
        h=size,
        r=corner * k,
        fill=C['page'],
        stroke=C['border'],
        shadow=hard(4),
        clip=True,
    )

    piece(box, 'watermelon', 28.29 * k, 30.35 * k, 21 * k, -28, True)
    piece(box, 'watermelon', 35.71 * k, 33.65 * k, 21 * k, 152, True, side=1)


def link_banner(st, x, y, k):
    """The same drawing as ../docs/banner.js, on 1200 x 630."""
    box = F(
        st,
        'Link banner',
        x=x,
        y=y,
        w=1200 * k,
        h=630 * k,
        fill=C['page'],
        stroke=C['border'],
        shadow=hard(4),
        clip=True,
    )

    for kind, px, py, radius, turn in (
        ('cashew', 690, 150, 74, -14),
        ('lime', 1085, 505, 72, 20),
        ('bomb', 1090, 135, 66, 10),
    ):
        piece(box, kind, px * k, py * k, radius * k, turn)

    for kind, side, px, py, radius, turn in (
        ('watermelon', 0, 868, 268, 150, -24),
        ('watermelon', 1, 912, 366, 150, 156),
        ('orange', 0, 668, 440, 82, -24),
        ('orange', 1, 700, 512, 82, 156),
    ):
        piece(box, kind, px * k, py * k, radius * k, turn, True, side=side)

    STAGE_W[0] = 620 * k
    at(box, 250 * k, 'Zás', 207 * k, 's')
    slit(box, line(90 * k, 282 * k, 530 * k, 205 * k), 14 * k, 0)
    at(box, 425 * k, 'Corte as frutas, fuja da bomba', 36 * k, 'm')
    at(box, 475 * k, 'Sem anúncios', 36 * k, 'm', C['dim'])


def draw():
    st = F(
        Board('Fundamentos', 'foundations', 1280, 1480),
        'Mesa',
        w=1280,
        h=1480,
        fill=C['page'],
        clip=True,
    )

    text(st, 60, 50, 600, 'Fundamentos', 44, 's', C['ink'], FONT)

    names = dict(
        page='Mesa',
        surface='Folha',
        print='Impresso',
        slit='Fenda',
        ink='Tinta',
        dim='Tinta clara',
        brand='Ação',
        green='Ligado',
    )

    for i, (k, n) in enumerate(names.items()):
        x = 60 + i * 146
        F(st, n, x=x, y=130, w=126, h=80, r=18, fill=C[k], stroke=C['border'], shadow=hard(4))
        text(st, x, 226, 126, n, 16, 'm', C['ink'], FONT)
        text(st, x, 248, 126, C[k], 14, 'r', C['dim'], FONT)

    text(st, 60, 310, 300, 'Fredoka', 28, 's', C['ink'], FONT)

    for i, (s, w, t) in enumerate(
        (
            (44, 's', 'Título'),
            (24, 's', 'Subtítulo'),
            (19, 'm', 'Botão'),
            (17, 'r', 'Texto'),
            (15, 'r', 'Legenda'),
        )
    ):
        text(
            st,
            60 + i * 200,
            366 + (44 - s) * 0.8,
            200,
            t,
            s,
            w,
            C['ink'] if i < 4 else C['dim'],
            FONT,
        )

    text(st, 60, 460, 500, 'Inteiras', 28, 's', C['ink'], FONT)

    for i, (k, n) in enumerate(
        (
            ('watermelon', 'Melancia'),
            ('orange', 'Laranja'),
            ('passionfruit', 'Maracujá'),
            ('lime', 'Limão'),
            ('cashew', 'Caju'),
            ('jaboticaba', 'Jabuticaba'),
            ('bomb', 'Bomba'),
        )
    ):
        x = 130 + i * 165

        r = dict(
            watermelon=58, orange=44, passionfruit=40, lime=38, cashew=42, jaboticaba=28, bomb=38
        )[k]

        piece(st, k, x, 580, r)
        text(st, x - 80, 660, 160, n, 16, 'm', C['ink'], FONT, 'center')

    text(st, 60, 720, 500, 'Cortadas', 28, 's', C['ink'], FONT)

    for i, k in enumerate(('watermelon', 'orange', 'passionfruit', 'lime', 'cashew', 'jaboticaba')):
        x = 130 + i * 128
        r = (54, 42, 38, 38, 42, 28)[i]
        piece(st, k, x, 838, r, -5, True)
        piece(st, k, x, 858, r, 185, True, side=1)

    text(st, 880, 720, 500, 'A fenda', 28, 's', C['ink'], FONT)
    slit(st, line(880, 880, 1210, 810), 9, 0, 4)
    row = F(st, 'controls', row=True, x=60, y=980, gap=20, cross='center', clip=False)
    Btn(row, 'Jogar de novo', 'primary', 'restart')
    Btn(row, 'Compartilhar', 'default', 'share')
    Btn(row, 'Início', 'plain')
    Toggle(row, True, 'on')
    Toggle(row, False, 'off')

    for i in ('pause', 'back', 'trophy', 'sliders', 'about'):
        IconBtn(row, i)

    text(st, 60, 1090, 500, 'Ícone do app', 28, 's', C['ink'], FONT)
    app_icon(st, 60, 1150, 160, 14)
    app_icon(st, 250, 1150, 160, 32)  # Android may cut it as a circle
    app_icon(st, 440, 1150, 64, 14)
    app_icon(st, 440, 1246, 32, 14)

    text(st, 640, 1090, 500, 'Banner do link', 28, 's', C['ink'], FONT)
    link_banner(st, 640, 1150, 0.475)
