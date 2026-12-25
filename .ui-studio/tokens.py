"""The project's design tokens. Copy the real values from the product's theme (CSS variables, theme.ts,
tailwind.config) when it has one; the engine reads only the names below."""

FONT = 'Fredoka'

_light = dict(
    page='#F3EBDD',
    surface='#FFFDF7',
    sunken='#E9DECB',
    border='#DFD2BC',
    borderStrong='#B9A88E',
    ink='#3B2F2A',
    text='#3B2F2A',
    dim='#786857',
    faint='#9C8B76',
    brand='#C23F35',
    brandHover='#A8342B',
    brandSoft='#F8E0D8',
    brandText='#A8342B',
    onBrand='#FFFDF7',
    print='#D9C8AC',
    slit='#A98F6B',
    gray='#5A4A42',
    graySoft='#E9DECB',
    red='#C23F35',
    redSoft='#F8E0D8',
    amber='#A85F06',
    amberSoft='#FBEBCB',
    green='#3F7D4E',
    greenSoft='#E3EDD6',
    blue='#3F6C7D',
    blueSoft='#DDE9EA',
    violet='#7B4A94',
    violetSoft='#EDE1F0',
)

_dark = dict(
    page='#111214',
    surface='#1A1C1F',
    sunken='#232529',
    border='#2C2F34',
    borderStrong='#3B3F45',
    ink='#EDEDEB',
    text='#D5D6D8',
    dim='#9DA1A8',
    faint='#6F747B',
    brand='#5B8AD6',
    brandHover='#6E99DE',
    brandSoft='#18243A',
    brandText='#9DB9E8',
    onBrand='#0B1220',
    gray='#B4B8BE',
    graySoft='#26282C',
    red='#EC7D60',
    redSoft='#3A1D15',
    amber='#E3A457',
    amberSoft='#33260F',
    green='#62C28A',
    greenSoft='#15301F',
    blue='#86A8E3',
    blueSoft='#18243A',
    violet='#AE97DE',
    violetSoft='#272040',
)

COLORS = {'light': _light, 'dark': _dark}
# Tones for badges, alerts and avatars: each needs <tone> and <tone>Soft (and optionally <tone>Text).
TONES = ('gray', 'brand', 'red', 'amber', 'green', 'blue', 'violet')
CANVAS = '#E9E8E4'  # the design tool's page background, around the frames
SCRIM = '#18191B59'
# Colours written by hand in screens (upper case) and their dark twins.
REMAP = {'#E9E8E4': '#0A0B0C', '#18191B59': '#000000A6'}

SHADOWS = {
    'sm': [dict(color='#1A1A1A0F', x=0, y=1, blur=2)],
    'md': [
        dict(color='#1A1A1A14', x=0, y=8, blur=24, spread=-4),
        dict(color='#1A1A1A0D', x=0, y=1, blur=3),
    ],
}

# Words the kit writes by itself, in the product's language.
LABELS = {'cancel': 'Cancelar', 'save': 'Salvar', 'close': 'Fechar'}
