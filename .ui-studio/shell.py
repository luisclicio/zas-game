"""The product's frame around every screen: navigation, top bar, page header. Written per project, after the
real app's layout (or the redesign's). Screen() returns the content area; add the nav items to links.py as kind 'nav'."""

from core import *
from kit import *

NAV = [('Home', 'home'), ('Settings', 'settings')]  # (label, icon)


def Screen(title, slug, active, w=1440, h=900):
    root = Board(title, slug, w, h)
    lay = F(root, 'layout', row=True, w=w, h=h)

    side = F(
        lay,
        'Sidebar',
        col=True,
        w=240,
        fh=True,
        pad=12,
        gap=2,
        fill=C['surface'],
        stroke=C['border'],
        sides=[0, 1, 0, 0],
    )

    for label, icon in NAV:
        on = label == active

        it = F(
            side,
            'Nav ' + label,
            row=True,
            fw=True,
            h=34,
            pad=[0, 10, 0, 10],
            gap=10,
            r=8,
            cross='center',
            fill=C['sunken'] if on else None,
        )

        I(it, icon, 18, C['ink'] if on else C['dim'])
        T(it, label, 14, 'm' if on else 'r', C['ink'] if on else C['text'])
        reg(it, 'nav', label)

    return F(lay, 'Content', col=True, fw=True, fh=True, clip=True)


def Header(parent, title, sub=None, actions=None):
    h = F(parent, 'Header', row=True, fw=True, pad=[24, 32, 0, 32], gap=12, cross='center')
    tt = F(h, 'title', col=True, fw=True, gap=4)
    T(tt, title, 24, 's', C['ink'])

    if sub:
        T(tt, sub, 14, 'r', C['dim'])

    if actions:
        actions(h)

    return h


def Body(parent, gap=16):
    return F(parent, 'Body', col=True, fw=True, fh=True, pad=[20, 32, 32, 32], gap=gap, clip=True)
