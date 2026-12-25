"""Records, straight on the table; settings, on sheets of paper over it."""

from paper import *
from screens.home import home
from screens.game import pause


def sheet(title, slug, W, H):
    big = W > 700
    x = 410 if big else 24
    w = 460 if big else 342
    st = stage(title, slug, W, H)
    IconBtn(st, 'back', x - 11, 48 if big else 51)
    at(st, 122 if big else 125, 'Recordes', 40, 's', x=x, w=w, align='min')

    return st, x, w


def records(W, H, first=False):
    st, x, w = sheet(
        'Recordes, só o Clássico jogado' if first else 'Recordes',
        'records-first' if first else 'records',
        W,
        H,
    )

    rows = [
        ('watermelon', 'Clássico', '7 de dezembro', '342'),
        ('orange', 'Contra o tempo', '19 de dezembro', '87'),
        ('passionfruit', 'Desafio do dia', 'Melhor de hoje', '156'),
        ('lime', 'Zen', 'Frutas cortadas', '1.204'),
    ]

    if first:
        rows = [('watermelon', 'Clássico', 'Hoje', '12')] + [
            (f, n, 'Ainda não jogado', None) for f, n, _, _ in rows[1:]
        ]

    y, h = (154, 83.2) if W > 700 else (157, 87.8)

    for i, (f, n, d, v) in enumerate(rows):
        c = y + h * i + h / 2
        piece(st, f, x + 24, c, 19.4, -12)
        at(st, c - 9, n, 19, 'm', x=x + 64, w=240, align='min')
        at(st, c + 12, d, 15, 'r', C['dim'], x=x + 64, w=240, align='min')

        if v:
            at(st, c, v, 30, 's', x=x, w=w, align='max')

        if i < 3:
            F(st, 'line', x=x, y=y + h * (i + 1) - 1.5, w=w, h=1.5, fill=C['border'])


def records_empty(W, H):
    st, x, w = sheet('Recordes, vazio', 'records-empty', W, H)
    c = W / 2
    up = 22.5 if W > 700 else 0

    for dx, r in ((-84, 32), (0, 45), (84, 32)):
        vec(st, oval(c + dx, 406 - up, r), None, C['borderStrong'], 2.5, 'outline')

    at(st, 492 - up, 'Nenhuma partida ainda', 26, 's')
    at(st, 526 - up, 'Seu melhor resultado aparece aqui', 17, 'r', C['dim'])
    Btn(st, 'Jogar', 'primary', 'play', w=326, x=c - 163, y=561 - up)


def settings_panel(st, W, H, sound=True, erase=True):
    p = Panel(st, W, H, 549 if erase else 425)
    p.text(45.5, 'Ajustes', 32, 's')

    for dy, n, on in (
        (108.5, 'Sons', sound),
        (170.5, 'Vibração', True),
        (232, 'Menos movimento', False),
    ):
        p.text(dy if n != 'Menos movimento' else dy - 10, n, 19, 'm', align='min')
        p.switch(dy, on, n)

    p.text(245, 'Tira giros e confetes', 15, 'r', C['dim'], 'min')

    for dy in (138, 200, 262.5, 324.5) + ((386.5,) if erase else ()):
        p.rule(dy)

    rows = [(295, 'Ajustes avançados')] + (
        [(357, 'Instalar no aparelho'), (419, 'Apagar recordes')] if erase else []
    )

    for dy, n in rows:
        p.text(dy, n, 19, 'm', C['brandText'] if n == 'Apagar recordes' else C['ink'], 'min')
        reg(F(st, 'Row ' + n, x=p.ix, y=p.y + dy - 31, w=p.iw, h=62), 'row', n)

    I(
        F(st, 'chevron', x=p.ix + p.iw - 22, y=p.y + 284, w=22, h=22),
        'chevron',
        22,
        C['ink'],
        sw=2.4,
    )

    if erase:
        I(
            F(st, 'install', x=p.ix + p.iw - 22, y=p.y + 346, w=22, h=22),
            'install',
            22,
            C['ink'],
            sw=2.4,
        )

    p.btn(468 if erase else 344, 'Pronto')

    return p


def settings(title, slug, W, H, sound=True):
    """Over the home. From a match's pause, there is no installing nor erasing."""
    st = home(W, H, title, slug, live=False)
    settings_panel(st, W, H, sound)

    return st


def settings_pause(W, H):
    settings_panel(
        pause('settings-pause', W, H, 'classic', 'Ajustes, durante a partida'), W, H, erase=False
    )


def erase(W, H):
    st = settings('Ajustes, apagar recordes', 'settings-erase', W, H)
    p = Panel(st, W, H, 275)
    p.text(45.5, 'Apagar recordes?', 32, 's')
    p.text(93, 'Os resultados dos quatro modos', 17, 'r', C['dim'])
    p.text(115, 'somem deste aparelho.', 17, 'r', C['dim'])
    p.btn(144, 'Apagar')
    reg(p.btn(214, 'Cancelar', 'plain'), 'close', 'Cancelar')


def advanced(W, H):
    st = settings('Ajustes avançados', 'settings-advanced', W, H)
    big = W > 700
    p = Panel(st, W, H, 770, 360 if big else 350)
    p.text(42.5, 'Ajustes avançados', 26, 's')

    rows = (
        ('Velocidade das frutas', '100%', 0.4),
        ('Parado encerra o corte', '120 ms', 0.25),
        ('Virada encerra o corte', '110°', 0.4545),
        ('Área da fruta', '115%', 0.375),
        ('Área da bomba', '80%', 0.6),
        ('Duração da fenda', '550 ms', 0.4167),
        ('Separação das metades', '12 px', 0.3333),
    )

    for i, (n, v, u) in enumerate(rows):
        dy = 81 + 62 * i
        y = p.y + dy + 29
        kx = p.ix + 13 + (p.iw - 26) * u
        p.text(dy, n, 17, 'r', align='min')
        p.text(dy, v, 17, 's', align='max')
        F(st, 'track', x=p.ix, y=y - 4, w=p.iw, h=8, r=4, fill=C['sunken'])
        F(st, 'fill', x=p.ix, y=y - 4, w=p.iw * u, h=8, r=4, fill=C['green'])
        F(st, 'knob', x=kx - 13, y=y - 13, w=26, h=26, r=13, fill=C['green'], shadow=hard(3))

    p.text(536.5, 'Mostrar área de acerto', 19, 'm', align='min')
    p.switch(536, False, 'hit areas')

    for dy, t in zip(
        (577, 596.5),
        ('Velocidade e áreas não valem no Desafio do', 'dia, que é igual para todos.')
        if big
        else ('Velocidade e áreas não valem no Desafio', 'do dia, que é igual para todos.'),
    ):
        p.text(dy, t, 15, 'r', C['dim'], 'min')

    p.btn(620, 'Voltar ao padrão', 'soft')
    p.btn(688, 'Pronto')


def draw():
    def page(W, H):
        records(W, H)
        records(W, H, True)
        records_empty(W, H)
        settings('Ajustes', 'settings', W, H)
        settings('Ajustes, sem sons', 'settings-muted', W, H, sound=False)
        settings_pause(W, H)
        advanced(W, H)
        erase(W, H)

    both(page)
