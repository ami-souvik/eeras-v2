import os
import re
import subprocess
from pathlib import Path

UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"

BASE_DIR = Path("docs/research/zeyraglow")
PAGES_DIR = BASE_DIR / "pages"
CSS_DIR = BASE_DIR / "css"
MEDIA_DIR = Path("public/sites/zeyraglow/media")
FONTS_DIR = Path("public/sites/zeyraglow/fonts")

for d in (PAGES_DIR, CSS_DIR, MEDIA_DIR, FONTS_DIR):
    d.mkdir(parents=True, exist_ok=True)

PAGES = {
    "our-story.html": "https://zeyraglow.com/our-story/",
    "shop.html": "https://zeyraglow.com/shop/",
    "product-cream.html": "https://zeyraglow.com/product/glow-nila-body-cream/",
    "product-scrub.html": "https://zeyraglow.com/product/glow-nila-body-scrub/",
    "product-powder.html": "https://zeyraglow.com/product/glow-nila-powder/",
    "product-bag.html": "https://zeyraglow.com/product/signature-bag/",
    "legal.html": "https://zeyraglow.com/legal/",
}

ASSETS_TEXT = {
    "style.css": "https://zeyraglow.com/wp-content/themes/zeyra-glow/zeyra-glow/style.css?ver=0.1.0",
    "cart.css": "https://zeyraglow.com/wp-content/themes/zeyra-glow/zeyra-glow/assets/css/cart.css?ver=1786969268",
    "cart.js": "https://zeyraglow.com/wp-content/themes/zeyra-glow/zeyra-glow/assets/js/cart.js?ver=1787064006",
    "wide-layout.js": "https://zeyraglow.com/wp-content/themes/zeyra-glow/zeyra-glow/assets/js/wide-layout.js?ver=1786948302",
    "post-7.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/post-7.css?ver=1796082343",
    "post-1083.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/post-1083.css?ver=1796082343",
    "post-474.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/post-474.css?ver=1796082343",
    "design-system-sync.css": "https://zeyraglow.com/wp-content/uploads/elementor/design-system-sync/design-system-sync.css?ver=1796082343",
    "global-1083-desktop.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/global-1083-frontend-desktop.css?ver=6b0e0aa72e7d6",
    "local-1083-desktop.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-1083-frontend-desktop.css?ver=6b0e0aa72f11d",
    "local-1083-tablet.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-1083-frontend-tablet.css?ver=6b0e0aa72f11d",
    "local-1083-mobile.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-1083-frontend-mobile.css?ver=6b0e0aa72f11d",
    "global-474-desktop.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/global-474-frontend-desktop.css?ver=6b0e0aa72e9a2",
    "local-474-desktop.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-474-frontend-desktop.css?ver=6b0e0aa72f2ba",
    "local-474-tablet.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-474-frontend-tablet.css?ver=6b0e0aa72f2ba",
    "local-474-mobile.css": "https://zeyraglow.com/wp-content/uploads/elementor/css/local-474-frontend-mobile.css?ver=6b0e0aa72f2ba",
    "tiktok-sans.css": "https://fonts.googleapis.com/css2?family=TikTok+Sans:opsz,wght@12..36,300..900&display=swap",
    "outfit.css": "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500&display=swap",
}

def curl_fetch(url: str, out_path: Path) -> tuple[str, str]:
    res = subprocess.run(
        ["curl", "-sL", "-A", UA, "-o", str(out_path), "-w", "%{http_code} %{content_type}", url],
        capture_output=True,
        text=True,
        timeout=30,
    )
    parts = res.stdout.strip().split(" ", 1)
    code = parts[0] if parts else "000"
    ctype = parts[1] if len(parts) > 1 else ""
    return code, ctype

def main():
    texts = []
    home_path = BASE_DIR / "home.html"
    if home_path.exists():
        texts.append(home_path.read_text(errors="ignore"))

    for name, url in PAGES.items():
        out = PAGES_DIR / name
        code, ctype = curl_fetch(url, out)
        if code == "200":
            texts.append(out.read_text(errors="ignore"))
            print(f"PAGE OK {name}: {out.stat().st_size} bytes ({ctype})")
        else:
            print(f"PAGE ERR {name}: HTTP {code}")

    for name, url in ASSETS_TEXT.items():
        out = CSS_DIR / name
        code, ctype = curl_fetch(url, out)
        if code == "200":
            texts.append(out.read_text(errors="ignore"))
            print(f"ASSET OK {name}: {out.stat().st_size} bytes ({ctype})")
        else:
            print(f"ASSET ERR {name}: HTTP {code}")

    joined = "\n".join(texts)
    media_urls = sorted(set(re.findall(
        r"https?://zeyraglow\.com/wp-content/uploads/[^\s\"'<>()]+?\.(?:png|jpe?g|webp|svg|gif|mp4|webm|avif)",
        joined,
        flags=re.IGNORECASE,
    )))

    print(f"\nFound {len(media_urls)} media URLs:")
    seen_names = {}
    for url in media_urls:
        clean_url = url.split("?")[0]
        fname = os.path.basename(clean_url)
        if fname in seen_names:
            stem, ext = os.path.splitext(fname)
            fname = f"{stem}_{abs(hash(clean_url)) % 10000}{ext}"
        seen_names[fname] = clean_url
        out = MEDIA_DIR / fname
        code, ctype = curl_fetch(clean_url, out)
        print(f"MEDIA {code} {clean_url} -> /sites/zeyraglow/media/{fname} ({out.stat().st_size if out.exists() else 0} bytes, {ctype})")

    for css_name in ("tiktok-sans.css", "outfit.css"):
        css_path = CSS_DIR / css_name
        if not css_path.exists():
            continue
        css_text = css_path.read_text(errors="ignore")
        font_urls = sorted(set(re.findall(r"https://fonts\.gstatic\.com/[^\s)'\"]+", css_text)))
        for idx, furl in enumerate(font_urls):
            ext = os.path.splitext(furl.split("?")[0])[1] or ".woff2"
            fname = f"{css_name.replace('.css', '')}-{idx}{ext}"
            out = FONTS_DIR / fname
            code, ctype = curl_fetch(furl, out)
            print(f"FONT {code} {furl} -> /sites/zeyraglow/fonts/{fname} ({out.stat().st_size if out.exists() else 0} bytes, {ctype})")

if __name__ == "__main__":
    main()
