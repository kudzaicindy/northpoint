"""Generate detailed architectural floor-plan SVGs for each North Point project."""
from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "assets" / "img"

INK = "#650f28"
PAPER = "#f4f1ee"
MUTE = "#8a6a72"
FAINT = "#c4a8ae"
FILL = "rgba(101,15,40,0.05)"
FILL2 = "rgba(101,15,40,0.11)"


def head(title: str) -> str:
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 700" role="img" aria-label="{title} floor plan">
  <defs>
    <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="8" stroke="{FAINT}" stroke-width="1"/>
    </pattern>
    <pattern id="deck" width="10" height="10" patternUnits="userSpaceOnUse">
      <path d="M0 10h10" stroke="{FAINT}" stroke-width="0.7"/>
    </pattern>
  </defs>
  <rect width="1000" height="700" fill="{PAPER}"/>
  <rect x="28" y="28" width="944" height="644" fill="none" stroke="{INK}" stroke-width="1.2"/>
  <rect x="34" y="34" width="932" height="632" fill="none" stroke="{INK}" stroke-width="0.5"/>
"""


def foot(title: str, scale: str, sheet: str) -> str:
    return f"""
  <g fill="none" stroke="{INK}" stroke-width="1">
    <rect x="34" y="612" width="932" height="54"/>
    <path d="M220 612v54M520 612v54M760 612v54M880 612v54"/>
  </g>
  <g fill="{INK}" font-family="Montserrat, Arial, sans-serif">
    <text x="42" y="632" font-size="9" letter-spacing="2" fill="{MUTE}">PROJECT</text>
    <text x="42" y="652" font-size="13" letter-spacing="1.5" font-weight="600">{title}</text>
    <text x="232" y="632" font-size="9" letter-spacing="2" fill="{MUTE}">DRAWING</text>
    <text x="232" y="652" font-size="12" letter-spacing="1.2">{sheet}</text>
    <text x="532" y="632" font-size="9" letter-spacing="2" fill="{MUTE}">SCALE</text>
    <text x="532" y="652" font-size="12" letter-spacing="1">{scale}</text>
    <text x="772" y="632" font-size="9" letter-spacing="2" fill="{MUTE}">DATE</text>
    <text x="772" y="652" font-size="12">2024</text>
    <text x="900" y="640" font-size="11" letter-spacing="2">N</text>
  </g>
  <g fill="none" stroke="{INK}" stroke-width="1.3">
    <path d="M922 650l0 -22M912 638l10 -10 10 10"/>
  </g>
  <g fill="none" stroke="{INK}" stroke-width="1">
    <path d="M60 90h120"/>
    <path d="M60 86v8M120 86v8M180 86v8"/>
    <rect x="60" y="88" width="30" height="4" fill="{INK}" stroke="none"/>
    <rect x="120" y="88" width="30" height="4" fill="{INK}" stroke="none"/>
  </g>
  <g fill="{MUTE}" font-family="Montserrat, Arial, sans-serif" font-size="9" letter-spacing="1">
    <text x="60" y="82">0</text>
    <text x="112" y="82">5</text>
    <text x="172" y="82">10m</text>
  </g>
</svg>
"""


def door(x: float, y: float, w: float, side: str = "h") -> str:
    if side == "h":
        leaf, arc = f"M{x} {y}h{w}", f"M{x} {y}a{w} {w} 0 0 1 {w} {w}"
    elif side == "hl":
        leaf, arc = f"M{x} {y}h{w}", f"M{x + w} {y}a{w} {w} 0 0 0 {-w} {w}"
    elif side == "v":
        leaf, arc = f"M{x} {y}v{w}", f"M{x} {y}a{w} {w} 0 0 0 {w} {w}"
    elif side == "vl":
        leaf, arc = f"M{x} {y}v{w}", f"M{x} {y + w}a{w} {w} 0 0 1 {w} {-w}"
    else:  # vr
        leaf, arc = f"M{x} {y}v{w}", f"M{x} {y}a{w} {w} 0 0 1 {-w} {w}"
    return f'''
  <g fill="none" stroke="{INK}" stroke-width="1.2">
    <path d="{leaf}"/>
    <path d="{arc}" stroke-width="0.9" stroke-dasharray="2 2"/>
  </g>'''


def win_h(x: float, y: float, w: float) -> str:
    return f'''
  <g fill="none" stroke="{INK}">
    <path d="M{x} {y}h{w}" stroke-width="3.2"/>
    <path d="M{x} {y - 3}h{w}M{x} {y + 3}h{w}" stroke-width="0.7"/>
  </g>'''


def win_v(x: float, y: float, h: float) -> str:
    return f'''
  <g fill="none" stroke="{INK}">
    <path d="M{x} {y}v{h}" stroke-width="3.2"/>
    <path d="M{x - 3} {y}v{h}M{x + 3} {y}v{h}" stroke-width="0.7"/>
  </g>'''


def label(x: float, y: float, text: str, size: int = 11) -> str:
    return (
        f'<text x="{x}" y="{y}" text-anchor="middle" font-size="{size}" '
        f'letter-spacing="1.6" fill="{INK}" font-family="Montserrat, Arial, sans-serif">{text}</text>'
    )


def dim_h(x: float, y: float, w: float, text: str) -> str:
    return f'''
  <g fill="none" stroke="{INK}" stroke-width="0.7">
    <path d="M{x} {y - 6}v12M{x + w} {y - 6}v12M{x} {y}h{w}"/>
  </g>
  <text x="{x + w / 2}" y="{y - 8}" text-anchor="middle" font-size="9" fill="{MUTE}" font-family="Montserrat, Arial, sans-serif">{text}</text>'''


def sofa(x: float, y: float, w: float = 90, d: float = 40) -> str:
    return f'<rect x="{x}" y="{y}" width="{w}" height="{d}" fill="none" stroke="{INK}" stroke-width="1"/>'


def bed(x: float, y: float, w: float = 70, d: float = 90) -> str:
    return f'''
  <g fill="none" stroke="{INK}" stroke-width="1">
    <rect x="{x}" y="{y}" width="{w}" height="{d}"/>
    <rect x="{x + 6}" y="{y + 6}" width="{w - 12}" height="18"/>
  </g>'''


def table(x: float, y: float, w: float = 70, d: float = 40) -> str:
    return f'<rect x="{x}" y="{y}" width="{w}" height="{d}" fill="none" stroke="{INK}" stroke-width="1"/>'


def wc(x: float, y: float) -> str:
    return f'''
  <g fill="none" stroke="{INK}" stroke-width="1">
    <rect x="{x}" y="{y}" width="28" height="18"/>
    <circle cx="{x + 14}" cy="{y + 36}" r="10"/>
    <rect x="{x + 36}" y="{y}" width="22" height="40"/>
  </g>'''


def stair(x: float, y: float, w: float, h: float, steps: int = 8, vertical: bool = True) -> str:
    parts = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{FILL}" stroke="{INK}" stroke-width="1.2"/>']
    if vertical:
        step = h / steps
        for i in range(1, steps):
            parts.append(f'<path d="M{x} {y + i * step}h{w}" fill="none" stroke="{INK}" stroke-width="0.8"/>')
        parts.append(
            f'<path d="M{x + w / 2 - 5} {y + 14}l5 -8 5 8" fill="none" stroke="{INK}" stroke-width="1.1"/>'
        )
    else:
        step = w / steps
        for i in range(1, steps):
            parts.append(f'<path d="M{x + i * step} {y}v{h}" fill="none" stroke="{INK}" stroke-width="0.8"/>')
    return "\n".join(parts)


def arlington() -> str:
    body = f"""
  <rect x="70" y="110" width="860" height="480" fill="url(#deck)" stroke="none"/>
  <rect x="70" y="200" width="160" height="220" fill="{PAPER}" stroke="{INK}" stroke-width="2.4"/>
  <rect x="78" y="208" width="144" height="204" fill="none" stroke="{INK}" stroke-width="1"/>
  {win_h(100, 200, 50)}
  <path d="M95 420h110" stroke="{INK}" stroke-width="3" fill="none"/>
  {label(150, 310, "GARAGE", 10)}
  <rect x="230" y="160" width="280" height="300" fill="{PAPER}" stroke="{INK}" stroke-width="2.4"/>
  <rect x="238" y="168" width="264" height="284" fill="none" stroke="{INK}" stroke-width="1"/>
  <path d="M230 300h280" fill="none" stroke="{INK}" stroke-width="1.4"/>
  <path d="M370 160v140" fill="none" stroke="{INK}" stroke-width="1.2"/>
  {win_h(270, 160, 80)}{win_h(400, 160, 70)}
  {win_v(230, 200, 60)}{win_v(510, 340, 70)}
  {sofa(250, 200, 100, 38)}
  {table(280, 250, 50, 30)}
  {label(300, 280, "LIVING", 11)}
  {label(440, 230, "DINING", 10)}
  {table(400, 200, 80, 45)}
  <rect x="250" y="308" width="100" height="40" fill="none" stroke="{INK}" stroke-width="1"/>
  <rect x="250" y="360" width="40" height="70" fill="none" stroke="{INK}" stroke-width="1"/>
  {label(320, 400, "KITCHEN", 10)}
  {door(370, 300, 36, "h")}
  <rect x="510" y="250" width="100" height="120" fill="{PAPER}" stroke="{INK}" stroke-width="2.4"/>
  <rect x="518" y="258" width="84" height="104" fill="{FILL}" stroke="{INK}" stroke-width="1"/>
  {label(560, 315, "GALLERY", 9)}
  {door(510, 290, 32, "v")}
  {door(610, 290, 32, "vr")}
  <rect x="610" y="160" width="320" height="300" fill="{PAPER}" stroke="{INK}" stroke-width="2.4"/>
  <rect x="618" y="168" width="304" height="284" fill="none" stroke="{INK}" stroke-width="1"/>
  <path d="M610 300h320M770 160v300" fill="none" stroke="{INK}" stroke-width="1.3"/>
  {win_h(650, 160, 70)}{win_h(820, 160, 70)}
  {win_v(930, 200, 60)}{win_v(930, 360, 50)}
  {bed(640, 185)}
  {label(700, 270, "BED 01", 10)}
  {bed(800, 185)}
  {label(860, 270, "BED 02", 10)}
  <rect x="630" y="320" width="120" height="120" fill="{FILL}" stroke="{INK}" stroke-width="1.2"/>
  {wc(650, 340)}
  {label(690, 420, "WC", 9)}
  <rect x="790" y="320" width="120" height="120" fill="{FILL}" stroke="{INK}" stroke-width="1.2"/>
  {wc(810, 340)}
  {label(850, 420, "EN-SUITE", 9)}
  {door(670, 300, 30, "h")}
  {door(830, 300, 30, "h")}
  {stair(460, 390, 50, 90, 7)}
  {label(485, 500, "UP", 9)}
  <rect x="230" y="470" width="280" height="100" fill="url(#deck)" stroke="{INK}" stroke-width="1.2"/>
  {label(370, 530, "COVERED PATIO", 10)}
  {dim_h(230, 140, 280, "9800")}
  {dim_h(610, 140, 320, "11200")}
"""
    return head("Arlington Private Residence") + body + foot(
        "ARLINGTON RESIDENCE", "1 : 100", "GROUND FLOOR PLAN"
    )


def borrowdale() -> str:
    body = f"""
  <rect x="60" y="120" width="880" height="460" fill="url(#hatch)" stroke="none"/>
  <rect x="180" y="150" width="520" height="340" fill="{PAPER}" stroke="{INK}" stroke-width="2.6"/>
  <rect x="190" y="160" width="500" height="320" fill="none" stroke="{INK}" stroke-width="1"/>
  <rect x="360" y="150" width="160" height="90" fill="{FILL2}" stroke="{INK}" stroke-width="1.4"/>
  {label(440, 205, "FOYER", 11)}
  {door(420, 240, 40, "h")}
  <path d="M180 300h520M340 240v260M520 240v260" fill="none" stroke="{INK}" stroke-width="1.3"/>
  {sofa(200, 260, 110, 42)}
  {table(230, 320, 55, 35)}
  {label(260, 380, "LOUNGE", 11)}
  {sofa(360, 310, 120, 40)}
  {label(440, 370, "FAMILY", 10)}
  {table(560, 270, 90, 50)}
  {label(605, 345, "DINING", 10)}
  <rect x="540" y="400" width="140" height="70" fill="none" stroke="{INK}" stroke-width="1"/>
  <rect x="540" y="400" width="30" height="70" fill="none" stroke="{INK}" stroke-width="1"/>
  {label(620, 445, "KITCHEN", 10)}
  <rect x="60" y="200" width="120" height="200" fill="{PAPER}" stroke="{INK}" stroke-width="2.2"/>
  {bed(75, 220, 60, 85)}
  {label(120, 340, "BED 03", 10)}
  {door(180, 260, 32, "vl")}
  <rect x="700" y="180" width="200" height="260" fill="{PAPER}" stroke="{INK}" stroke-width="2.2"/>
  <path d="M700 320h200" fill="none" stroke="{INK}" stroke-width="1.2"/>
  {bed(740, 200, 80, 100)}
  {label(800, 290, "MASTER", 11)}
  <rect x="720" y="340" width="80" height="80" fill="{FILL}" stroke="{INK}" stroke-width="1"/>
  {wc(735, 350)}
  {label(760, 430, "EN-SUITE", 9)}
  <rect x="820" y="340" width="60" height="80" fill="none" stroke="{INK}" stroke-width="1"/>
  {label(850, 390, "DRESS", 9)}
  {door(700, 250, 36, "v")}
  <rect x="80" y="440" width="200" height="120" fill="{PAPER}" stroke="{INK}" stroke-width="2.2"/>
  <path d="M100 560h70M190 560h70" stroke="{INK}" stroke-width="3" fill="none"/>
  {label(180, 510, "TRIPLE GARAGE", 10)}
  <rect x="720" y="460" width="200" height="100" fill="{FILL}" stroke="{INK}" stroke-width="1.3"/>
  <rect x="740" y="480" width="120" height="55" fill="#d5e8f2" stroke="{INK}" stroke-width="1"/>
  {label(800, 515, "POOL", 10)}
  <rect x="340" y="490" width="200" height="70" fill="url(#deck)" stroke="{INK}" stroke-width="1.2"/>
  {label(440, 535, "TERRACE", 10)}
  {stair(300, 400, 40, 80, 6)}
  {win_h(220, 150, 80)}{win_h(560, 150, 80)}
  {win_v(180, 340, 70)}{win_v(700, 200, 70)}
  {dim_h(180, 130, 520, "18500")}
"""
    return head("Borrowdale Private Residence") + body + foot(
        "BORROWDALE RESIDENCE", "1 : 150", "GROUND FLOOR PLAN"
    )


def turf() -> str:
    body = f"""
  <rect x="70" y="320" width="860" height="250" fill="{PAPER}" stroke="{INK}" stroke-width="2.6"/>
  <rect x="80" y="330" width="840" height="230" fill="none" stroke="{INK}" stroke-width="1"/>
  {"".join(f'<rect x="{x}" y="540" width="16" height="16" fill="{INK}" stroke="none"/>' for x in (140, 300, 460, 620, 780))}
  {"".join(f'<path d="M{x + 8} 330v210" fill="none" stroke="{FAINT}" stroke-width="0.8" stroke-dasharray="4 3"/>' for x in (140, 300, 460, 620, 780))}
  {label(500, 460, "WAREHOUSE  ·  PORTAL FRAME HALL", 12)}
  <path d="M100 560h60M200 560h60" stroke="{INK}" stroke-width="3.5" fill="none"/>
  {label(180, 555, "ROLLER DOORS", 9)}
  <rect x="70" y="230" width="860" height="90" fill="{FILL}" stroke="{INK}" stroke-width="2"/>
  <path d="M250 230v90M500 230v90M750 230v90" fill="none" stroke="{INK}" stroke-width="1.2"/>
  {label(160, 285, "STORES", 10)}
  {label(375, 285, "W.C. / LOCKERS", 10)}
  {label(625, 285, "PLANT", 10)}
  {label(850, 285, "LOADING", 10)}
  <rect x="70" y="110" width="360" height="120" fill="{PAPER}" stroke="{INK}" stroke-width="2.4"/>
  <path d="M70 170h360M190 110v120M310 110v120" fill="none" stroke="{INK}" stroke-width="1.2"/>
  {label(130, 150, "RECEPTION", 10)}
  {label(250, 150, "MEETING", 10)}
  {label(370, 150, "OFFICE", 10)}
  {stair(360, 130, 55, 80, 6)}
  {label(388, 225, "UP", 9)}
  <rect x="430" y="110" width="500" height="120" fill="{PAPER}" stroke="{INK}" stroke-width="2.4"/>
  {"".join(f'<path d="M{x} 110v18" fill="none" stroke="{INK}" stroke-width="1.2"/>' for x in range(470, 900, 45))}
  {label(680, 180, "SHOWROOM / DISPLAY", 12)}
  {sofa(500, 150, 70, 30)}
  {table(620, 145, 90, 40)}
  {table(760, 145, 90, 40)}
  {door(220, 230, 40, "h")}
  {door(600, 230, 40, "h")}
  {win_h(120, 110, 50)}{win_h(500, 110, 60)}{win_h(700, 110, 60)}
  {dim_h(70, 95, 860, "42000")}
"""
    return head("Turf Warehouse") + body + foot("TURF WAREHOUSE", "1 : 200", "GROUND FLOOR PLAN")


def nash_furnishers() -> str:
    body = f"""
  <rect x="80" y="120" width="840" height="460" fill="{PAPER}" stroke="{INK}" stroke-width="2.6"/>
  <rect x="90" y="130" width="820" height="440" fill="none" stroke="{INK}" stroke-width="1"/>
  {"".join(f'<path d="M{x} 120v22" fill="none" stroke="{INK}" stroke-width="1.3"/>' for x in range(120, 880, 40))}
  <path d="M80 280h520M600 120v460" fill="none" stroke="{INK}" stroke-width="1.4"/>
  {label(320, 210, "DOUBLE-HEIGHT SHOWROOM", 12)}
  {table(130, 160, 70, 45)}{table(230, 160, 70, 45)}{table(330, 160, 70, 45)}{table(430, 160, 70, 45)}
  {sofa(140, 320, 100, 40)}{sofa(280, 320, 100, 40)}{sofa(420, 320, 100, 40)}
  {table(150, 400, 80, 50)}{table(280, 400, 80, 50)}{table(410, 400, 80, 50)}
  {label(320, 490, "DISPLAY FLOOR", 11)}
  {"".join(f'<rect x="{x}" y="120" width="8" height="460" fill="{FILL2}" stroke="{INK}" stroke-width="0.8"/>' for x in (620, 680, 740, 800, 860))}
  {label(760, 200, "GLAZED BAYS", 10)}
  <rect x="600" y="400" width="320" height="180" fill="{FILL}" stroke="{INK}" stroke-width="1.4"/>
  <path d="M700 400v180M820 400v180" fill="none" stroke="{INK}" stroke-width="1.1"/>
  {label(650, 500, "STORE", 10)}
  {label(760, 500, "STAFF", 10)}
  {label(870, 500, "W.C.", 10)}
  {wc(845, 430)}
  {door(300, 580, 50, "hl")}
  {label(325, 570, "MAIN ENTRY", 9)}
  {stair(520, 300, 60, 100, 8)}
  {label(550, 280, "UP TO MEZZ", 9)}
  {dim_h(80, 105, 840, "36000")}
"""
    return head("Nash Furnishers") + body + foot("NASH FURNISHERS", "1 : 200", "GROUND FLOOR PLAN")


def nash_paints() -> str:
    body = f"""
  <rect x="100" y="130" width="800" height="440" fill="{PAPER}" stroke="{INK}" stroke-width="2.6"/>
  <rect x="100" y="130" width="140" height="200" fill="{FILL2}" stroke="{INK}" stroke-width="2"/>
  {label(170, 240, "ENTRY", 11)}
  {door(140, 330, 50, "h")}
  <path d="M240 130v440M240 280h400M640 130v440M240 430h400" fill="none" stroke="{INK}" stroke-width="1.3"/>
  {label(360, 210, "OPEN OFFICE", 11)}
  {table(280, 170, 60, 35)}{table(370, 170, 60, 35)}{table(460, 170, 60, 35)}
  {table(280, 220, 60, 35)}{table(370, 220, 60, 35)}{table(460, 220, 60, 35)}
  {label(420, 360, "BOARDROOM", 11)}
  {table(330, 320, 140, 60)}
  {label(360, 510, "LAB / SAMPLE", 10)}
  {label(520, 510, "STORES", 10)}
  <rect x="640" y="130" width="260" height="200" fill="{PAPER}" stroke="{INK}" stroke-width="1.6"/>
  <path d="M640 230h260" fill="none" stroke="{INK}" stroke-width="1.1"/>
  {label(770, 190, "RECEPTION", 10)}
  {label(770, 280, "DISPLAY", 10)}
  {table(700, 250, 100, 40)}
  <rect x="640" y="400" width="260" height="170" fill="{FILL}" stroke="{INK}" stroke-width="1.4"/>
  <path d="M770 400v170" fill="none" stroke="{INK}" stroke-width="1"/>
  {label(705, 495, "PLANT", 10)}
  {label(835, 495, "W.C.", 10)}
  {wc(800, 430)}
  {stair(250, 300, 45, 90, 7)}
  {"".join(f'<path d="M{x} 130v16" fill="none" stroke="{INK}" stroke-width="1.1"/>' for x in range(280, 620, 40))}
  {dim_h(100, 115, 800, "32000")}
"""
    return head("Nash Paints HQ") + body + foot("NASH PAINTS HQ", "1 : 200", "GROUND FLOOR PLAN")


def chisi() -> str:
    body = f"""
  <rect x="60" y="160" width="260" height="380" fill="{PAPER}" stroke="{INK}" stroke-width="2.4"/>
  <path d="M60 280h260M60 400h260M190 160v360" fill="none" stroke="{INK}" stroke-width="1.2"/>
  {label(125, 230, "UNIT A", 10)}
  {label(255, 230, "UNIT B", 10)}
  {label(125, 350, "UNIT C", 10)}
  {label(255, 350, "CAFE", 10)}
  {label(170, 480, "FLEA MARKET", 10)}
  {door(100, 540, 36, "h")}
  {door(220, 540, 36, "h")}
  <rect x="320" y="160" width="160" height="380" fill="{FILL2}" stroke="{INK}" stroke-width="2.4"/>
  {label(400, 280, "MALL", 12)}
  {label(400, 305, "SPINE", 12)}
  {stair(360, 360, 80, 110, 8, False)}
  {label(400, 500, "VERTICAL CIRC.", 9)}
  {door(320, 240, 40, "v")}
  {door(480, 240, 40, "vr")}
  <rect x="480" y="160" width="460" height="380" fill="{PAPER}" stroke="{INK}" stroke-width="2.4"/>
  <path d="M480 280h460M480 400h460M630 160v360M780 160v240" fill="none" stroke="{INK}" stroke-width="1.2"/>
  {label(555, 230, "SHOP 01", 10)}
  {label(705, 230, "SHOP 02", 10)}
  {label(870, 230, "SHOP 03", 10)}
  {label(555, 350, "RESTAURANT", 10)}
  {label(705, 350, "RETAIL", 10)}
  {label(700, 480, "SERVICES / BACK OF HOUSE", 10)}
  <rect x="500" y="420" width="200" height="100" fill="{FILL}" stroke="{INK}" stroke-width="1"/>
  {wc(520, 440)}
  {label(620, 490, "PUBLIC W.C.", 9)}
  <rect x="60" y="110" width="880" height="40" fill="url(#deck)" stroke="{INK}" stroke-width="1"/>
  {label(500, 135, "CANOPY  ·  DROP-OFF", 10)}
  {"".join(f'<path d="M{x} 560v20" fill="none" stroke="{INK}" stroke-width="1.2"/>' for x in range(100, 900, 50))}
  {dim_h(60, 95, 880, "48000")}
"""
    return head("Chisi Mall") + body + foot("CHISI MALL", "1 : 250", "GROUND FLOOR PLAN")


PLANS = {
    "arlington-residence": arlington,
    "borrowdale-residence": borrowdale,
    "turf-warehouse": turf,
    "nash-furnishers": nash_furnishers,
    "nash-paints-hq": nash_paints,
    "chisi-mall": chisi,
}


def main() -> None:
    ROOT.mkdir(parents=True, exist_ok=True)
    for slug, fn in PLANS.items():
        path = ROOT / f"{slug}-plan.svg"
        path.write_text(fn(), encoding="utf-8")
        print("wrote", path.name)


if __name__ == "__main__":
    main()
