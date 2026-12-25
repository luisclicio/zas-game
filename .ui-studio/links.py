"""Where each click goes. Each rule: (frame, kind, label, destination); the first match wins.
frame: the slug where the click happens (None: any; a tuple: several; 'prefix*': a family).
destination: a frame's slug, or 'back'. The desktop twins follow the same rules among themselves."""

HOMES = ('home', 'home-daily-done', 'home-new')

RULES = [
    (None, 'close', '*', 'back'),
    # what a settings sheet covers: a click there only closes the sheet
    (
        ('settings', 'settings-muted', 'settings-advanced', 'settings-erase'),
        'button',
        'Recordes',
        'back',
    ),
    ('settings-pause', 'icon', 'pause', 'back'),
    ('settings-pause', 'button', 'Recomeçar', 'back'),
    (HOMES, 'mode', 'classic', 'game'),
    (HOMES, 'mode', 'timed', 'start-timed'),
    (HOMES, 'mode', 'zen', 'start-zen'),
    (HOMES, 'mode', 'daily', 'start-daily'),
    ('start-timed', 'piece', 'start', 'game-timed'),
    ('start-zen', 'piece', 'start', 'game-zen'),
    ('start-daily', 'piece', 'start', 'game-daily'),
    ('home-new', 'button', 'Recordes', 'records-first'),
    ('records-first', 'icon', 'back', 'home-new'),
    (HOMES, 'button', 'Recordes', 'records'),
    (('pause', 'pause-timed', 'pause-zen', 'pause-daily'), 'button', 'Ajustes', 'settings-pause'),
    (None, 'button', 'Ajustes', 'settings'),
    ('settings-pause', 'button', 'Pronto', 'pause'),
    ('settings-advanced', 'button', 'Pronto', 'settings'),
    (None, 'button', 'Pronto', 'home'),
    ('first-run', 'piece', 'fruit', 'game'),
    (('game', 'game-miss', 'game-boom', 'pause'), 'icon', 'pause', 'pause'),
    (
        ('start-timed', 'game-timed', 'game-timed-bomb', 'game-timed-last', 'pause-timed'),
        'icon',
        'pause',
        'pause-timed',
    ),
    (('start-zen', 'game-zen', 'pause-zen'), 'icon', 'pause', 'pause-zen'),
    (
        ('start-daily', 'game-daily', 'game-daily-boom', 'pause-daily'),
        'icon',
        'pause',
        'pause-daily',
    ),
    ('game', 'piece', 'bomb', 'game-boom'),
    ('game-miss', 'piece', 'bomb', 'over'),
    ('game-boom', 'piece', '*', 'game-miss'),
    ('game-timed', 'piece', 'clock', 'game-timed-last'),
    ('game-timed-bomb', 'piece', 'clock', 'over-timed'),
    ('game-timed-last', 'piece', 'clock', 'over-timed-record'),
    (('game-timed', 'game-timed-last'), 'piece', 'bomb', 'game-timed-bomb'),
    ('game-daily', 'piece', 'bomb', 'game-daily-boom'),
    ('game-daily-boom', 'piece', 'blast', 'over-daily'),
    ('game-miss', 'piece', 'missed', 'over-record'),
    ('pause', 'button', 'Recomeçar', 'game'),
    ('pause-timed', 'button', 'Recomeçar', 'game-timed'),
    ('pause-daily', 'button', 'Recomeçar', 'game-daily'),
    (None, 'button', 'Sair', 'home'),
    (None, 'button', 'Terminar', 'home'),
    (
        ('over-daily', 'over-daily-shared', 'over-daily-again'),
        'button',
        'Início',
        'home-daily-done',
    ),
    (None, 'button', 'Início', 'home'),
    (
        ('over-timed', 'over-timed-shared', 'over-timed-record'),
        'button',
        'Jogar de novo',
        'game-timed',
    ),
    (
        ('over-daily', 'over-daily-shared', 'over-daily-again'),
        'button',
        'Jogar de novo',
        'game-daily',
    ),
    (None, 'button', 'Jogar de novo', 'game'),
    (('over-record', 'over-timed-record'), 'button', 'Compartilhar', 'share-card-record'),
    ('over', 'button', 'Compartilhar', 'over-shared'),
    ('over-timed', 'button', 'Compartilhar', 'over-timed-shared'),
    (None, 'button', 'Compartilhar', 'over-daily-shared'),
    (None, 'button', 'Imagem copiada', 'share-card'),
    (None, 'button', 'Jogar', 'game'),
    (None, 'icon', 'back', 'home'),
    ('settings', 'switch', 'Sons', 'settings-muted'),
    ('settings-muted', 'switch', 'Sons', 'settings'),
    (None, 'row', 'Ajustes avançados', 'settings-advanced'),
    ('settings-advanced', 'button', 'Voltar ao padrão', 'settings-advanced'),
    (None, 'row', 'Apagar recordes', 'settings-erase'),
    ('settings-erase', 'button', 'Apagar', 'records-empty'),
]

# Kinds that never need a destination (left out of build/unlinked.txt).
SILENT = ()

# Frames whose controls are specimens, not navigation (left out of build/unlinked.txt).
QUIET_FRAMES = (
    'foundations',
    'motion',
    'settings-erase',
    'compare',
    'paper-game',
    'paper-game-desktop',
    'night-game',
    'night-game-desktop',
    'juice-game',
    'juice-game-desktop',
)
