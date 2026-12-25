"""The three directions side by side, with what each one trades."""

from core import *
from screens.options import option_1, option_2, option_3


def draw():
    root = Board('Três direções para a partida', 'compare', 1410, 1180, fill='#FFFFFF')
    row = F(root, 'options', row=True, pad=60, gap=60)

    for i, o in enumerate((option_1, option_2, option_3)):
        c = F(row, o.NAME, col=True, w=390, gap=12)
        box = F(c, 'preview', w=390, h=844, r=24, clip=True)
        o.stage(box, 390, 844)
        F(c, 'space', w=1, h=4)
        T(c, f'{i + 1}. {o.NAME}', 26, 's', '#1B1B1B', font='Inter')
        T(c, o.IDEA, 15, 'r', '#333333', font='Inter', fw=True)
        T(c, o.TRADE, 15, 'r', '#333333', font='Inter', fw=True)
        T(c, 'Referência: ' + o.REF, 13, 'r', '#666666', font='Inter', fw=True)
