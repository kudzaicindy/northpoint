"""Build demo Plan / 3D / Outcome images for each project slug."""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1] / "assets" / "img"
SLUGS = [
    "turf-warehouse",
    "nash-paints-hq",
    "arlington-residence",
    "nash-furnishers",
    "borrowdale-residence",
    "chisi-mall",
]


def open_rgb(path: Path) -> Image.Image:
    return Image.open(path).convert("RGB")


def as_plan(src: Image.Image) -> Image.Image:
    """Line-drawing / drafting look for the Plan stage."""
    gray = ImageOps.grayscale(src)
    edges = gray.filter(ImageFilter.FIND_EDGES)
    edges = ImageOps.invert(edges)
    edges = ImageEnhance.Contrast(edges).enhance(2.2)
    # Warm paper + maroon ink feel
    paper = Image.new("RGB", edges.size, (246, 246, 246))
    ink = ImageOps.colorize(edges, black="#650f28", white="#f6f6f6")
    return Image.blend(paper, ink, 0.92)


def save(im: Image.Image, path: Path) -> None:
    im.save(path, "JPEG", quality=88, optimize=True)
    print("wrote", path.name, im.size)


def main() -> None:
    for slug in SLUGS:
        hero = ROOT / f"{slug}.jpg"
        g1 = ROOT / f"{slug}-1.jpg"
        g2 = ROOT / f"{slug}-2.jpg"
        if not hero.exists():
            print("skip missing hero", slug)
            continue

        hero_im = open_rgb(hero)
        plan_src = open_rgb(g2) if g2.exists() else hero_im
        model_src = open_rgb(g1) if g1.exists() else hero_im

        save(as_plan(plan_src), ROOT / f"{slug}-plan.jpg")
        save(model_src, ROOT / f"{slug}-3d.jpg")
        save(hero_im, ROOT / f"{slug}-outcome.jpg")


if __name__ == "__main__":
    main()
