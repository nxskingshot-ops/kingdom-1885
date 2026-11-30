"""Remove the five redundant links from the generated HOME navigation."""

import argparse
from pathlib import Path
import re


SOURCE = Path(__file__).resolve().parents[1] / "www"
NAV_START = b'<nav class="phx-home-nav" aria-label="HOME-Navigation" data-home-label="navigation">'
NAV_END = b"</nav>"
BUTTON = re.compile(rb'^ *<button\b[^>]*\bdata-home-action="([^"]+)"[^>]*>.*?</button>\r?\n', re.M)
EXPECTED = [b"top", b"war", b"command", b"territory", b"reports", b"pylon"]


def integrate(web_root: Path) -> None:
    if web_root.resolve() == SOURCE:
        raise SystemExit("Use a staging copy of www.")

    index = web_root / "index.html"
    html = index.read_bytes()
    if html.count(NAV_START) != 1 or b"./phx-war-room-live.js" not in html:
        raise SystemExit("Expected the integrated HOME preview with one original navigation.")

    prefix, _, remainder = html.partition(NAV_START)
    nav, close, suffix = remainder.partition(NAV_END)
    buttons = list(BUTTON.finditer(nav))
    if not close or [button[1] for button in buttons] != EXPECTED or nav.count(b"<button") != len(EXPECTED):
        raise SystemExit("Unexpected HOME navigation. Review the current buttons before removing any.")

    for button in reversed(buttons[:-1]):
        nav = nav[:button.start()] + nav[button.end():]

    index.write_bytes(prefix + NAV_START + nav + close + suffix)
    print("BESTANDEN: Removed five redundant HOME buttons. PYLON IX retained.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("web_root", type=Path)
    integrate(parser.parse_args().web_root)
