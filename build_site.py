#!/usr/bin/env python3
"""Static 81-URL site generator for CropMyImage (cropmyimage.maharashtraboardsolutions.net)."""

import argparse
import hashlib
import html as html_lib
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
BASE = "https://cropmyimage.maharashtraboardsolutions.net"
BRAND_NAME = "CropMyImage"
CONTACT_EMAIL = "kpimple234+crop@gmail.com"
ADSENSE_PUB = "pub-9331729140178091"
GSC_META = "oMStCj0zk7dWoqtt4HiTJuTRxqi1zZ3og45bGlebfhA"
LAST_UPDATED = "December 15, 2026"
LAST_UPDATED_ISO = "2026-12-15"

TEMPLATE_DIR = ROOT.parent / "templates"
if str(TEMPLATE_DIR) not in sys.path:
    sys.path.insert(0, str(TEMPLATE_DIR))
SCRIPTS_DIR = ROOT / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from translate_template import LANGUAGES  # noqa: E402
from split_content import SPLIT_PAGES  # noqa: E402
from legal_content import LEGAL_PAGES  # noqa: E402

assert len(LANGUAGES) == 72, f"Expected 72 languages, got {len(LANGUAGES)}"

RTL_CODES = {"ar", "fa", "he", "ur", "ps"}

BRAND_SVG = (
    '<svg class="brand-mark" viewBox="0 0 64 64" width="30" height="30" fill="none" aria-hidden="true">'
    '<rect x="4" y="4" width="56" height="56" rx="14" fill="#047857"/>'
    '<path d="M20 13V41C20 42.6569 21.3431 44 23 44H51" stroke="#ffffff" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>'
    '<path d="M13 20H41C42.6569 20 44 21.3431 44 23V51" stroke="#d1fae5" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>'
    '<circle cx="32" cy="32" r="6.5" stroke="#fbbf24" stroke-width="3"/>'
    '<rect x="17" y="17" width="6" height="6" rx="1.5" fill="#fbbf24"/>'
    '<rect x="41" y="41" width="6" height="6" rx="1.5" fill="#fbbf24"/>'
    "</svg>"
)


def esc(val):
    return html_lib.escape(str(val or ""), quote=True)


def compute_asset_version():
    h = hashlib.sha256()
    for rel in ("styles.css", "js/crop-engine.js", "js/crop-ui.js"):
        p = ROOT / rel
        if p.exists():
            h.update(p.read_bytes())
    return h.hexdigest()[:8]


ASSET_VER = compute_asset_version()


def write_file(rel_path, content):
    full = ROOT / rel_path
    full.parent.mkdir(parents=True, exist_ok=True)
    full.write_text(content, encoding="utf-8", newline="\n")


def sanity_check_text(obj, context="", is_html=False):
    if isinstance(obj, dict):
        for k, v in obj.items():
            sanity_check_text(v, f"{context}.{k}", is_html)
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            sanity_check_text(v, f"{context}[{i}]", is_html)
    elif isinstance(obj, str):
        if "\u2014" in obj:
            raise ValueError(f"Forbidden em-dash in {context}")
        text_only = re.sub(r"<!--[\s\S]*?-->", " ", obj) if is_html else obj
        if is_html:
            text_only = re.sub(r"<script[\s\S]*?</script>", " ", text_only, flags=re.I)
            text_only = re.sub(r"<style[\s\S]*?</style>", " ", text_only, flags=re.I)
            text_only = re.sub(r"<[^>]+>", " ", text_only)
        if "--" in text_only:
            raise ValueError(f"Forbidden double-hyphen in {context}")
        if "Direct Answer:" in obj or "Maharashtra, India" in obj:
            raise ValueError(f"Forbidden phrase in {context}")


def load_json(path):
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    sanity_check_text(data, str(path))
    return data


def lang_options_html(selected_code="en"):
    opts = []
    for code, _, native, _ in LANGUAGES:
        href = "/" if code == "en" else f"/{code}/"
        sel = " selected" if code == selected_code else ""
        opts.append(f'<option value="{href}"{sel}>{esc(native)}</option>')
    return "".join(opts)


def hreflang_block():
    lines = []
    for code, href, _, _ in LANGUAGES:
        u = f"{BASE}/" if code == "en" else f"{BASE}/{code}/"
        lines.append(f'  <link rel="alternate" hreflang="{href}" href="{u}">')
    lines.append(f'  <link rel="alternate" hreflang="x-default" href="{BASE}/">')
    return "\n".join(lines)


def head_common_html(title, desc, canonical_url, is_multilang=False):
    hl = f"\n{hreflang_block()}" if is_multilang else ""
    og_img = f"{BASE}/assets/img/og-image.png"
    return f"""  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="google-site-verification" content="{GSC_META}">
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(desc)}">
  <link rel="canonical" href="{canonical_url}">{hl}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="{BRAND_NAME}">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(desc)}">
  <meta property="og:url" content="{canonical_url}">
  <meta property="og:image" content="{og_img}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{esc(title)}">
  <meta name="twitter:description" content="{esc(desc)}">
  <meta name="twitter:image" content="{og_img}">
  <meta name="theme-color" content="#047857">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="/assets/img/favicon-16x16.png">
  <link rel="shortcut icon" href="/favicon.ico">
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/img/apple-touch-icon.png">
  <link rel="manifest" href="/manifest.webmanifest">
  <script>try{{var t=localStorage.getItem("cmi_theme_v1");if(t==="night")document.documentElement.setAttribute("data-theme","night");}}catch(e){{}}</script>
  <link rel="stylesheet" href="/styles.css?v={ASSET_VER}">"""


def header_html(active="home", selected_lang="en", t=None, is_tool=True):
    home_href = "/" if selected_lang == "en" else f"/{selected_lang}/"
    start_href = "#tool-shell" if is_tool else "/#tool-shell"
    cls = lambda k: ' class="active" aria-current="page"' if active == k else ""
    return f"""  <header id="site-header" class="site-header">
    <div class="container header-inner">
      <a href="{home_href}" class="brand" aria-label="{esc(t['brand_name'])}">
        {BRAND_SVG}
        <span class="brand-name">{esc(t['brand_name'])}</span>
      </a>
      <nav id="main-nav" class="main-nav" aria-label="Primary navigation">
        <a href="{home_href}"{cls('home')}>{esc(t['nav_home'])}</a>
        <a href="/circle-crop-image/"{cls('circle')}>{esc(t['nav_circle'])}</a>
        <a href="/crop-screenshot/"{cls('screenshot')}>{esc(t['nav_screenshot'])}</a>
        <a href="/aspect-ratio-cropper/"{cls('aspect')}>{esc(t['nav_aspect'])}</a>
        <a href="/bulk-crop-images/"{cls('batch')}>{esc(t['nav_batch'])}</a>
      </nav>
      <div class="header-controls">
        <a id="nav-start-btn" href="{start_href}">{esc(t['start_cta'])}</a>
        <select id="lang-switcher" aria-label="Language">
          {lang_options_html(selected_lang)}
        </select>
        <button id="theme-toggle" type="button" aria-label="Toggle theme" aria-pressed="false">
          <svg id="icon-sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" hidden aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"/></svg>
          <svg id="icon-moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
        </button>
        <button id="nav-toggle" type="button" aria-label="Menu" aria-expanded="false" aria-controls="main-nav">Menu</button>
      </div>
    </div>
  </header>"""


def footer_html(t):
    return f"""  <footer id="site-footer" class="site-footer">
    <div class="container footer-inner">
      <p>&copy; 2026 {esc(t['brand_name'])} | Developed by <a href="https://akshaypimple8805.github.io/" target="_blank" rel="noopener"><strong>Akshay Pimple</strong></a> &bull; {esc(t['footer_note'])}</p>
      <div class="footer-links">
        <a href="/about/">About Us</a>
        <a href="/contact/">Contact Us</a>
        <a href="/privacy-policy/">Privacy Policy</a>
        <a href="/disclaimer/">Disclaimer</a>
        <a href="/terms/">Terms &amp; Conditions</a>
      </div>
    </div>
  </footer>"""


def i18n_data_html(t):
    payload = {
        "clip_copied": t["toast_copied"],
        "dl_ok": t["btn_download"],
        "err_batch": t["toast_err_batch"],
        "err_clip_copy": t["toast_err_paste"],
        "err_clip_perm": t["toast_err_paste"],
        "err_decode": t["toast_err_file"],
        "err_export": t["toast_err_file"],
        "err_invalid_image": t["toast_err_file"],
        "err_max_files": t["toast_err_batch"],
        "err_no_clip_img": t["toast_err_paste"],
        "err_no_image": t["sticky_ready"],
        "hint_ctrl_v": t["toast_err_paste"],
        "nothing_undo": t["btn_undo"],
        "pasted_ok": t["privacy_badge"],
        "stage_empty": t["sticky_ready"],
        "trimmed_ok": t["btn_auto_trim"],
        "warn_truncated": t["toast_err_batch"],
        "btn_copy_clip": t["btn_copy_clip"],
        "btn_copied": t["btn_copied"],
        "toast_cleared": t["toast_cleared"],
    }
    raw = json.dumps(payload, ensure_ascii=False).replace("</", "<\\/")
    return f'  <script id="i18n-data" type="application/json">{raw}</script>'


def studio_shell_html(t, initial_mode="rect"):
    def tab_attr(mode):
        act = " is-active" if mode == initial_mode else ""
        sel = "true" if mode == initial_mode else "false"
        return f'class="mode-tab{act}" role="tab" aria-selected="{sel}" data-mode="{mode}"'

    def panel_attr(mode):
        hid = "" if mode == initial_mode else " hidden"
        act = " is-active" if mode == initial_mode else ""
        return f'class="control-card{act}" role="tabpanel"{hid}'

    return f"""    <section id="tool-shell" data-initial-mode="{initial_mode}" aria-label="{esc(t['brand_name'])}">
      <div id="mode-tabs" role="tablist" aria-label="{esc(t['brand_name'])}">
        <button type="button" {tab_attr('rect')}>{esc(t['tab_rect'])}</button>
        <button type="button" {tab_attr('circle')}>{esc(t['tab_circle'])}</button>
        <button type="button" {tab_attr('screenshot')}>{esc(t['tab_screenshot'])}</button>
        <button type="button" {tab_attr('batch')}>{esc(t['tab_batch'])}</button>
      </div>

      <div id="drop-zone" tabindex="0" aria-label="{esc(t['drop_title'])}">
        <input id="file-input" type="file" accept="image/*" multiple class="sr-only" aria-label="{esc(t['drop_title'])}">
        <div class="drop-copy">
          <span class="drop-title">{esc(t['drop_title'])}</span>
          <span class="drop-hint">{esc(t['drop_hint'])}</span>
        </div>
        <div class="drop-actions">
          <button id="btn-browse-files" class="btn-primary" type="button">{esc(t['btn_browse'])}</button>
          <button id="btn-paste-clipboard" class="btn-secondary" type="button">{esc(t['btn_paste'])}</button>
          <button id="btn-load-sample" class="btn-ghost" type="button">{esc(t['btn_sample'])}</button>
          <button id="btn-clear-files" class="btn-ghost" type="button">{esc(t['btn_clear'])}</button>
        </div>
      </div>

      <div id="upload-status-bar" hidden>
        <span>{esc(t['privacy_badge'])}</span>
      </div>
      <div id="drop-thumbs" hidden></div>

      <div class="studio-workspace">
        <div class="stage-column">
          <div id="canvas-stage-wrap" class="canvas-stage">
            <canvas id="crop-canvas" width="640" height="420"></canvas>
          </div>

          <div class="canvas-toolbar">
            <label class="slider-inline">
              <span>{esc(t['lbl_zoom'])}</span>
              <input id="zoom-slider" type="range" min="25" max="300" step="5" value="100">
              <span id="zoom-val" class="slider-val">100%</span>
            </label>
            <label class="slider-inline">
              <span>{esc(t['lbl_straighten'])}</span>
              <input id="straighten-slider" type="range" min="-45" max="45" step="0.5" value="0">
              <span id="straighten-val" class="slider-val">0°</span>
            </label>
            <button id="btn-rot-left" class="tool-btn" type="button">-90°</button>
            <button id="btn-rot-right" class="tool-btn" type="button">+90°</button>
            <button id="btn-flip-h" class="tool-btn" type="button">{esc(t['btn_flip_h'])}</button>
            <button id="btn-flip-v" class="tool-btn" type="button">{esc(t['btn_flip_v'])}</button>
            <button id="btn-auto-trim" class="tool-btn" type="button">{esc(t['btn_auto_trim'])}</button>
            <select id="grid-select" class="tool-btn" aria-label="{esc(t['lbl_grid'])}">
              <option value="thirds" selected>{esc(t['grid_thirds'])}</option>
              <option value="4x4">{esc(t['grid_4x4'])}</option>
              <option value="golden">{esc(t['grid_golden'])}</option>
              <option value="none">{esc(t['grid_none'])}</option>
            </select>
            <button id="btn-undo" class="tool-btn" type="button">{esc(t['btn_undo'])}</button>
            <button id="btn-reset-crop" class="tool-btn" type="button">{esc(t['btn_reset_crop'])}</button>
            <button id="btn-before-after" class="tool-btn" type="button">{esc(t['btn_before_after'])}</button>
          </div>
        </div>

        <div class="controls-column">
          <div id="panel-rect" {panel_attr('rect')}>
            <h2 class="control-heading">{esc(t['lbl_aspect_ratio'])}</h2>
            <div id="aspect-pills" class="pill-group" style="margin-bottom:10px;">
              <button type="button" class="pill-btn is-active" data-ratio="free">{esc(t['ratio_free'])}</button>
              <button type="button" class="pill-btn" data-ratio="1:1">1:1</button>
              <button type="button" class="pill-btn" data-ratio="16:9">16:9</button>
              <button type="button" class="pill-btn" data-ratio="4:3">4:3</button>
              <button type="button" class="pill-btn" data-ratio="3:2">3:2</button>
              <button type="button" class="pill-btn" data-ratio="4:5">4:5</button>
              <button type="button" class="pill-btn" data-ratio="9:16">9:16</button>
            </div>

            <label class="field-label" for="preset-select">{esc(t['lbl_presets'])}</label>
            <select id="preset-select" class="studio-select" style="margin-bottom:10px;">
              <option value="custom" selected>{esc(t['preset_custom'])}</option>
              <option value="yt-thumb">{esc(t['preset_yt_thumb'])}</option>
              <option value="yt-banner">{esc(t['preset_yt_banner'])}</option>
              <option value="ig-post">{esc(t['preset_ig_post'])}</option>
              <option value="ig-story">{esc(t['preset_ig_story'])}</option>
              <option value="wa-dp">{esc(t['preset_wa_dp'])}</option>
              <option value="linkedin-banner">{esc(t['preset_li_banner'])}</option>
              <option value="x-header">{esc(t['preset_x_header'])}</option>
              <option value="passport-us">{esc(t['preset_us_pass'])}</option>
              <option value="passport-in">{esc(t['preset_in_pass'])}</option>
              <option value="pan-in">{esc(t['preset_in_pan'])}</option>
            </select>

            <div class="grid-4" style="margin-bottom:10px;">
              <div>
                <label class="field-label" for="crop-x">X</label>
                <input id="crop-x" class="studio-input" type="number" min="0" value="0">
              </div>
              <div>
                <label class="field-label" for="crop-y">Y</label>
                <input id="crop-y" class="studio-input" type="number" min="0" value="0">
              </div>
              <div>
                <label class="field-label" for="crop-w">{esc(t['lbl_w'])}</label>
                <input id="crop-w" class="studio-input" type="number" min="8" value="0">
              </div>
              <div>
                <label class="field-label" for="crop-h">{esc(t['lbl_h'])}</label>
                <input id="crop-h" class="studio-input" type="number" min="8" value="0">
              </div>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
              <button id="btn-lock-ratio" class="pill-btn" type="button" aria-pressed="false">{esc(t['btn_lock_ratio'])}</button>
            </div>

            <label class="checkbox-row" for="chk-nocrop-pad">
              <input id="chk-nocrop-pad" type="checkbox">
              <span>{esc(t['lbl_nocrop_pad'])}</span>
            </label>
            <label class="field-label" for="nocrop-bg-select" style="margin-top:6px;">{esc(t['lbl_pad_bg'])}</label>
            <select id="nocrop-bg-select" class="studio-select">
              <option value="transparent" selected>{esc(t['bg_transparent'])}</option>
              <option value="white">{esc(t['bg_white'])}</option>
              <option value="black">{esc(t['bg_black'])}</option>
              <option value="blur">{esc(t['bg_blur'])}</option>
            </select>
          </div>

          <div id="panel-circle" {panel_attr('circle')}>
            <h2 class="control-heading">{esc(t['lbl_shape'])}</h2>
            <div id="shape-pills" class="pill-group" style="margin-bottom:10px;">
              <button type="button" class="pill-btn is-active" data-shape="circle">{esc(t['shape_circle'])}</button>
              <button type="button" class="pill-btn" data-shape="oval">{esc(t['shape_oval'])}</button>
              <button type="button" class="pill-btn" data-shape="rounded">{esc(t['shape_rounded'])}</button>
              <button type="button" class="pill-btn" data-shape="star">{esc(t['shape_star'])}</button>
              <button type="button" class="pill-btn" data-shape="heart">{esc(t['shape_heart'])}</button>
              <button type="button" class="pill-btn" data-shape="hexagon">{esc(t['shape_hexagon'])}</button>
            </div>

            <label class="field-label">{esc(t['lbl_shape_mode'])}</label>
            <div id="shape-mode-pills" class="pill-group" style="margin-bottom:10px;">
              <button type="button" class="pill-btn is-active" data-shape-mode="crop">{esc(t['mode_crop'])}</button>
              <button type="button" class="pill-btn" data-shape-mode="fit">{esc(t['mode_fit'])}</button>
            </div>

            <div class="grid-2" style="margin-bottom:10px;">
              <div>
                <label class="field-label" for="circle-bg-select">{esc(t['lbl_pad_bg'])}</label>
                <select id="circle-bg-select" class="studio-select">
                  <option value="transparent" selected>{esc(t['bg_transparent'])}</option>
                  <option value="white">{esc(t['bg_white'])}</option>
                  <option value="black">{esc(t['bg_black'])}</option>
                  <option value="solid">{esc(t['bg_solid'])}</option>
                  <option value="gradient">{esc(t['bg_gradient'])}</option>
                  <option value="blur">{esc(t['bg_blur'])}</option>
                </select>
              </div>
              <div>
                <label class="field-label" for="circle-bg-color">{esc(t['bg_solid'])}</label>
                <input id="circle-bg-color" class="color-swatch" type="color" value="#ffffff">
              </div>
            </div>

            <div class="grid-2" style="margin-bottom:10px;">
              <div>
                <label class="field-label" for="circle-border-width">{esc(t['lbl_border_width'])}</label>
                <input id="circle-border-width" class="studio-input" type="range" min="0" max="40" step="1" value="0">
              </div>
              <div>
                <label class="field-label" for="circle-border-color">{esc(t['lbl_border_width'])}</label>
                <input id="circle-border-color" class="color-swatch" type="color" value="#047857">
              </div>
            </div>

            <label class="field-label" for="circle-radius">{esc(t['lbl_corner_radius'])}</label>
            <input id="circle-radius" class="studio-input" type="range" min="4" max="120" step="2" value="40" style="margin-bottom:10px;">

            <label class="field-label">{esc(t['lbl_avatar_size'])}</label>
            <div id="circle-size-pills" class="pill-group">
              <button type="button" class="pill-btn is-active" data-size="orig">{esc(t['opt_orig_px'])}</button>
              <button type="button" class="pill-btn" data-size="320">320</button>
              <button type="button" class="pill-btn" data-size="400">400</button>
              <button type="button" class="pill-btn" data-size="512">512</button>
              <button type="button" class="pill-btn" data-size="1080">1080</button>
            </div>
          </div>

          <div id="panel-screenshot" {panel_attr('screenshot')}>
            <h2 class="control-heading">{esc(t['tab_screenshot'])}</h2>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
              <button id="btn-paste-ss" class="btn-primary" type="button">{esc(t['btn_paste'])}</button>
              <button id="btn-trim-ss" class="btn-secondary" type="button">{esc(t['btn_auto_trim'])}</button>
            </div>

            <label class="field-label">{esc(t['lbl_redact_brush'])}</label>
            <div id="redact-mode-pills" class="pill-group" style="margin-bottom:10px;">
              <button type="button" class="pill-btn is-active" data-redact="none">{esc(t['redact_none'])}</button>
              <button type="button" class="pill-btn" data-redact="blur">{esc(t['redact_blur'])}</button>
              <button type="button" class="pill-btn" data-redact="blackout">{esc(t['redact_blackout'])}</button>
            </div>

            <label class="field-label" for="redact-brush-size">{esc(t['lbl_brush_size'])}</label>
            <input id="redact-brush-size" class="studio-input" type="range" min="10" max="80" step="2" value="24" style="margin-bottom:10px;">

            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
              <label class="checkbox-row" for="chk-ss-shadow">
                <input id="chk-ss-shadow" type="checkbox">
                <span>{esc(t['lbl_ss_shadow'])}</span>
              </label>
              <button id="btn-clear-redact" class="btn-ghost" type="button">{esc(t['btn_clear_redact'])}</button>
            </div>
          </div>

          <div id="panel-batch" {panel_attr('batch')}>
            <h2 class="control-heading">{esc(t['tab_batch'])}</h2>
            <div id="batch-summary">{esc(t['batch_empty'])}</div>

            <div class="grid-2" style="margin-bottom:8px;">
              <div>
                <label class="field-label" for="batch-ratio-select">{esc(t['lbl_batch_ratio'])}</label>
                <select id="batch-ratio-select" class="studio-select">
                  <option value="free">{esc(t['ratio_free'])}</option>
                  <option value="1:1" selected>1:1</option>
                  <option value="16:9">16:9</option>
                  <option value="4:3">4:3</option>
                  <option value="3:2">3:2</option>
                  <option value="4:5">4:5</option>
                  <option value="9:16">9:16</option>
                  <option value="auto-trim">{esc(t['btn_auto_trim'])}</option>
                </select>
              </div>
              <div>
                <label class="field-label" for="batch-shape-select">{esc(t['lbl_batch_shape'])}</label>
                <select id="batch-shape-select" class="studio-select">
                  <option value="rect" selected>Rect</option>
                  <option value="circle">{esc(t['shape_circle'])}</option>
                  <option value="oval">{esc(t['shape_oval'])}</option>
                  <option value="rounded">{esc(t['shape_rounded'])}</option>
                  <option value="star">{esc(t['shape_star'])}</option>
                  <option value="heart">{esc(t['shape_heart'])}</option>
                  <option value="hexagon">{esc(t['shape_hexagon'])}</option>
                </select>
              </div>
            </div>

            <div class="grid-2" style="margin-bottom:10px;">
              <div>
                <label class="field-label" for="batch-out-w">{esc(t['lbl_batch_width'])}</label>
                <input id="batch-out-w" class="studio-input" type="number" min="0" placeholder="{esc(t['opt_orig_px'])}">
              </div>
              <div>
                <label class="field-label" for="batch-prefix">{esc(t['lbl_batch_prefix'])}</label>
                <input id="batch-prefix" class="studio-input" type="text" value="cropped-">
              </div>
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button id="btn-batch-zip" class="btn-primary" type="button" style="flex:1;">{esc(t['btn_batch_zip'])}</button>
              <button id="btn-batch-pdf" class="btn-secondary" type="button">{esc(t['btn_batch_pdf'])}</button>
            </div>
            <div id="batch-list"></div>
          </div>

          <div class="export-card">
            <label class="field-label">{esc(t['lbl_out_format'])}</label>
            <div id="out-format-pills" class="pill-group" style="margin-bottom:10px;">
              <button type="button" class="pill-btn is-active" data-format="png">PNG</button>
              <button type="button" class="pill-btn" data-format="jpeg">JPG</button>
              <button type="button" class="pill-btn" data-format="webp">WebP</button>
              <button type="button" class="pill-btn" data-format="avif">AVIF</button>
              <button type="button" class="pill-btn" data-format="pdf">PDF</button>
            </div>

            <label class="slider-inline" style="width:100%;margin-bottom:6px;">
              <span>{esc(t['lbl_quality'])}</span>
              <input id="out-quality" type="range" min="40" max="100" step="1" value="100">
              <span id="out-quality-val" class="slider-val">100%</span>
            </label>

            <div id="export-meta">{esc(t['sticky_ready'])}</div>

            <div class="export-actions">
              <button id="btn-copy-clipboard" class="btn-secondary" type="button">{esc(t['btn_copy_clip'])}</button>
              <button id="btn-download" class="btn-solar" type="button">{esc(t['btn_download'])}</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div id="mobile-sticky-bar">
      <span id="sticky-info">{esc(t['sticky_ready'])}</span>
      <button id="sticky-dl-btn" class="btn-solar" type="button">{esc(t['sticky_dl'])}</button>
    </div>
    <div id="toast" role="status" aria-live="polite" hidden></div>"""


def quick_howto_html(h2, s1_t, s1_p, s2_t, s2_p, s3_t, s3_p):
    return f"""    <section id="quick-howto">
      <h2>{esc(h2)}</h2>
      <div class="steps-grid">
        <div class="step-box">
          <span class="step-num">{esc(s1_t)}</span>
          <p>{esc(s1_p)}</p>
        </div>
        <div class="step-box">
          <span class="step-num">{esc(s2_t)}</span>
          <p>{esc(s2_p)}</p>
        </div>
        <div class="step-box">
          <span class="step-num">{esc(s3_t)}</span>
          <p>{esc(s3_p)}</p>
        </div>
      </div>
    </section>"""


def tool_graph_jsonld(page_url, title, desc, faqs, steps, crumbs):
    graph = [
        {
            "@type": "WebSite",
            "@id": f"{BASE}/#website",
            "url": f"{BASE}/",
            "name": BRAND_NAME,
            "publisher": {"@type": "Person", "name": "Akshay Pimple", "url": "https://akshaypimple8805.github.io/"},
        },
        {
            "@type": "WebPage",
            "@id": f"{page_url}#webpage",
            "url": page_url,
            "name": title,
            "description": desc,
            "dateModified": LAST_UPDATED_ISO,
            "isPartOf": {"@id": f"{BASE}/#website"},
        },
        {
            "@type": "WebApplication",
            "name": BRAND_NAME,
            "url": page_url,
            "applicationCategory": "MultimediaApplication",
            "operatingSystem": "Any",
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
            "featureList": [
                "Freeform and aspect-locked rectangular image cropping",
                "Transparent PNG circle, oval, rounded, star, heart, and hexagon clipping",
                "Ctrl+V screenshot pasting with Pixel Blur and Solid Blackout redaction",
                "No-Crop square padding and Auto-Trim solid border detection",
                "20-image batch cropping to local PKZIP and multi-page PDF",
            ],
        },
        {
            "@type": "HowTo",
            "name": title,
            "step": [
                {"@type": "HowToStep", "position": i + 1, "name": s_title, "text": s_text}
                for i, (s_title, s_text) in enumerate(steps)
            ],
        },
        {
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": i + 1, "name": name, "item": url}
                for i, (name, url) in enumerate(crumbs)
            ],
        },
        {
            "@type": "FAQPage",
            "mainEntity": [
                {
                    "@type": "Question",
                    "name": q,
                    "acceptedAnswer": {"@type": "Answer", "text": a},
                }
                for q, a in faqs
            ],
        },
    ]
    return json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False).replace("</", "<\\/")


def faq_section_html(h2, faqs):
    items = "\n".join(
        f'      <details class="faq-item"><summary>{esc(q)}</summary><p>{esc(a)}</p></details>'
        for q, a in faqs
    )
    return f"""    <section class="faq-section">
      <h2>{esc(h2)}</h2>
{items}
    </section>"""


def render_home_or_locale(code, dir_attr, t):
    page_url = f"{BASE}/" if code == "en" else f"{BASE}/{code}/"
    faqs = [(t[f"q{i}"], t[f"a{i}"]) for i in range(1, 11)]
    steps = [(t["step1_t"], t["step1_p"]), (t["step2_t"], t["step2_p"]), (t["step3_t"], t["step3_p"])]
    crumbs = [(t["brand_name"], page_url)]
    schema_json = tool_graph_jsonld(page_url, t["title"], t["description"], faqs, steps, crumbs)

    return f"""<!DOCTYPE html>
<html lang="{code}" dir="{dir_attr}" data-theme="day">
<head>
{head_common_html(t['title'], t['description'], page_url, is_multilang=True)}
  <script type="application/ld+json">{schema_json}</script>
</head>
<body>
{header_html(active='home', selected_lang=code, t=t, is_tool=True)}
  <main class="container">
    <section class="hero-section">
      <div class="hero-top">
        <h1>{esc(t['h1'])}</h1>
        <p class="hero-sub">{esc(t['subtitle'])}</p>
      </div>
{studio_shell_html(t, initial_mode='rect')}
    </section>

{quick_howto_html(t['howto_h2'], t['step1_t'], t['step1_p'], t['step2_t'], t['step2_p'], t['step3_t'], t['step3_p'])}

    <section class="trust-grid">
      <div class="trust-card"><h3>{esc(t['trust1_t'])}</h3><p>{esc(t['trust1_p'])}</p></div>
      <div class="trust-card"><h3>{esc(t['trust2_t'])}</h3><p>{esc(t['trust2_p'])}</p></div>
      <div class="trust-card"><h3>{esc(t['trust3_t'])}</h3><p>{esc(t['trust3_p'])}</p></div>
    </section>

    <section class="split-cards-grid">
      <a class="split-card" href="/circle-crop-image/">
        <div><h3>{esc(t['nav_circle'])}</h3><p>{esc(t['card_circle_p'])}</p></div>
        <span class="split-card-cta">{esc(t['card_open'])} &rarr;</span>
      </a>
      <a class="split-card" href="/crop-screenshot/">
        <div><h3>{esc(t['nav_screenshot'])}</h3><p>{esc(t['card_ss_p'])}</p></div>
        <span class="split-card-cta">{esc(t['card_open'])} &rarr;</span>
      </a>
      <a class="split-card" href="/aspect-ratio-cropper/">
        <div><h3>{esc(t['nav_aspect'])}</h3><p>{esc(t['card_aspect_p'])}</p></div>
        <span class="split-card-cta">{esc(t['card_open'])} &rarr;</span>
      </a>
      <a class="split-card" href="/bulk-crop-images/">
        <div><h3>{esc(t['nav_batch'])}</h3><p>{esc(t['card_batch_p'])}</p></div>
        <span class="split-card-cta">{esc(t['card_open'])} &rarr;</span>
      </a>
    </section>

    <article class="article-wrap">
      <p>{esc(t['intro_p'])}</p>

      <h2>{esc(t['art_s1_h2'])}</h2>
      <p>{esc(t['art_s1_p1'])}</p>
      <p>{esc(t['art_s1_p2'])}</p>

      <h2>{esc(t['art_s2_h2'])}</h2>
      <p>{esc(t['art_s2_p1'])}</p>
      <p>{esc(t['art_s2_p2'])}</p>

      <h2>{esc(t['art_s3_h2'])}</h2>
      <p>{esc(t['art_s3_p1'])}</p>
      <p>{esc(t['art_s3_p2'])}</p>

      <h2>{esc(t['art_s4_h2'])}</h2>
      <p>{esc(t['art_s4_p1'])}</p>
      <p>{esc(t['art_s4_p2'])}</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{esc(t['tbl_h_format'])}</th>
              <th>{esc(t['tbl_h_alpha'])}</th>
              <th>{esc(t['tbl_h_comp'])}</th>
              <th>{esc(t['tbl_h_best'])}</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><strong>PNG</strong></td><td>RGBA Alpha</td><td>DEFLATE Lossless</td><td>{esc(t['tbl_png_best'])}</td></tr>
            <tr><td><strong>JPG</strong></td><td>RGB Solid</td><td>DCT 40% - 100%</td><td>{esc(t['tbl_jpg_best'])}</td></tr>
            <tr><td><strong>WebP</strong></td><td>RGBA Alpha</td><td>VP8 / VP8L</td><td>{esc(t['tbl_webp_best'])}</td></tr>
            <tr><td><strong>AVIF</strong></td><td>RGBA Alpha</td><td>AV1 Codec</td><td>{esc(t['tbl_avif_best'])}</td></tr>
            <tr><td><strong>PDF</strong></td><td>PDF 1.4 RGB</td><td>Embedded Stream</td><td>{esc(t['tbl_pdf_best'])}</td></tr>
          </tbody>
        </table>
      </div>

      <h2>{esc(t['art_s5_h2'])}</h2>
      <p>{esc(t['art_s5_p1'])}</p>
      <p>{esc(t['art_s5_p2'])}</p>

      <h2>{esc(t['art_s6_h2'])}</h2>
      <p>{esc(t['art_s6_p1'])}</p>
      <p>{esc(t['art_s6_p2'])}</p>
    </article>

    <div class="author-strip">
      <span>{esc(t['author_bio'])}</span>
      <span>{LAST_UPDATED}</span>
    </div>

{faq_section_html(t['faq_h2'], faqs)}
  </main>
{footer_html(t)}
{i18n_data_html(t)}
  <script src="/js/crop-engine.js?v={ASSET_VER}" defer></script>
  <script src="/js/crop-ui.js?v={ASSET_VER}" defer></script>
  <script>if("serviceWorker"in navigator){{window.addEventListener("load",function(){{navigator.serviceWorker.register("/sw.js").catch(function(){{}});}});}}</script>
</body>
</html>
"""


def render_split_page(spec, en_t):
    slug = spec["slug"]
    page_url = f"{BASE}/{slug}/"
    active_map = {
        "circle-crop-image": "circle",
        "crop-screenshot": "screenshot",
        "aspect-ratio-cropper": "aspect",
        "bulk-crop-images": "batch",
    }
    steps = [
        (spec["step1_t"], spec["step1_p"]),
        (spec["step2_t"], spec["step2_p"]),
        (spec["step3_t"], spec["step3_p"]),
    ]
    crumbs = [(BRAND_NAME, f"{BASE}/"), (spec["h1"], page_url)]
    schema_json = tool_graph_jsonld(page_url, spec["title"], spec["description"], spec["faqs"], steps, crumbs)

    sections_html = []
    for sec in spec["sections"]:
        sections_html.append(f'      <h2>{esc(sec["h2"])}</h2>')
        for p in sec["paragraphs"]:
            sections_html.append(f"      <p>{esc(p)}</p>")
        if "table" in sec:
            tbl = sec["table"]
            ths = "".join(f"<th>{esc(h)}</th>" for h in tbl["headers"])
            trs = "\n".join(
                "            <tr>" + "".join(f"<td>{esc(c)}</td>" for c in row) + "</tr>"
                for row in tbl["rows"]
            )
            sections_html.append(
                f'      <div class="table-wrap">\n        <table>\n          <thead><tr>{ths}</tr></thead>\n          <tbody>\n{trs}\n          </tbody>\n        </table>\n      </div>'
            )

    return f"""<!DOCTYPE html>
<html lang="en" dir="ltr" data-theme="day">
<head>
{head_common_html(spec['title'], spec['description'], page_url, is_multilang=False)}
  <script type="application/ld+json">{schema_json}</script>
</head>
<body>
{header_html(active=active_map[slug], selected_lang='en', t=en_t, is_tool=True)}
  <main class="container">
    <section class="hero-section">
      <div class="hero-top">
        <h1>{esc(spec['h1'])}</h1>
        <p class="hero-sub">{esc(spec['subtitle'])}</p>
      </div>
{studio_shell_html(en_t, initial_mode=spec['initial_mode'])}
    </section>

{quick_howto_html(spec['howto_h2'], spec['step1_t'], spec['step1_p'], spec['step2_t'], spec['step2_p'], spec['step3_t'], spec['step3_p'])}

    <article class="article-wrap">
      <p>{esc(spec['intro_p'])}</p>
{chr(10).join(sections_html)}
    </article>

    <div class="author-strip">
      <span>{esc(en_t['author_bio'])}</span>
      <span>Last updated: {LAST_UPDATED}</span>
    </div>

{faq_section_html(f"Frequently Asked Questions: {en_t[spec['nav_key']]}", spec['faqs'])}
  </main>
{footer_html(en_t)}
{i18n_data_html(en_t)}
  <script src="/js/crop-engine.js?v={ASSET_VER}" defer></script>
  <script src="/js/crop-ui.js?v={ASSET_VER}" defer></script>
  <script>if("serviceWorker"in navigator){{window.addEventListener("load",function(){{navigator.serviceWorker.register("/sw.js").catch(function(){{}});}});}}</script>
</body>
</html>
"""


def render_legal_page(spec, en_t):
    slug = spec["slug"]
    page_url = f"{BASE}/{slug}/"
    graph = []
    if slug == "about":
        graph.append({
            "@type": "AboutPage",
            "name": spec["title"],
            "url": page_url,
            "dateModified": LAST_UPDATED_ISO,
        })
        graph.append({
            "@type": "Person",
            "name": "Akshay Pimple",
            "url": "https://akshaypimple8805.github.io/",
            "sameAs": ["https://github.com/akshaypimple8805", "https://akshaypimple8805.github.io/"],
            "jobTitle": "Independent Software Engineer",
        })
        graph.append({
            "@type": "Organization",
            "name": BRAND_NAME,
            "url": f"{BASE}/",
            "logo": f"{BASE}/assets/img/icon-512.png",
        })
    else:
        graph.append({
            "@type": "WebPage",
            "name": spec["title"],
            "url": page_url,
            "dateModified": LAST_UPDATED_ISO,
        })
    graph.append({
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": BRAND_NAME, "item": f"{BASE}/"},
            {"@type": "ListItem", "position": 2, "name": spec["title"], "item": page_url},
        ],
    })
    schema_json = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False).replace("</", "<\\/")

    contact_script = ""
    if slug == "contact":
        contact_script = f"""  <script>
    (function(){{
      var copyBtn=document.getElementById("btn-copy-email");
      var copyStat=document.getElementById("copy-email-status");
      if(copyBtn){{
        copyBtn.addEventListener("click",function(){{
          if(navigator.clipboard&&navigator.clipboard.writeText){{
            navigator.clipboard.writeText("{CONTACT_EMAIL}").then(function(){{
              if(copyStat)copyStat.textContent="Copied {CONTACT_EMAIL} to clipboard.";
            }});
          }}
        }});
      }}
      var form=document.getElementById("contact-form");
      var stat=document.getElementById("cf-status");
      if(form){{
        form.addEventListener("submit",function(e){{
          e.preventDefault();
          var n=(document.getElementById("cf-name").value||"").trim();
          var tp=(document.getElementById("cf-topic").value||"Feedback").trim();
          var m=(document.getElementById("cf-msg").value||"").trim();
          var subj=encodeURIComponent("[CropMyImage] "+tp+" from "+n);
          var body=encodeURIComponent("Name: "+n+"\\nTopic: "+tp+"\\n\\n"+m);
          if(stat)stat.textContent="Opening your email client to send to {CONTACT_EMAIL}...";
          window.location.href="mailto:{CONTACT_EMAIL}?subject="+subj+"&body="+body;
        }});
      }}
    }})();
  </script>"""

    return f"""<!DOCTYPE html>
<html lang="en" dir="ltr" data-theme="day">
<head>
{head_common_html(spec['title'], spec['description'], page_url, is_multilang=False)}
  <script type="application/ld+json">{schema_json}</script>
</head>
<body>
{header_html(active=slug, selected_lang='en', t=en_t, is_tool=False)}
  <main class="container legal-main">
{spec['body']}
  </main>
{footer_html(en_t)}
{contact_script}
  <script src="/js/crop-engine.js?v={ASSET_VER}" defer></script>
  <script src="/js/crop-ui.js?v={ASSET_VER}" defer></script>
  <script>if("serviceWorker"in navigator){{window.addEventListener("load",function(){{navigator.serviceWorker.register("/sw.js").catch(function(){{}});}});}}</script>
</body>
</html>
"""


def render_sw_js():
    return f"""const CACHE_NAME = "cropmyimage-{ASSET_VER}";
const PRECACHE = [
  "/",
  "/styles.css?v={ASSET_VER}",
  "/js/crop-engine.js?v={ASSET_VER}",
  "/js/crop-ui.js?v={ASSET_VER}",
  "/manifest.webmanifest"
];

self.addEventListener("install", (event) => {{
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
}});

self.addEventListener("activate", (event) => {{
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
}});

self.addEventListener("fetch", (event) => {{
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isVersionedAsset =
    url.search.includes("v=") ||
    url.pathname.endsWith(".png") ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".ico") ||
    url.pathname.endsWith(".webmanifest");

  if (isVersionedAsset && event.request.mode !== "navigate") {{
    event.respondWith(
      caches.match(event.request).then((cached) => {{
        if (cached) return cached;
        return fetch(event.request).then((res) => {{
          if (res && res.status === 200) {{
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }}
          return res;
        }});
      }})
    );
    return;
  }}

  event.respondWith(
    fetch(event.request)
      .then((res) => {{
        if (res && res.status === 200) {{
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }}
        return res;
      }})
      .catch(() => caches.match(event.request))
  );
}});
"""


def render_root_infra(urls):
    write_file("CNAME", "cropmyimage.maharashtraboardsolutions.net\n")
    write_file("ads.txt", f"google.com, {ADSENSE_PUB}, DIRECT, f08c47fec0942fa0\n")
    write_file(
        "robots.txt",
        "\n".join([
            "User-agent: *",
            "Allow: /",
            "",
            "User-agent: GPTBot",
            "Allow: /",
            "",
            "User-agent: OAI-SearchBot",
            "Allow: /",
            "",
            "User-agent: ChatGPT-User",
            "Allow: /",
            "",
            "User-agent: PerplexityBot",
            "Allow: /",
            "",
            "User-agent: ClaudeBot",
            "Allow: /",
            "",
            "User-agent: Google-Extended",
            "Allow: /",
            "",
            "User-agent: Applebot-Extended",
            "Allow: /",
            "",
            f"Sitemap: {BASE}/sitemap.xml",
            "",
        ]),
    )
    write_file(
        "llms.txt",
        f"""# {BRAND_NAME} ({BASE}/)

> 100% client-side HTML5 Canvas image cropping, transparent circle/shape masking, screenshot clipboard paste & redaction, aspect ratio framing, and batch ZIP/PDF studio.

## Core Tools
- [Crop Image Online Studio]({BASE}/): Rectangular crop, social presets, circle shapes, screenshot redaction, and 20-file batch ZIP in 72 languages.
- [Circle Crop Image Online]({BASE}/circle-crop-image/): Round, oval, rounded square, star, heart, and hexagon transparent PNG cropper with Fit Inside scaling and ring borders.
- [Crop Screenshot Online]({BASE}/crop-screenshot/): Ctrl+V clipboard screenshot capture, Pixel Blur and Solid Blackout redaction, Auto-Trim margins, and Copy PNG.
- [Aspect Ratio Cropper]({BASE}/aspect-ratio-cropper/): Locked 1:1, 16:9, 4:3, 3:2, 4:5, 9:16 ratios, No-Crop square padding, YouTube, Instagram, WhatsApp DP, and 300 DPI passport presets.
- [Bulk Crop Images to ZIP]({BASE}/bulk-crop-images/): Batch crop up to 20 images locally into one ZIP archive or combined multi-page PDF.

## Trust & Legal
- Creator: Akshay Pimple (https://akshaypimple8805.github.io/)
- Contact: {CONTACT_EMAIL}
- Privacy: Zero server image uploads; all pixel processing runs locally inside browser memory.
""",
    )
    write_file("sw.js", render_sw_js())

    sm_entries = []
    for u in urls:
        prio = "1.0" if u == f"{BASE}/" else ("0.9" if any(s in u for s in SPLIT_PAGES) else ("0.4" if any(s in u for s in LEGAL_PAGES) else "0.8"))
        sm_entries.append(f"  <url>\n    <loc>{u}</loc>\n    <lastmod>{LAST_UPDATED_ISO}</lastmod>\n    <priority>{prio}</priority>\n  </url>")
    write_file(
        "sitemap.xml",
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(sm_entries)
        + "\n</urlset>\n",
    )


def main():
    parser = argparse.ArgumentParser(description="Build CropMyImage static site")
    parser.add_argument("--en-only", action="store_true", help="Skip non-English lang/*.json folders even if present")
    args = parser.parse_args()

    en_data = load_json(ROOT / "lang" / "en.json")
    built_urls = []

    home_html = render_home_or_locale("en", "ltr", en_data)
    sanity_check_text(home_html, "index.html", is_html=True)
    write_file("index.html", home_html)
    built_urls.append(f"{BASE}/")

    rendered_locales = 1
    if not args.en_only:
        for code, _, _, is_rtl in LANGUAGES:
            if code == "en":
                continue
            lp = ROOT / "lang" / f"{code}.json"
            if not lp.exists():
                continue
            ldata = load_json(lp)
            merged = dict(en_data)
            merged.update({k: v for k, v in ldata.items() if isinstance(v, str) and v.strip()})
            if any(k not in ldata for k in en_data):
                continue
            dir_attr = "rtl" if (is_rtl or code in RTL_CODES) else "ltr"
            lhtml = render_home_or_locale(code, dir_attr, merged)
            sanity_check_text(lhtml, f"{code}/index.html", is_html=True)
            write_file(f"{code}/index.html", lhtml)
            built_urls.append(f"{BASE}/{code}/")
            rendered_locales += 1

    for slug, spec in SPLIT_PAGES.items():
        shtml = render_split_page(spec, en_data)
        sanity_check_text(shtml, f"{slug}/index.html", is_html=True)
        write_file(f"{slug}/index.html", shtml)
        built_urls.append(f"{BASE}/{slug}/")

    for slug, spec in LEGAL_PAGES.items():
        lhtml = render_legal_page(spec, en_data)
        sanity_check_text(lhtml, f"{slug}/index.html", is_html=True)
        write_file(f"{slug}/index.html", lhtml)
        built_urls.append(f"{BASE}/{slug}/")

    render_root_infra(built_urls)
    print(f"BUILD_SUCCESS locales={rendered_locales} splits={len(SPLIT_PAGES)} legals={len(LEGAL_PAGES)} total_urls={len(built_urls)} asset_ver={ASSET_VER}")


if __name__ == "__main__":
    main()
