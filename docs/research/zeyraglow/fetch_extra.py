import os
import subprocess
from pathlib import Path

UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
CSS_DIR = Path("docs/research/zeyraglow/css")
MEDIA_DIR = Path("public/sites/zeyraglow/media")

EXTRA_CSS = {
    "product.css": "https://zeyraglow.com/wp-content/themes/zeyra-glow/zeyra-glow/assets/css/product.css?ver=1792061228",
    "product.js": "https://zeyraglow.com/wp-content/themes/zeyra-glow/zeyra-glow/assets/js/product.js?ver=1788431336",
    "post-730.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/post-730.css?ver=1796083006",
    "global-730-desktop.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/global-730-frontend-desktop.css?ver=6b0e0d3ded00c",
    "local-730-desktop.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-730-frontend-desktop.css?ver=6b0e0d3dedac6",
    "local-730-tablet.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-730-frontend-tablet.css?ver=6b0e0d3dedac6",
    "local-730-mobile.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-730-frontend-mobile.css?ver=6b0e0d3dedac6",
    "post-819.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/post-819.css?ver=1796083006",
    "global-819-desktop.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/global-819-frontend-desktop.css?ver=6b0e0d3ded30f",
    "local-819-desktop.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-819-frontend-desktop.css?ver=6b0e0d3dedd76",
    "local-819-tablet.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-819-frontend-tablet.css?ver=6b0e0d3dedd76",
    "local-819-mobile.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-819-frontend-mobile.css?ver=6b0e0d3dedd76",
    "local-819-widescreen.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-819-frontend-widescreen.css?ver=6b0e0d3dedd76",
    "post-725.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/post-725.css?ver=1796083005",
    "global-725-desktop.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/global-725-frontend-desktop.css?ver=6b0e0d3ded58f",
    "local-725-desktop.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-725-frontend-desktop.css?ver=6b0e0d3dedfa7",
    "local-725-tablet.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-725-frontend-tablet.css?ver=6b0e0d3dedfa7",
    "local-725-mobile.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-725-frontend-mobile.css?ver=6b0e0d3dedfa7",
    "global-202-desktop.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/global-202-frontend-desktop.css?ver=6b0e0d3ded7c5",
    "local-202-desktop.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-202-frontend-desktop.css?ver=6b0e0d3dee1be",
    "local-202-tablet.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-202-frontend-tablet.css?ver=6b0e0d3dee1be",
    "local-202-mobile.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-202-frontend-mobile.css?ver=6b0e0d3dee1be",
    "post-584.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/post-584.css?ver=1796086443",
    "global-584-desktop.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/global-584-frontend-desktop.css?ver=6b0e1aab2dad1",
    "local-584-desktop.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-584-frontend-desktop.css?ver=6b0e1aab2e082",
    "local-584-tablet.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-584-frontend-tablet.css?ver=6b0e1aab2e082",
    "local-584-mobile.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-584-frontend-mobile.css?ver=6b0e1aab2e082",
}

EXTRA_MEDIA = [
    "https://palevioletred-antelope-744806.hostingersite.com/wp-content/uploads/2026/06/Argan-coconut-oil.png",
    "https://palevioletred-antelope-744806.hostingersite.com/wp-content/uploads/2026/06/Nila-Powder.png",
    "https://palevioletred-antelope-744806.hostingersite.com/wp-content/uploads/2026/06/Rectangle-1739338300.png",
    "https://palevioletred-antelope-744806.hostingersite.com/wp-content/uploads/2026/06/Vitamin-E.png",
    "https://palevioletred-antelope-744806.hostingersite.com/wp-content/uploads/2026/06/sugar-grains.webp",
]

def curl_fetch(url: str, out_path: Path):
    res = subprocess.run(
        ["curl", "-sL", "-A", UA, "-o", str(out_path), "-w", "%{http_code} %{content_type}", url],
        capture_output=True, text=True, timeout=30
    )
    print(f"{res.stdout.strip()} -> {out_path}")

for name, url in EXTRA_CSS.items():
    curl_fetch(url, CSS_DIR / name)

for url in EXTRA_MEDIA:
    fname = os.path.basename(url)
    curl_fetch(url, MEDIA_DIR / fname)
