"""Foundations: colours, type, fruits, bomb and the game's controls."""

from paper import *


def draw():
    st = F(
        Board('Fundamentos', 'foundations', 1280, 1130),
        'Mesa',
        w=1280,
        h=1130,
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

    for i in ('pause', 'back', 'trophy', 'sliders'):
        IconBtn(row, i)
