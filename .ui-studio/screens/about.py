"""About the game: sharing it, its pieces, who made it and its code. The whole page, past the screen."""

from paper import *

PIECES = [
    ('watermelon', 'Melancia', ['A maior da mesa. Mais de 90% dela é', 'água.']),
    ('orange', 'Laranja', ['Nenhum país produz tanta laranja', 'quanto o Brasil.']),
    ('passionfruit', 'Maracujá', ['O nome vem do tupi e lembra comida', 'servida na cuia.']),
    ('lime', 'Limão', ['É o taiti, o verdinho que quase não tem', 'sementes.']),
    ('cashew', 'Caju', ['A fruta de verdade é a castanha. O resto', 'é o cabinho dela.']),
    ('jaboticaba', 'Jabuticaba', ['A menor da mesa. Nasce grudada no', 'tronco da árvore.']),
    ('bomb', 'Bomba', ['Não é fruta. Deixe cair.']),
]

LINKS = [
    ('Luís Clício', 'Criador do Zás, no GitHub'),
    ('Código do jogo', 'Aberto a todos, com licença MIT'),
]

INTRO = {
    'phone': [
        'O Zás é um jogo de cortar frutas de papel,',
        'feito para passar o tempo. Não tem anúncios',
        'nem cadastro, funciona sem internet, e seus',
        'recordes ficam só neste aparelho.',
    ],
    'desktop': [
        'O Zás é um jogo de cortar frutas de papel, feito para passar o tempo. Não tem anúncios nem',
        'cadastro, funciona sem internet, e seus recordes ficam só neste aparelho.',
    ],
}


def about(title, slug, W, copied=False):
    big = W > 700
    H = 968 if big else 1278
    x, w = (280, 720) if big else (24, 342)
    STAGE_W[0] = W
    root = Board(title, slug, W, H, y=1500 if big else 0)
    st = F(root, 'Table', w=W, h=H, fill=C['page'], clip=True)

    def line_of(middle, s, size, wt='r', c=None, left=x):
        at(st, middle, s, size, wt, c, x=left, w=w, align='min')

    IconBtn(st, 'back', x - 11, 48 if big else 50.5)
    line_of(122 if big else 124.5, 'Sobre', 40, 's')

    for i, words in enumerate(INTRO['desktop' if big else 'phone']):
        line_of((165.5 if big else 168) + i * 24.65, words, 17)

    Btn(
        st,
        'Link copiado' if copied else 'Compartilhar o jogo',
        'primary',
        'check' if copied else 'share',
        w=326,
        x=x if big else 32,
        y=223.5 if big else 275,
    )  # the button itself answers

    line_of(329 if big else 380.5, 'Na mesa', 26, 's')
    top, columns = (352, 2) if big else (404, 1)

    for i, (kind, name, facts) in enumerate(PIECES):
        left = x + i % columns * 380
        y = top + i // columns * 85.75
        h = 85.75 if len(facts) > 1 else 72

        if kind == 'bomb':
            y += 12  # room for the fuse

        piece(st, kind, left + 26, y + (h - 1.5) / 2, 21, -12)
        first = y + 20.5 if len(facts) > 1 else y + 23.5
        line_of(first, name, 19, 'm', left=left + 68)

        for j, fact in enumerate(facts):
            line_of(first + 24.5 + j * 19.5, fact, 15, 'r', C['dim'], left + 68)

        if i < len(PIECES) - 1:
            F(st, 'line', x=left, y=y + h - 1.5, w=340 if big else w, h=1.5, fill=C['border'])

    line_of(743 if big else 1052, 'Quem fez', 26, 's')

    for i, (name, note) in enumerate(LINKS):
        y = (766 if big else 1075) + i * 62
        line_of(y + 18.5, name, 19, 'm')
        line_of(y + 44.5, note, 15, 'r', C['dim'])
        I(F(st, 'chevron', x=x + w - 22, y=y + 19.5, w=22, h=22), 'chevron', 22, C['ink'], sw=2.4)
        F(st, 'line', x=x, y=y + 60.5, w=w, h=1.5, fill=C['border'])
        reg(F(st, 'Link ' + name, x=x, y=y, w=w, h=62), 'website', name)

    line_of(920.5 if big else 1229.5, 'Letras em Fredoka, uma fonte livre.', 15, 'r', C['dim'])


def draw():
    def page(W, H):
        about('Sobre', 'about', W)
        about('Sobre, link copiado', 'about-shared', W, copied=True)

    both(page)
