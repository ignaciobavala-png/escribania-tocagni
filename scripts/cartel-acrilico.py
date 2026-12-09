"""Genera los archivos de imprenta del cartel de acrilico 80x40 cm.

Replica el hero del sitio (navy con arcos, regla dorada, ESCRIBANÍA / TOCAGNI
en Cinzel) como vector puro, con la tipografia convertida a curvas.

Uso (desde la raiz del repo, despues de un build para que exista la fuente):
  uv run --with fonttools --with brotli --with uharfbuzz \
    python scripts/cartel-acrilico.py imprenta/cartel-acrilico-80x40
"""

import io
import sys
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

FONT = Path(".astro/fonts/font-cinzel-400-normal-latin-03fdb7affdd01478.woff2")

W, H = 800.0, 400.0  # corte final, mm
BLEED = 3.0          # sangrado por lado, mm

NAVY = "#1a2940"
NAVY_LIGHT = "#22385a"
NAVY_DARK = "#0f1828"
GOLD = "#b8944c"
WHITE = "#ffffff"


def mix(fg: str, bg: str, a: float) -> str:
    """Aplana una opacidad: en imprenta no se mandan transparencias."""
    f = [int(fg[i:i + 2], 16) for i in (1, 3, 5)]
    b = [int(bg[i:i + 2], 16) for i in (1, 3, 5)]
    return "#" + "".join(f"{round(fc * a + bc * (1 - a)):02x}" for fc, bc in zip(f, b))


# Escribanía en el sitio va a white/40; en un cartel visto de lejos se sube a 70.
SMALL_TEXT = mix(WHITE, NAVY, 0.70)
LINE_WHITE = mix(WHITE, NAVY, 0.14)
LINE_GOLD = mix(GOLD, NAVY, 0.75)


def load_font() -> tuple[TTFont, bytes]:
    font = TTFont(FONT)
    font = instantiateVariableFont(font, {"wght": 400})
    font.flavor = None
    buf = io.BytesIO()
    font.save(buf)
    data = buf.getvalue()
    return TTFont(io.BytesIO(data)), data


def text_path(font: TTFont, data: bytes, text: str, size: float, tracking_em: float,
              cx: float, baseline: float) -> tuple[str, float]:
    """Devuelve el path SVG del texto centrado en cx, y su ancho optico."""
    upem = font["head"].unitsPerEm
    hbfont = hb.Font(hb.Face(data))
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(hbfont, buf, {"kern": True, "liga": False})
    scale = size / upem
    track = tracking_em * upem
    glyphs = font.getGlyphSet()
    order = font.getGlyphOrder()

    pos = buf.glyph_positions
    infos = buf.glyph_infos
    # El tracking de CSS se suma despues de cada letra, incluida la ultima;
    # para centrar se mide sin ese ultimo hueco (centrado optico).
    total = sum(p.x_advance + track for p in pos) - track
    x0 = cx - total * scale / 2

    pen = SVGPathPen(glyphs, ntos=lambda v: f"{v:.3f}".rstrip("0").rstrip("."))
    x = 0.0
    for info, p in zip(infos, pos):
        name = order[info.codepoint]
        t = TransformPen(pen, (scale, 0, 0, -scale, x0 + (x + p.x_offset) * scale,
                               baseline - p.y_offset * scale))
        glyphs[name].draw(t)
        x += p.x_advance + track
    return pen.getCommands(), total * scale


def arcs() -> list[tuple[str, str, float]]:
    """Los arcos del hero (viewBox 2000x773) llevados a 800x400 + sangrado.

    Cada grupo se escala desde su propio borde (izquierdo o derecho) y se
    comprime en horizontal: en el cartel el nombre ocupa mucho mas ancho que en
    el hero y, con la escala proporcional, el arco dorado cruzaba la "I".
    """
    src = [
        ("w", "M -20,210 C 150,260 300,280 420,260 C 560,235 650,190 700,120"),
        ("w", "M -20,500 C 110,360 230,260 330,230 C 440,190 560,110 640,-20"),
        ("g", "M -20,580 C 120,420 250,300 330,230 C 430,145 540,60 660,-20"),
        ("w", "M 2020,470 C 1850,420 1700,400 1580,420 C 1440,445 1350,490 1300,560"),
        ("w", "M 2020,280 C 1890,420 1770,520 1670,550 C 1560,590 1440,670 1360,793"),
        ("g", "M 2020,200 C 1880,360 1750,480 1670,550 C 1570,635 1460,720 1340,793"),
    ]
    sx, sy = 0.3, H / 773
    out = []
    for kind, d in src:
        toks = d.replace(",", " ").split()
        res, i = [], 0
        while i < len(toks):
            if toks[i] in "MC":
                res.append(toks[i])
                i += 1
                continue
            x, y = float(toks[i]), float(toks[i + 1])
            # grupo derecho: medido desde el borde derecho del hero
            xx = x * sx if d.startswith("M -") else W - (2000 - x) * sx
            res.append(f"{xx:.2f},{y * sy:.2f}")
            i += 2
        color = LINE_GOLD if kind == "g" else LINE_WHITE
        width = 1.2 if kind == "g" else 0.6
        out.append((" ".join(res), color, width))
    return out


def build_svg(text_only: bool = False) -> str:
    font, data = load_font()
    cap = font["OS/2"].sCapHeight / font["head"].unitsPerEm

    big = 95.0             # cuerpo de TOCAGNI, mm (altura de mayuscula ~66 mm)
    small = big * 0.24     # ESCRIBANÍA
    rule_w = big * 0.8     # w-16 contra 5rem en el hero
    rule_h = 1.4
    gap_rule = big * 0.42
    gap_small = big * 0.30

    # Alto del bloque: regla + aire + mayuscula chica + aire + mayuscula grande.
    block = rule_h + gap_rule + small * cap + gap_small + big * cap
    top = (H - block) / 2 - 6  # un poco arriba del centro geometrico (centro optico)
    cx = W / 2

    rule_y = top
    small_base = rule_y + rule_h + gap_rule + small * cap
    big_base = small_base + gap_small + big * cap

    p_small, w_small = text_path(font, data, "ESCRIBANÍA", small, 0.30, cx, small_base)
    p_big, w_big = text_path(font, data, "TOCAGNI", big, 0.08, cx, big_base)

    vb = f"{-BLEED} {-BLEED} {W + 2 * BLEED} {H + 2 * BLEED}"
    parts = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{W + 2 * BLEED}mm" '
        f'height="{H + 2 * BLEED}mm" viewBox="{vb}">',
        f"<title>Escribanía Tocagni · cartel {W / 10:.0f}x{H / 10:.0f} cm "
        f"(+{BLEED:.0f} mm de sangrado)</title>",
    ]
    if not text_only:
        parts += [
            "<defs>",
            f'<radialGradient id="bg" cx="{W / 2}" cy="{H * 0.45}" r="{W * 0.62}" '
            'gradientUnits="userSpaceOnUse" gradientTransform="translate(0 0)">',
            f'<stop offset="0" stop-color="{NAVY_LIGHT}"/>',
            f'<stop offset="0.55" stop-color="{NAVY}"/>',
            f'<stop offset="1" stop-color="{NAVY_DARK}"/>',
            "</radialGradient>",
            "</defs>",
            f'<rect x="{-BLEED}" y="{-BLEED}" width="{W + 2 * BLEED}" '
            f'height="{H + 2 * BLEED}" fill="url(#bg)"/>',
            '<g fill="none" stroke-linecap="round">',
        ]
        for d, color, width in arcs():
            parts.append(f'<path d="{d}" stroke="{color}" stroke-width="{width}"/>')
        parts.append("</g>")

    small_fill = NAVY if text_only else SMALL_TEXT
    big_fill = NAVY if text_only else WHITE
    rule_fill = NAVY if text_only else GOLD
    parts += [
        f'<rect x="{cx - rule_w / 2:.3f}" y="{rule_y:.3f}" width="{rule_w:.3f}" '
        f'height="{rule_h}" fill="{rule_fill}"/>',
        f'<path d="{p_small}" fill="{small_fill}"/>',
        f'<path d="{p_big}" fill="{big_fill}"/>',
        "</svg>",
    ]
    print(f"  TOCAGNI: {w_big:.1f} mm de ancho, {big * cap:.1f} mm de alto de mayuscula")
    print(f"  ESCRIBANÍA: {w_small:.1f} mm de ancho, {small * cap:.1f} mm de alto")
    print(f"  bloque: y {top:.1f} -> {big_base:.1f} mm")
    return "\n".join(parts)


if __name__ == "__main__":
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    print("color:")
    (out / "cartel-80x40-color.svg").write_text(build_svg())
    print("una tinta:")
    (out / "cartel-80x40-una-tinta.svg").write_text(build_svg(text_only=True))
