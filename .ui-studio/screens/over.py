"""Match over: the number, the record, and playing again in one tap."""

from paper import *


def over(title, slug, W, H, head, score, line1, stats, record=False, copied=False):
    big = W > 700
    st = stage(title, slug, W, H)
    c = W / 2

    left = (
        [
            ('watermelon', 0.14 * W, 0.72 * H, 74, -28),
            ('orange', 0.23 * W, 0.84 * H, 50, 160),
            ('passionfruit', 0.86 * W, 0.70 * H, 58, 24),
            ('watermelon', 0.78 * W, 0.86 * H, 64, 195),
        ]
        if big
        else [
            ('watermelon', 0.23 * W, 510, 50, -22),
            ('orange', 0.47 * W, 534, 38, 168),
            ('passionfruit', 0.66 * W, 510, 34, 14),
            ('orange', 0.85 * W, 528, 36, -30),
        ]
    )

    for kind, x, y, r, rot in left:
        piece(st, kind, x, y, r, rot, True)

    if record:
        rnd = random.Random(7)
        cols = ('#E4574C', '#F3A13C', '#8DB03F', '#7B4A94', '#EDB52F')

        for i in range(70 if big else 28):
            x, y = rnd.uniform(16, W - 16), rnd.uniform(16, H * 0.6)

            if abs(x - c) < (185 if big else 150) and 40 < y < 400:
                continue  # in the game they fall behind the text

            vec(
                st,
                P().M(-8, -4).L(8, -4).L(8, 4).L(-8, 4).Z().to(x, y, 1, rnd.uniform(0, 180)),
                cols[i % 5],
                name='confetti',
            )

    at(st, 65.5 if big else 69.5, head, 32 if big else 33.8, 's')

    at(
        st,
        183 if big else 185.5,
        score,
        200 if big else 195,
        's',
        C['brand'] if record else C['ink'],
        ls='-2%',
        tnum=False,
    )

    at(st, 295.5, line1, 19, 'm', C['dim'])

    for (n, l), dx in zip(stats, (-124, -8, 116) if big else (-103, -8, 95)):
        at(st, 347, n, 28, 's', x=c + dx - 60, w=120)
        at(st, 375, l, 15, 'r', C['dim'], x=c + dx - 60, w=120)

    y = 592 if big else 635
    Btn(st, 'Jogar de novo', 'primary', 'restart', w=326, x=c - 163, y=y)

    Btn(
        st,
        'Imagem copiada' if copied else 'Compartilhar',
        'default',
        'check' if copied else 'share',
        w=326,
        x=c - 163,
        y=y + 70,
    )  # the button itself answers

    row = F(st, 'Leave', row=True, x=0, y=y + 136, w=W, align='center', clip=False)
    Btn(row, 'Início', 'plain')


def share_card(title, slug, y, head, note, score, stats, record=False, address=None):
    """The picture that is shared, 1080 x 1350 in the game. The address shows once the game is published."""
    STAGE_W[0] = 360
    st = F(Board(title, slug, 360, 450, y=y), 'Table', w=360, h=450, fill=C['page'], clip=True)
    up = 12 if address else 0
    at(st, 42, head, 26, 's')
    at(st, 69, note, 16, 'm', C['dim'])
    at(st, 150, score, 160, 's', C['brand'] if record else C['ink'], tnum=False)
    at(st, 248 - up / 2, stats, 18, 'm', C['dim'])

    for kind, x, fy, r, rot in (
        ('watermelon', 62, 318, 44, -24),
        ('orange', 142, 334, 32, 168),
        ('passionfruit', 216, 316, 31, 14),
        ('lime', 296, 330, 34, -30),
    ):
        piece(st, kind, x, fy - up, r, rot, True)

    at(st, 407 - up, 'Zás', 56, 's')
    slit(st, line(121, 416 - up, 239, 395 - up), 4, 0)

    if address:
        at(st, 432, address, 15, 'm', C['dim'])

    reg(F(st, 'Close', x=0, y=0, w=360, h=450), 'close', 'card')


def draw():
    def page(W, H):
        st = [('96', 'Frutas'), ('32', 'Bônus'), ('5', 'Maior combo')]
        over('Fim de jogo', 'over', W, H, 'Fim de jogo', '128', 'Recorde 342', st)

        over(
            'Novo recorde',
            'over-record',
            W,
            H,
            'Novo recorde',
            '361',
            'O anterior era 342',
            [('268', 'Frutas'), ('93', 'Bônus'), ('6', 'Maior combo')],
            record=True,
        )

        over(
            'Tempo esgotado',
            'over-timed',
            W,
            H,
            'Tempo esgotado',
            '74',
            'Recorde 87',
            [('58', 'Frutas'), ('16', 'Bônus'), ('4', 'Maior combo')],
        )

        over(
            'Tempo esgotado, novo recorde',
            'over-timed-record',
            W,
            H,
            'Novo recorde',
            '94',
            'O anterior era 87',
            [('71', 'Frutas'), ('23', 'Bônus'), ('5', 'Maior combo')],
            record=True,
        )

        d = (
            'Desafio de hoje',
            '156',
            'Seu melhor de hoje',
            [('118', 'Frutas'), ('38', 'Bônus'), ('5', 'Maior combo')],
        )

        over('Desafio do dia, resultado', 'over-daily', W, H, *d)
        over('Desafio do dia, resultado copiado', 'over-daily-shared', W, H, *d, copied=True)

        over(
            'Desafio do dia, abaixo do melhor',
            'over-daily-again',
            W,
            H,
            'Desafio de hoje',
            '121',
            'Seu melhor de hoje é 156',
            [('97', 'Frutas'), ('24', 'Bônus'), ('4', 'Maior combo')],
        )

        over(
            'Fim de jogo, imagem copiada',
            'over-shared',
            W,
            H,
            'Fim de jogo',
            '128',
            'Recorde 342',
            st,
            copied=True,
        )

        over(
            'Tempo esgotado, imagem copiada',
            'over-timed-shared',
            W,
            H,
            'Tempo esgotado',
            '74',
            'Recorde 87',
            [('58', 'Frutas'), ('16', 'Bônus'), ('4', 'Maior combo')],
            copied=True,
        )

        y = 0 if W < 700 else 1000

        share_card(
            'Imagem compartilhada',
            'share-card',
            y,
            'Desafio do dia',
            '25 de dezembro',
            '156',
            '118 frutas, maior combo 5',
        )

        share_card(
            'Imagem compartilhada, recorde',
            'share-card-record',
            y,
            'Clássico',
            'Novo recorde',
            '361',
            '268 frutas, maior combo 6',
            True,
            'exemplo.com.br/zas',
        )

    both(page)
