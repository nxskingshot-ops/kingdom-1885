"""Install the approved V3 header into an already verified Cleanup V1 build."""

import argparse
from hashlib import sha256
from pathlib import Path
import re
import shutil
import subprocess


STAGE = Path(__file__).resolve().parents[1]
ARTWORK = STAGE.parent / "docs/staging/artwork/PHX-HOME-HEADER-V3-FINAL-20261130.png"
ARTWORK_SHA256 = "957a82ddbe56b80a4475c3638ed779b73e7b3aa32bc382b9c4477a06b8b652b1"
RUNTIME_IMAGE = "phx-home-header-v3.png"
STYLESHEET = "phx-home-header-v3.css"
OLD_HEADER = b'<header class="phx-home-hero phx-queen-experimental">'
OLD_IMAGE = b'<img class="phx-queen-scene" src="PHX_HOME_QUEEN_AN_APPROVED.png" alt="" aria-hidden="true">'
OLD_TEXTURE = re.compile(rb'<svg class="phx-home-plaque-texture" .*?\n</svg>\n(?=<h1 id="phx-home-heading")', re.S)


def build_artwork(destination: Path) -> None:
    if sha256(ARTWORK.read_bytes()).hexdigest() != ARTWORK_SHA256:
        raise SystemExit("Unexpected V3 reference SHA-256.")

    # Fill only the two example labels with adjacent, unlettered plaque texture.
    # Feather within the replacement rectangles to preserve the original artwork outside them.
    command = ["convert", str(ARTWORK)]
    for donor, width, left in [("60x78+556+86", 188, 369), ("54x78+1473+86", 361, 1104)]:
        command.extend([
            "(", "+clone", "-crop", donor, "+repage", "-resize", f"{width}x78!",
            "(", "-size", f"{width}x78", "xc:black", "-fill", "white", "-draw",
            f"rectangle 6,6 {width - 7},71", "-blur", "0x2", ")",
            "-alpha", "off", "-compose", "CopyOpacity", "-composite", ")",
            "-geometry", f"+{left}+86", "-compose", "Over", "-composite",
        ])
    command.extend(["-alpha", "off", "-strip", f"PNG24:{destination}"])
    subprocess.run(command, check=True)


def integrate(web_root: Path) -> None:
    if web_root.resolve() == (STAGE / "www").resolve():
        raise SystemExit("Use a staging copy of www.")
    index = web_root / "index.html"
    html = index.read_bytes()
    if html.count(OLD_HEADER) != 1 or html.count(OLD_IMAGE) != 1:
        raise SystemExit("Expected the original integrated HOME header.")
    if html.count(b"</head>") != 1 or html.count(b'./phx-home-plaque-v25.css') != 1:
        raise SystemExit("Expected a single, integrated HOME stylesheet.")
    texture = list(OLD_TEXTURE.finditer(html))
    if len(texture) != 1:
        raise SystemExit("Expected one original plaque texture.")
    texture_start, texture_end = texture[0].span()
    html = html[:texture_start] + html[texture_end:]
    html = html.replace(OLD_HEADER, OLD_HEADER[:-1] + b' data-phx-header="v3">')
    html = html.replace(OLD_IMAGE, OLD_IMAGE.replace(b"PHX_HOME_QUEEN_AN_APPROVED.png", RUNTIME_IMAGE.encode()))
    html = html.replace(b"</head>", f'<link rel="stylesheet" href="./{STYLESHEET}">\n</head>'.encode())
    build_artwork(web_root / RUNTIME_IMAGE)
    shutil.copyfile(STAGE / "scripts" / STYLESHEET, web_root / STYLESHEET)
    index.write_bytes(html)
    print("BESTANDEN: V3 installed from the verified reference with dynamic HOME plaques.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("web_root", type=Path)
    integrate(parser.parse_args().web_root)
