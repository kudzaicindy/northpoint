"""Crop project photo regions from company-profile screenshots into assets/img."""
from __future__ import annotations

from pathlib import Path

from PIL import Image

SRC = Path(r"C:\Users\HP\.cursor\projects\c-Users-HP-Documents-GitHub-northpoint\assets")
OUT = Path(__file__).resolve().parents[1] / "assets" / "img"
GEN = Path(r"C:\Users\HP\.cursor\projects\c-Users-HP-Documents-GitHub-northpoint\assets")

# Project pages share a similar bottom photo grid: two stacked left, one tall right.
# Fractions are relative to full screenshot size (approx. A4 portrait screenshots).
PHOTO_BOXES = {
    "left_top": (0.10, 0.42, 0.48, 0.62),
    "left_bot": (0.10, 0.64, 0.48, 0.86),
    "right": (0.50, 0.42, 0.90, 0.86),
}

PROJECTS = {
    "turf-warehouse": "Screenshot_2026-12-03_102844",
    "nash-paints-hq": "Screenshot_2026-12-03_102855",
    "arlington-residence": "Screenshot_2026-12-03_102904",
    "nash-furnishers": "Screenshot_2026-12-03_102912",
    "borrowdale-residence": "Screenshot_2026-12-03_102923",
    "chisi-mall": "Screenshot_2026-12-03_102931",
}

TEAM = "Screenshot_2026-12-03_102943"
COVER = "Screenshot_2026-12-03_102758"


def find(token: str) -> Path:
    matches = list(SRC.glob(f"**/*{token}*"))
    if not matches:
        raise FileNotFoundError(token)
    return matches[0]


def crop_box(im: Image.Image, box: tuple[float, float, float, float]) -> Image.Image:
    w, h = im.size
    l, t, r, b = box
    return im.crop((int(l * w), int(t * h), int(r * w), int(b * h))).convert("RGB")


def save_jpg(im: Image.Image, path: Path, min_w: int = 1200) -> None:
    if im.width < min_w:
        scale = min_w / im.width
        im = im.resize((min_w, max(1, int(im.height * scale))), Image.Resampling.LANCZOS)
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, "JPEG", quality=88, optimize=True)
    print("wrote", path.name, im.size)


def copy_generated(name: str, dest: str) -> None:
    src = GEN / name
    if not src.exists():
        print("missing generated", name)
        return
    im = Image.open(src).convert("RGB")
    save_jpg(im, OUT / dest, min_w=1600)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)

    # Heroes / cover from GenerateImage outputs
    copy_generated("hero-arch.jpg", "hero-arch.jpg")
    for slug in PROJECTS:
        copy_generated(f"{slug}.jpg", f"{slug}.jpg")

    # Gallery crops from profile pages
    for slug, token in PROJECTS.items():
        im = Image.open(find(token))
        crops = [
            crop_box(im, PHOTO_BOXES["right"]),
            crop_box(im, PHOTO_BOXES["left_top"]),
            crop_box(im, PHOTO_BOXES["left_bot"]),
        ]
        # Prefer generated hero as slug.jpg already; galleries as -1..-3
        for i, crop in enumerate(crops, start=1):
            save_jpg(crop, OUT / f"{slug}-{i}.jpg", min_w=1400)

    # Cover crop as firm atmosphere backup
    cover = Image.open(find(COVER))
    w, h = cover.size
    save_jpg(cover.crop((0, int(h * 0.18), w, int(h * 0.78))).convert("RGB"), OUT / "firm-drawing.jpg", min_w=1600)

    # Team portraits (two side-by-side headshots on the page)
    team = Image.open(find(TEAM))
    tw, th = team.size
    save_jpg(team.crop((int(tw * 0.12), int(th * 0.28), int(tw * 0.46), int(th * 0.72))).convert("RGB"), OUT / "team-julian.jpg", min_w=900)
    save_jpg(team.crop((int(tw * 0.52), int(th * 0.28), int(tw * 0.86), int(th * 0.72))).convert("RGB"), OUT / "team-carlton.jpg", min_w=900)

    print("done")


if __name__ == "__main__":
    main()
