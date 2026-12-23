"""Cartografia Ociosa: pranchas de São Paulo e Rio de Janeiro. Mesma linguagem de santo-andre/arte.py.
Uso: python3 arte-cidades.py sao-paulo saida.png
Bairros, rios e costa são posições aproximadas, para ilustrar."""
import math
import random
import sys
from PIL import Image, ImageDraw, ImageFont

CITY = sys.argv[1]
OUT = sys.argv[2]

# places: rótulo, lat, lng, peso, deslocamento do rótulo em px (x, y); com y de 120 ou mais, o rótulo fica centrado
# lines: rios ou costa, em (lat, lng). sea: a última linha é a costa e abaixo dela não há malha.
CITIES = {
    "sao-paulo": {
        "title": "SÃO PAULO, SP", "center": "23.55°S  46.63°W", "sea": False,
        "lat": (-23.503, -23.642), "lng": (-46.745, -46.525),
        "places": [
            ("PERDIZES", -23.5360, -46.6740, 0.85, (-60, -34)),
            ("PINHEIROS", -23.5665, -46.6910, 0.95, (-60, -58)),
            ("MOEMA", -23.6040, -46.6630, 0.85, (64, -30)),
            ("BROOKLIN", -23.6240, -46.6830, 0.80, (-64, -30)),
            ("TATUAPÉ", -23.5400, -46.5760, 0.90, (-60, -58)),
            ("V. GOMES CARDIM", -23.5480, -46.5630, 0.80, (55, 120)),
            ("MOOCA", -23.5670, -46.5930, 0.80, (-64, 58)),
        ],
        "lines": [
            [(-23.522, -46.745), (-23.513, -46.705), (-23.516, -46.665), (-23.519, -46.630), (-23.526, -46.600), (-23.527, -46.570), (-23.514, -46.545), (-23.508, -46.525)],
            [(-23.522, -46.745), (-23.545, -46.722), (-23.567, -46.704), (-23.590, -46.694), (-23.610, -46.699), (-23.628, -46.709), (-23.642, -46.714)],
        ],
    },
    "rio-de-janeiro": {
        "title": "RIO DE JANEIRO, RJ", "center": "22.96°S  43.33°W", "sea": True,
        "lat": (-22.868, -23.077), "lng": (-43.500, -43.170),
        "places": [
            ("BARRA DA TIJUCA", -23.0000, -43.3500, 1.00, (0, -130)),
            ("RECREIO", -23.0170, -43.4630, 0.85, (30, -80)),
            ("IPANEMA", -22.9820, -43.2050, 0.85, (-50, 90)),
            ("TIJUCA", -22.9250, -43.2350, 0.85, (-60, -58)),
        ],
        "lines": [
            [(-23.035, -43.500), (-23.028, -43.460), (-23.013, -43.400), (-23.012, -43.340), (-23.017, -43.300), (-23.000, -43.260), (-22.988, -43.228), (-22.989, -43.200), (-22.975, -43.185), (-22.962, -43.170)],
        ],
    },
}
C = CITIES[CITY]
FONTS = "/Users/felipefernandes/.claude/skills/canvas-design/canvas-fonts/"
S = 2  # supersample
W, H = 1200 * S, 1000 * S
M = 48 * S  # margem

BG = (255, 255, 255)
GRID = (228, 231, 236)      # ink-200
IDLE = (214, 218, 225)
INK = (95, 105, 120)        # ink-600
INK_DARK = (28, 29, 31)     # ink-900
CONTOUR = (232, 234, 238)
BRAND = (56, 24, 217)       # brand-600
BRAND_SOFT = (138, 110, 244)  # brand-400
MINT = (17, 208, 150)       # mint-500
RIVER = (180, 186, 196)

mono = lambda size: ImageFont.truetype(FONTS + "DMMono-Regular.ttf", size * S)
sans = lambda size: ImageFont.truetype(FONTS + "InstrumentSans-Regular.ttf", size * S)
sans_b = lambda size: ImageFont.truetype(FONTS + "InstrumentSans-Bold.ttf", size * S)

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)
rng = random.Random(4)  # determinístico

# Área útil do mapa
X0, Y0, X1, Y1 = M, M + 52 * S, W - M, H - M - 92 * S
LAT0, LAT1 = C["lat"]
LNG0, LNG1 = C["lng"]


def proj(lat, lng):
    x = X0 + (lng - LNG0) / (LNG1 - LNG0) * (X1 - X0)
    y = Y0 + (lat - LAT0) / (LAT1 - LAT0) * (Y1 - Y0)
    return x, y


PLACES = C["places"]
centers = [(proj(lat, lng), w) for _, lat, lng, w, _ in PLACES]

# ── Linhas de nível: sobem da base, como a serra ao sul ──────────────
cx, cy = (X0 + X1) * 0.58, Y1 + 900 * S
for k in range(14):
    r0 = 520 * S + k * 74 * S
    pts = []
    for a in range(0, 3601):
        t = math.radians(a / 10)
        wob = 26 * S * math.sin(3 * t + k * 0.7) + 14 * S * math.sin(7 * t + k * 1.3) + 6 * S * math.sin(13 * t + k)
        r = r0 + wob
        x, y = cx + r * math.cos(t) * 1.55, cy + r * math.sin(t)
        if X0 <= x <= X1 and Y0 <= y <= Y1:
            pts.append((x, y))
        elif pts:
            if len(pts) > 1:
                d.line(pts, fill=CONTOUR, width=2 * S)
            pts = []
    if len(pts) > 1:
        d.line(pts, fill=CONTOUR, width=2 * S)

def smooth(points, steps=40):
    """Catmull-Rom: passa pelos pontos com curva contínua."""
    p = [points[0]] + points + [points[-1]]
    out = []
    for i in range(1, len(p) - 2):
        for n in range(steps):
            t = n / steps
            out.append(tuple(
                0.5 * (2 * p[i][k] + (p[i + 1][k] - p[i - 1][k]) * t
                       + (2 * p[i - 1][k] - 5 * p[i][k] + 4 * p[i + 1][k] - p[i + 2][k]) * t * t
                       + (3 * p[i][k] - p[i - 1][k] - 3 * p[i + 1][k] + p[i + 2][k]) * t ** 3)
                for k in (0, 1)))
    return out + [points[-1]]


LINES = [smooth([proj(*pt) for pt in line]) for line in C["lines"]]


def coast_y(x):
    return min(LINES[-1], key=lambda pt: abs(pt[0] - x))[1]


# ── Malha de horas ───────────────────────────────────────────────────
STEP = 36 * S
CELL = 16 * S
cols = int((X1 - X0) // STEP)
rows = int((Y1 - Y0) // STEP)
ox = X0 + ((X1 - X0) - (cols - 1) * STEP - CELL) / 2
oy = Y0 + ((Y1 - Y0) - (rows - 1) * STEP - CELL) / 2
SIGMA = 78 * S

for j in range(rows):
    for i in range(cols):
        x, y = ox + i * STEP, oy + j * STEP
        mx, my = x + CELL / 2, y + CELL / 2
        p = 0.0
        for (px, py), w in centers:
            dist2 = (mx - px) ** 2 + (my - py) ** 2
            p = max(p, w * math.exp(-dist2 / (2 * SIGMA ** 2)))
        roll = rng.random()
        if any((mx - lx) ** 2 + (my - ly) ** 2 < (STEP * 0.62) ** 2 for line in LINES for lx, ly in line):
            continue
        if C["sea"] and my > coast_y(mx):
            continue
        box = [x, y, x + CELL, y + CELL]
        if roll < p ** 0.8:
            color = MINT if rng.random() < 0.07 else (BRAND if roll < p ** 0.8 * 0.7 else BRAND_SOFT)
            d.rectangle(box, fill=color)
        else:
            d.rectangle(box, fill=BG, outline=IDLE, width=2 * S)

# ── Rio: uma linha que organiza a cidade ─────────────────────────────
for line in LINES:
    d.line(line, fill=RIVER, width=3 * S, joint="curve")

# ── Marcadores dos bairros ───────────────────────────────────────────
label_font = mono(24)
for (name, lat, lng, _, (sx, sy)), ((px, py), _) in zip(PLACES, centers):
    r = 12 * S
    d.ellipse([px - r, py - r, px + r, py + r], fill=BG, outline=INK_DARK, width=2 * S)
    d.ellipse([px - 3 * S, py - 4 * S, px + 4 * S, py + 4 * S], fill=INK_DARK)
    ex, ey = px + sx * S, py + sy * S
    n = math.hypot(sx, sy)
    mid = abs(sy) >= 120
    d.line([(px + sx / n * r, py + sy / n * r), (ex, ey)], fill=INK_DARK, width=S * 2)
    tw = d.textlength(name, font=label_font)
    coord = f"{abs(lat):.3f}°S  {abs(lng):.3f}°W"
    cf = mono(17)
    cw = d.textlength(coord, font=cf)
    pad = 14 * S
    bw = max(tw, cw) + 2 * pad
    bh = 74 * S
    bx = ex - bw / 2 if mid else ex if sx > 0 else ex - bw
    by = ey - bh / 2
    d.rectangle([bx, by, bx + bw, by + bh], fill=BG, outline=INK_DARK, width=S * 2)
    d.text((bx + pad, by + 12 * S), name, font=label_font, fill=INK_DARK)
    d.text((bx + pad, by + 44 * S), coord, font=cf, fill=INK)

# ── Moldura, réguas e textos ─────────────────────────────────────────
d.rectangle([X0, Y0, X1, Y1], outline=GRID, width=2 * S)
tick = mono(15)
for k in range(0, 5):
    x = X0 + k * (X1 - X0) / 4
    d.line([(x, Y1), (x, Y1 + 8 * S)], fill=INK, width=S * 2)
    lng = LNG0 + k * (LNG1 - LNG0) / 4
    label = f"{abs(lng):.3f}"
    lw = d.textlength(label, font=tick)
    lx_ = min(max(x - lw / 2, X0), X1 - lw)
    d.text((lx_, Y1 + 14 * S), label, font=tick, fill=INK)

# Cabeçalho
d.text((X0, M), "FIG. 1", font=mono(19), fill=INK)
d.text((X0 + 96 * S, M), "HORAS DE ATENDIMENTO · " + C["title"], font=mono(19), fill=INK_DARK)
right = C["center"]
d.text((X1 - d.textlength(right, font=mono(19)), M), right, font=mono(19), fill=INK)

# Legenda no rodapé
fy = Y1 + 62 * S
lx = X0
items = [("outline", IDLE, "hora livre"), ("fill", BRAND, "hora em uso"), ("fill", MINT, "recém-ocupada")]
lf = mono(19)
for kind, color, text in items:
    box = [lx, fy, lx + CELL, fy + CELL]
    if kind == "fill":
        d.rectangle(box, fill=color)
    else:
        d.rectangle(box, outline=color, width=S * 2)
    d.text((lx + CELL + 10 * S, fy - 4 * S), text, font=lf, fill=INK)
    lx += CELL + 10 * S + d.textlength(text, font=lf) + 40 * S


img = img.resize((W // S, H // S), Image.LANCZOS)
img.save(OUT)
print("ok", OUT)
