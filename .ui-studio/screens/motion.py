"""How the cut moves: the timings and the rules of the gesture, frame by frame."""

from paper import *

PW, PH = 256, 300


def draw():
    W, H = 1560, 1060

    root = F(
        Board('Como o corte se move', 'motion', W, H),
        'Table',
        w=W,
        h=H,
        fill=C['surface'],
        clip=True,
    )

    text(root, 60, 48, 800, 'Como o corte se move', 40, 's', C['ink'], FONT)

    def panel(col, row, title, body):
        x, y = 60 + col * (PW + 40), 128 + row * 456
        st = F(root, title, x=x, y=y, w=PW, h=PH, r=22, fill=C['page'], clip=True)
        c = F(root, 'caption', col=True, x=x, y=y + PH + 16, w=PW, gap=4, clip=False)
        T(c, title, 19, 's', C['ink'])
        T(c, body, 15, 'r', C['dim'], fw=True)

        return st

    def finger(st, x, y):
        vec(st, oval(x, y, 13), '#3B2F2A2E', C['ink'], 2, 'finger')

    def cut(st, gap, dy, turn, conf=None):
        m = line(28, 200, 228, 90)
        m['cut'] = [('watermelon', 128, 145 + dy, 50)]

        for i, (k, x, y, r, rot) in enumerate(halves(m, gap)):
            piece(st, k, x, y, r, rot + (5 - turn if i == 0 else turn - 5), True, side=i)

        if conf:
            for k, x, y, r, rot in drops(m, 9, 9):
                vec(st, oval(x, y, r * conf), PAL[k]['flesh'], name='confetti')

    full = line(28, 200, 228, 90)
    st = panel(0, 0, '0 a 30 ms', 'A fenda abre junto com o dedo e já mostra a polpa.')
    slit(st, full, 5, 0, 4)
    cut(st, 3, 0, 0)
    finger(st, 230, 88)
    st = panel(1, 0, '30 a 120 ms', 'As metades se afastam 12 px sem perder a velocidade.')
    slit(st, full, 5, 0, 4)
    cut(st, 12, 0, 5, 1)
    st = panel(2, 0, '120 a 450 ms', 'Elas giram e caem. A fenda fecha a partir da origem.')
    slit(st, line(118, 150, 228, 90), 4, 0, 3)
    cut(st, 24, 50, 24, 0.6)
    st = panel(3, 0, '450 a 550 ms', 'A borda assenta e a mesa volta a ficar limpa.')
    slit(st, line(190, 111, 228, 90), 2.5, 0, 1.5)
    cut(st, 34, 150, 42)
    st = panel(4, 0, 'Combo', 'Aparece por 550 ms e encolhe de 115% para 100% em 120 ms.')
    m = line(28, 244, 228, 134)
    m['cut'] = [('orange', 62, 225, 27), ('lime', 128, 189, 25), ('jaboticaba', 190, 155, 20)]
    slit(st, m, 4, 0, 3)

    for i, (k, x, y, r, rot) in enumerate(halves(m, 9)):
        piece(st, k, x, y, r, rot, True, side=i % 2)

    text(st, 42, 96, 100, '+3', 34, 's', C['ink'], FONT, 'center')
    text(st, 42, 132, 100, '3 frutas', 14, 'm', C['dim'], FONT, 'center')

    st = panel(0, 1, 'Bomba: 220 ms', 'A mesa rasga de dentro para fora.')
    slit(st, line(20, 214, 118, 164), 4, 0, 3)
    tear(st, 138, 150, 38, bits=0)

    st = panel(
        1, 1, 'Bomba: mais 500 ms', 'Tudo para. A fenda aberta mostra onde o dedo tocou a bomba.'
    )

    slit(st, line(20, 214, 118, 164), 4, 0, 3)
    tear(st, 138, 150, 62)
    st = panel(2, 1, 'Parou 120 ms', 'O corte termina, mesmo com o dedo na tela. O combo fecha.')
    slit(st, line(36, 196, 196, 118), 5, 0, 3)
    finger(st, 198, 117)
    vec(st, oval(198, 117, 24), None, C['borderStrong'], 2, 'wait ring')

    st = panel(
        3, 1, 'Virou mais de 110°', 'Começa outra fenda e outra contagem. Esfregar não rende combo.'
    )

    slit(st, line(36, 120, 208, 92), 5, 0, 3)
    slit(st, line(208, 108, 60, 206), 5, 0, 3)
    finger(st, 58, 208)
    st = panel(4, 1, 'Área de acerto', 'A fruta perdoa: 115% do desenho. A bomba também: 80%.')
    piece(st, 'orange', 78, 160, 38)
    vec(st, oval(78, 160, 38 * 1.15), None, C['green'], 2.5, 'fruit hit area')
    piece(st, 'bomb', 184, 160, 38)
    vec(st, oval(184, 160, 38 * 0.8), None, '#F29A7D', 2.5, 'bomb hit area')
