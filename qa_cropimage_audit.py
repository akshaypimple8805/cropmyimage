#!/usr/bin/env python3
"""Comprehensive QA audit script for CropMyImage (cropmyimage.maharashtraboardsolutions.net)."""

import argparse
import hashlib
import html as html_lib
import json
import re
import sys
from pathlib import Path
from xml.etree import ElementTree as ET

SITE = Path(__file__).resolve().parent
ROOT = SITE.parent
BASE = "https://cropmyimage.maharashtraboardsolutions.net"

sys.path.insert(0, str(ROOT / "templates"))
import translate_template as tt  # noqa: E402

RTL_CODES = {"ar", "fa", "he", "ur", "ps"}

SHARED_IDS = [
    "site-header", "nav-toggle", "main-nav", "nav-start-btn",
    "lang-switcher", "theme-toggle", "icon-sun", "icon-moon",
]

STUDIO_REQUIRED_IDS = SHARED_IDS + [
    "tool-shell", "mode-tabs", "drop-zone", "file-input", "btn-browse-files",
    "btn-paste-clipboard", "btn-load-sample", "btn-clear-files", "upload-status-bar", "drop-thumbs",
    "canvas-stage-wrap", "crop-canvas", "zoom-slider", "zoom-val", "straighten-slider", "straighten-val",
    "btn-rot-left", "btn-rot-right", "btn-flip-h", "btn-flip-v", "btn-auto-trim",
    "grid-select", "btn-undo", "btn-reset-crop", "btn-before-after",
    "panel-rect", "aspect-pills", "preset-select", "crop-x", "crop-y", "crop-w", "crop-h",
    "btn-lock-ratio", "chk-nocrop-pad", "nocrop-bg-select",
    "panel-circle", "shape-pills", "shape-mode-pills", "circle-bg-select", "circle-bg-color",
    "circle-border-width", "circle-border-color", "circle-radius", "circle-size-pills",
    "panel-screenshot", "btn-paste-ss", "redact-mode-pills", "redact-brush-size",
    "btn-clear-redact", "chk-ss-shadow", "btn-trim-ss",
    "panel-batch", "batch-summary", "batch-ratio-select", "batch-shape-select",
    "batch-out-w", "batch-prefix", "batch-list", "btn-batch-zip", "btn-batch-pdf",
    "out-format-pills", "out-quality", "out-quality-val", "btn-copy-clipboard",
    "btn-download", "export-meta", "mobile-sticky-bar", "sticky-info", "sticky-dl-btn",
    "quick-howto", "i18n-data", "toast",
]

SPLIT_MODES = {
    "circle-crop-image": "circle",
    "crop-screenshot": "screenshot",
    "aspect-ratio-cropper": "rect",
    "bulk-crop-images": "batch",
}

LEGAL_SLUGS = {"about", "contact", "privacy-policy", "disclaimer", "terms"}

I18N_REQUIRED_KEYS = (
    "clip_copied", "dl_ok", "err_batch", "err_clip_copy", "err_clip_perm",
    "err_decode", "err_export", "err_invalid_image", "err_max_files",
    "err_no_clip_img", "err_no_image", "hint_ctrl_v", "nothing_undo",
    "pasted_ok", "stage_empty", "trimmed_ok", "warn_truncated",
)

CANNIBAL_PHRASES = ("in kb", "resize in kb", "join 2 photos", "merge two pictures")


def compute_asset_version():
    h = hashlib.sha256()
    for rel in ("styles.css", "js/crop-engine.js", "js/crop-ui.js"):
        p = SITE / rel
        if p.exists():
            h.update(p.read_bytes())
    return h.hexdigest()[:8]


def strip_tags(txt):
    t = re.sub(r"<script[\s\S]*?</script>", " ", txt, flags=re.I)
    t = re.sub(r"<style[\s\S]*?</style>", " ", t, flags=re.I)
    t = re.sub(r"<!--[\s\S]*?-->", " ", t)
    t = re.sub(r"<[^>]+>", " ", t)
    return html_lib.unescape(re.sub(r"\s+", " ", t)).strip()


def has_id(html_text, dom_id):
    return bool(re.search(rf'\bid=["\']{re.escape(dom_id)}["\']', html_text))


def main():
    parser = argparse.ArgumentParser(description="QA audit for CropMyImage")
    parser.add_argument("--skip-locales", action="store_true", help="Skip validation of non-English locale JSONs")
    args = parser.parse_args()

    errors = []

    required_root = [
        "CNAME", "ads.txt", "robots.txt", "llms.txt", "manifest.webmanifest", "sw.js", "sitemap.xml",
        "favicon.svg", "favicon.ico",
        "assets/img/favicon-16x16.png", "assets/img/favicon-32x32.png",
        "assets/img/apple-touch-icon.png", "assets/img/icon-192.png", "assets/img/icon-512.png",
        "assets/img/og-image.png",
        "styles.css", "js/crop-engine.js", "js/crop-ui.js", "lang/en.json",
    ]
    for fn in required_root:
        p = SITE / fn
        if not p.exists() or p.stat().st_size == 0:
            errors.append(f"MISSING_ROOT:{fn}")

    cname = (SITE / "CNAME").read_text(encoding="utf-8").strip() if (SITE / "CNAME").exists() else ""
    if cname != "cropmyimage.maharashtraboardsolutions.net":
        errors.append(f"BAD_CNAME:{cname}")

    robots_txt = (SITE / "robots.txt").read_text(encoding="utf-8") if (SITE / "robots.txt").exists() else ""
    for bot in ("GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "Google-Extended", "Applebot-Extended"):
        if bot not in robots_txt:
            errors.append(f"ROBOTS_MISSING_BOT:{bot}")

    asset_ver = compute_asset_version()
    sw_txt = (SITE / "sw.js").read_text(encoding="utf-8") if (SITE / "sw.js").exists() else ""
    if f"cropmyimage-{asset_ver}" not in sw_txt or f"?v={asset_ver}" not in sw_txt:
        errors.append(f"SW_HASH_MISMATCH:expected={asset_ver}")

    en = json.loads((SITE / "lang" / "en.json").read_text(encoding="utf-8"))
    en_plain = {k: tt.plain(v) for k, v in en.items()}
    tech_re = tt.build_preserve_regex(
        en_plain,
        extra_tokens=(
            "CropMyImage", "PNG", "JPG", "JPEG", "WebP", "AVIF", "PDF", "ZIP", "PKZIP", "RGBA", "RGB",
            "HTML5", "Canvas", "Ctrl+V", "Cmd+V", "Win+Shift+S", "WhatsApp DP", "YouTube", "Instagram",
            "LinkedIn", "Twitter", "Akshay Pimple", "300 DPI", "2x2", "1:1", "16:9", "4:3", "3:2",
            "4:5", "9:16", "1280x720", "2560x1440", "1080x1350", "1080x1920", "500x500", "1584x396",
            "1500x500", "600x600", "413x531", "213x213", "iPhone", "Android", "Windows", "Mac",
            "MacBook", "Safari", "Chrome", "Edge", "Slack", "Notion", "Gmail", "Google Docs", "Jira",
            "Discord", "GitHub", "Auto-Trim", "No-Crop", "Pixel Blur", "Solid Blackout", "DEFLATE",
            "VP8", "VP8L", "AV1", "DCT", "px", "cm", "X", "Y",
        ),
    )

    if not (120 <= len(en) <= 175):
        errors.append(f"EN_KEY_COUNT_OUT_OF_RANGE:{len(en)}")
    for k, v in en.items():
        if "\u2014" in v or "--" in v or "Direct Answer:" in v:
            errors.append(f"BANNED_TEXT_EN_JSON:{k}")
        low = v.lower()
        for cp in CANNIBAL_PHRASES:
            if cp in low:
                errors.append(f"CANNIBAL_PHRASE_EN_JSON:{k}:{cp}")

    present_langs = 0
    for code, *_ in tt.LANGUAGES:
        jp = SITE / "lang" / f"{code}.json"
        if not jp.exists():
            continue
        present_langs += 1
        if code == "en" or args.skip_locales:
            continue
        data = json.loads(jp.read_text(encoding="utf-8"))
        missing = [k for k in en if k not in data]
        bad = []
        for k in en:
            if k not in data:
                continue
            v = data[k]
            if k == "brand_name" and isinstance(v, str) and v.strip():
                continue
            if not tt.is_key_valid(code, k, v, en_plain, tech_re=tech_re):
                bad.append((k, tt.has_contamination(code, v, tech_re=tech_re) or "invalid"))
        if missing or bad:
            errors.append(f"BAD_LOCALE_JSON:{code}:missing={len(missing)}:bad={bad[:5]}")

    htmls = sorted(SITE.rglob("index.html"))
    if not (SITE / "index.html").exists():
        errors.append("MISSING_HOME_HTML")
    for slug in SPLIT_MODES:
        if not (SITE / slug / "index.html").exists():
            errors.append(f"MISSING_SPLIT:{slug}")
    for slug in LEGAL_SLUGS:
        if not (SITE / slug / "index.html").exists():
            errors.append(f"MISSING_LEGAL:{slug}")

    html_urls = set()
    home_words = 0
    split_words = {}

    for hp in htmls:
        rel = hp.relative_to(SITE).as_posix()
        folder = "" if rel == "index.html" else rel[: -len("/index.html")]
        page_url = f"{BASE}/" if folder == "" else f"{BASE}/{folder}/"
        html_urls.add(page_url)

        txt = hp.read_text(encoding="utf-8")
        plain = strip_tags(txt)
        low_plain = plain.lower()

        if 'href="#"' in txt:
            errors.append(f"DEAD_HREF:{rel}")
        if "../" in txt:
            errors.append(f"RELATIVE_DOTDOT_PATH:{rel}")
        if "\u2014" in txt or "Direct Answer:" in txt or "Maharashtra, India" in txt:
            errors.append(f"BANNED_TEXT:{rel}")
        if "--" in plain:
            errors.append(f"DOUBLE_HYPHEN_PROSE:{rel}")
        for cp in CANNIBAL_PHRASES:
            if cp in low_plain:
                errors.append(f"CANNIBAL_PHRASE:{rel}:{cp}")
        for tok in ("__VER__", "TODO", "FIXME", "pub-XXXXXXXXXXXXXXXX"):
            if tok in txt:
                errors.append(f"PLACEHOLDER_TOKEN:{rel}:{tok}")
        if re.search(r"\{\{[A-Za-z0-9_.-]+\}\}", txt):
            errors.append(f"PLACEHOLDER_TOKEN:{rel}:mustache")
        if "&amp;amp;" in txt:
            errors.append(f"DOUBLE_ESCAPE:{rel}")
        if 'data-theme="day"' not in txt:
            errors.append(f"NO_DAY_THEME_DEFAULT:{rel}")

        m_dir = re.search(r'<html\s+lang="([^"]+)"\s+dir="([^"]+)"', txt)
        if not m_dir:
            errors.append(f"MISSING_HTML_LANG_DIR:{rel}")
        else:
            expected_dir = "rtl" if folder in RTL_CODES else "ltr"
            if m_dir.group(2) != expected_dir:
                errors.append(f"WRONG_DIR:{rel}:got={m_dir.group(2)}:expected={expected_dir}")

        if f'<link rel="canonical" href="{page_url}">' not in txt:
            errors.append(f"BAD_CANONICAL:{rel}")
        for icon in (
            "/favicon.svg", "/favicon.ico", "/assets/img/favicon-32x32.png",
            "/assets/img/favicon-16x16.png", "/assets/img/apple-touch-icon.png",
            "/manifest.webmanifest", "/assets/img/og-image.png",
        ):
            if icon not in txt:
                errors.append(f"MISSING_ICON_OR_OG_REF:{rel}:{icon}")

        for asset in (
            f"styles.css?v={asset_ver}",
            f"js/crop-engine.js?v={asset_ver}",
            f"js/crop-ui.js?v={asset_ver}",
        ):
            if asset not in txt:
                errors.append(f"MISSING_CACHE_BUST:{rel}:{asset}")

        for href in re.findall(r'(?:href|src)="(/[^"#?]*)"', txt):
            if href == "/":
                target = SITE / "index.html"
            elif href.endswith("/"):
                target = SITE / href.strip("/") / "index.html"
            else:
                target = SITE / href.lstrip("/")
            if not target.exists():
                errors.append(f"BROKEN_LOCAL_REF:{rel}:{href}")

        ld_matches = re.findall(r'<script type="application/ld\+json">([\s\S]*?)</script>', txt)
        if not ld_matches:
            errors.append(f"MISSING_JSONLD:{rel}")
            graph = []
        else:
            try:
                schema = json.loads(ld_matches[0])
                graph = schema.get("@graph", [])
                if not graph:
                    errors.append(f"EMPTY_JSONLD_GRAPH:{rel}")
                if "AggregateRating" in ld_matches[0] or "reviewCount" in ld_matches[0]:
                    errors.append(f"FAKE_RATING_SCHEMA:{rel}")
            except Exception as exc:
                errors.append(f"INVALID_JSONLD:{rel}:{exc}")
                graph = []

        opt_count = len(re.findall(r'<option value="[^"]+"', txt.split('id="lang-switcher"')[1].split("</select>")[0])) if 'id="lang-switcher"' in txt else 0
        if opt_count != 72:
            errors.append(f"LANG_SWITCHER_COUNT:{rel}:{opt_count}")

        is_home_or_locale = folder == "" or any(c == folder for c, *_ in tt.LANGUAGES)
        if is_home_or_locale:
            hreflang_cnt = len(re.findall(r'<link rel="alternate" hreflang="', txt))
            if hreflang_cnt != 73:
                errors.append(f"HREFLANG_COUNT:{rel}:{hreflang_cnt}")
            for req_id in STUDIO_REQUIRED_IDS:
                if not has_id(txt, req_id):
                    errors.append(f"MISSING_HOME_ID:{rel}:{req_id}")
            if 'data-initial-mode="rect"' not in txt:
                errors.append(f"BAD_INITIAL_MODE:{rel}")
            if folder == "":
                home_words = len(plain.split())
                if home_words < 2200:
                    errors.append(f"THIN_HOME_WORD_COUNT:{home_words}")
        elif folder in SPLIT_MODES:
            for req_id in STUDIO_REQUIRED_IDS:
                if not has_id(txt, req_id):
                    errors.append(f"MISSING_SPLIT_ID:{rel}:{req_id}")
            exp_mode = SPLIT_MODES[folder]
            if f'data-initial-mode="{exp_mode}"' not in txt:
                errors.append(f"BAD_SPLIT_INITIAL_MODE:{rel}:expected={exp_mode}")
            sw = len(plain.split())
            split_words[folder] = sw
            if sw < 1600:
                errors.append(f"THIN_SPLIT_WORD_COUNT:{folder}:{sw}")
        elif folder in LEGAL_SLUGS:
            for req_id in SHARED_IDS:
                if not has_id(txt, req_id):
                    errors.append(f"MISSING_LEGAL_ID:{rel}:{req_id}")
            if 'href="/#tool-shell"' not in txt:
                errors.append(f"LEGAL_START_LINK_BAD:{rel}")
            if folder == "contact" and ("kpimple234+crop@gmail.com" not in txt or not has_id(txt, "contact-form") or not has_id(txt, "btn-copy-email")):
                errors.append("CONTACT_MISSING_EMAIL_OR_FORM")
            if folder == "privacy-policy" and ("policies.google.com/technologies/partner-sites" not in txt or "google.com/settings/ads" not in txt):
                errors.append("PRIVACY_MISSING_GOOGLE_LINKS")
            if folder == "terms" and "laws of India" not in txt:
                errors.append("TERMS_MISSING_INDIA_LAW")

        if is_home_or_locale or folder in SPLIT_MODES:
            for h_tag in re.findall(r"<h[23][^>]*>([\s\S]*?)</h[23]>", txt, flags=re.I):
                if re.search(r"\bGuide\b", strip_tags(h_tag), flags=re.I):
                    errors.append(f"BANNED_GUIDE_HEADING:{rel}:{strip_tags(h_tag)}")
            m_i18n = re.search(r'<script id="i18n-data" type="application/json">([\s\S]*?)</script>', txt)
            if not m_i18n:
                errors.append(f"MISSING_I18N_DATA:{rel}")
            else:
                try:
                    i18n_obj = json.loads(m_i18n.group(1))
                    missing_rt = [k for k in I18N_REQUIRED_KEYS if not i18n_obj.get(k)]
                    if missing_rt:
                        errors.append(f"MISSING_I18N_KEYS:{rel}:{missing_rt[:5]}")
                except Exception as exc:
                    errors.append(f"INVALID_I18N_DATA:{rel}:{exc}")

            vis_faqs = [
                (html_lib.unescape(q).strip(), html_lib.unescape(a).strip())
                for q, a in re.findall(r'<details class="faq-item"[^>]*>\s*<summary>([\s\S]*?)</summary>\s*<p>([\s\S]*?)</p>', txt)
            ]
            faq_nodes = [n for n in graph if n.get("@type") == "FAQPage"]
            if not faq_nodes:
                errors.append(f"MISSING_FAQ_SCHEMA:{rel}")
            else:
                sch_faqs = [
                    (m.get("name", "").strip(), m.get("acceptedAnswer", {}).get("text", "").strip())
                    for m in faq_nodes[0].get("mainEntity", [])
                ]
                min_faqs = 10 if is_home_or_locale else 8
                if vis_faqs != sch_faqs or len(vis_faqs) < min_faqs:
                    errors.append(f"FAQ_SCHEMA_MISMATCH:{rel}:vis={len(vis_faqs)}:sch={len(sch_faqs)}")

    if (SITE / "sitemap.xml").exists():
        tree = ET.fromstring((SITE / "sitemap.xml").read_text(encoding="utf-8"))
        ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        sm_urls = {el.text.strip() for el in tree.findall("sm:url/sm:loc", ns) if el.text}
        if sm_urls != html_urls:
            missing_sm = sorted(html_urls - sm_urls)
            extra_sm = sorted(sm_urls - html_urls)
            errors.append(f"SITEMAP_PARITY_ERR:missing={missing_sm[:5]}:extra={extra_sm[:5]}")

    if not args.skip_locales and (SITE / "es" / "index.html").exists() and (SITE / "index.html").exists():
        def body_chunks(html_text):
            m = re.search(r"<main[^>]*>([\s\S]*?)</main>", html_text)
            t = re.sub(r"<script[\s\S]*?</script>|<style[\s\S]*?</style>", " ", m.group(1) if m else html_text)
            chunks = [
                re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", c)).strip()
                for c in re.findall(r"<(?:p|li|td|th|h1|h2|h3|button|label|summary)[^>]*>[\s\S]*?</(?:p|li|td|th|h1|h2|h3|button|label|summary)>", t)
            ]
            return [c for c in chunks if len(c.split()) >= 5]
        en_chunks = set(body_chunks((SITE / "index.html").read_text(encoding="utf-8")))
        es_chunks = body_chunks((SITE / "es" / "index.html").read_text(encoding="utf-8"))
        untranslated = [
            c for c in es_chunks
            if c in en_chunks and len(re.sub(r"[^a-zA-Z]+", "", tech_re.sub("", c))) > 6
        ]
        if untranslated:
            errors.append(f"UNTRANSLATED_ES_BLOCKS:{len(untranslated)}:{untranslated[:2]}")

    print(
        f"QA_AUDIT_SUMMARY asset_ver={asset_ver} en_keys={len(en)} present_langs={present_langs} "
        f"html_files={len(htmls)} home_words={home_words} split_words={split_words} ERRORS: {len(errors)}"
    )
    for err in errors[:50]:
        print("ERR:", err)
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
