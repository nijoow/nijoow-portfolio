"""Rebuild the two checked-in body fonts from the original WOFF files."""

from pathlib import Path
from sys import argv

from fontTools import subset
from fontTools.ttLib import TTFont


def build(path, style, codepoints):
    font = TTFont(path, recalcTimestamp=False)
    subsetter = subset.Subsetter()
    subsetter.populate(unicodes=codepoints)
    subsetter.subset(font)
    # The derivative must not use the original reserved family names.
    names = font["name"]
    names.names = []
    for name_id, value in {
        0: "Copyright 2017 NAVER Corporation. Font designed by Sandoll Communications Inc.",
        1: "Portfolio Round",
        2: style,
        3: f"PortfolioRound-{style}-1.0",
        4: f"Portfolio Round {style}",
        6: f"PortfolioRound-{style}",
        13: "This Font Software is licensed under the SIL Open Font License, Version 1.1.",
        14: "https://openfontlicense.org",
    }.items():
        names.setName(value, name_id, 3, 1, 0x409)
    font.flavor = "woff2"
    font.save(f"src/font/PortfolioRound-{style}.woff2")


if __name__ == "__main__":
    if len(argv) != 3:
        raise SystemExit("Usage: python3 scripts/subset-fonts.py regular.woff bold.woff2")
    points = set(range(32, 127)) | {160, 183, 8230}
    for source in Path("src").rglob("*.ts*"):
        if source.suffix in {".ts", ".tsx"} and ".test." not in source.name:
            points.update(ord(c) for c in source.read_text(encoding="utf-8") if ord(c) > 126)
    build(argv[1], "Regular", points)
    build(argv[2], "Bold", points)
