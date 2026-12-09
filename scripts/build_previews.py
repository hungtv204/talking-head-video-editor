"""Build complete Preview Suite v3 for Talking-Head Video Editor:

1. Standalone Interactive Preview Studio (examples/preview_studio.html) featuring:
   - All 19 modules (01_orbit -> 19_social_cta) at 30fps
   - 5 Layer Toggles (L0-L4), VN/EN toggle, Color Swatches & Copy JSON
   - 13 Offline Vietnamese Fonts + 8 Curated fontPair Selector
   - Design System Preset Switcher (Studio Default | Excel BĐS #233B50/#DEB975 | Mar2B #181A4A/#4858A7)
   - Theme Mode Toggle (studio_hybrid | brand_strict)
   - 3-Platform Social CTA Switcher (TikTok | Facebook | Instagram) with real avatar & zero fabricated stats
2. 19 effect cards (01_orbit.jpg .. 19_social_cta.jpg) + 3 platform CTA cards
   (19_cta_tiktok.jpg, 19_cta_facebook.jpg, 19_cta_instagram.jpg) + master_catalog_sheet.jpg.
3. Optional 29s showcase MP4 (skipped when --cards-only is passed).
"""

from __future__ import annotations

import argparse
import base64
import json
from pathlib import Path

import cv2
import numpy as np
from playwright.sync_api import sync_playwright

import render_reel

SKILL_ROOT = Path(__file__).resolve().parent.parent
DEMO_DIR = SKILL_ROOT / "examples" / "demo_assets"
PREVIEWS_DIR = SKILL_ROOT / "examples" / "previews"
SAMPLE_AVATAR = SKILL_ROOT / "examples" / "avatar-kenh-mau.png"


def get_avatar_data_url() -> str | None:
    if SAMPLE_AVATAR.exists():
        return "data:image/png;base64," + base64.b64encode(SAMPLE_AVATAR.read_bytes()).decode("ascii")
    return None


def build_interactive_studio_html(poster_png: Path) -> Path:
    out_html = SKILL_ROOT / "examples" / "preview_studio.html"
    mc_pack_path = SKILL_ROOT / "scripts" / "masterclass_fx_pack.js"
    mc_pack_js = mc_pack_path.read_text(encoding="utf-8") if mc_pack_path.exists() else ""
    engine_js = mc_pack_js + "\n" + (SKILL_ROOT / "scripts" / "effects_engine.js").read_text(encoding="utf-8")
    stage_html = (SKILL_ROOT / "resources" / "stage.html").read_text(encoding="utf-8")

    css_start = stage_html.index("<style>") + len("<style>")
    css_end = stage_html.index("</style>")
    stage_css = stage_html[css_start:css_end]

    vig = render_reel.build_vignette_mask(1080, 1920)
    poster_bgr = render_reel.grade_olive_charcoal(cv2.imread(str(poster_png)), vig)
    poster_small = cv2.resize(poster_bgr, (540, 960), interpolation=cv2.INTER_AREA)
    _, buf_bg = cv2.imencode(".jpg", poster_small, [cv2.IMWRITE_JPEG_QUALITY, 90])
    bg_b64 = "data:image/jpeg;base64," + base64.b64encode(buf_bg.tobytes()).decode("ascii")

    subj_rgba = cv2.imread(str(DEMO_DIR / "poster_matte" / "subject_rgba.png"), cv2.IMREAD_UNCHANGED)
    subj_rgba[:, :, :3] = render_reel.grade_olive_charcoal(subj_rgba[:, :, :3], vig)
    subj_small = cv2.resize(subj_rgba, (540, 960), interpolation=cv2.INTER_AREA)
    _, buf_fg = cv2.imencode(".png", subj_small)
    fg_b64 = "data:image/png;base64," + base64.b64encode(buf_fg.tobytes()).decode("ascii")

    contour_data = json.loads((DEMO_DIR / "poster_matte" / "poster_contour.json").read_text(encoding="utf-8"))
    contour_json = json.dumps(contour_data["contour"], separators=(",", ":"))
    avatar_b64 = get_avatar_data_url() or ""

    presets = {
        "studio": {
            "label": "Studio Default (#F8E479)",
            "primary": "#101211",
            "accent": "#F8E479",
            "accentGlow": "#C8CE71",
            "onAccent": "#111210",
            "fontDisplay": "Be Vietnam Pro",
            "fontBody": "Be Vietnam Pro",
            "channelName": "David Trần • Mar2B",
            "signature": "AI Marketing & Automation cho B2B SME",
            "keyword": "STUDIO",
        },
        "excel_bds": {
            "label": "Excel BĐS — Góc Nhìn Mua Nhà (#233B50 / #DEB975)",
            "primary": "#233B50",
            "accent": "#DEB975",
            "accentGlow": "#E7CD9C",
            "onAccent": "#111210",
            "fontDisplay": "Be Vietnam Pro",
            "fontBody": "Be Vietnam Pro",
            "channelName": "Góc Nhìn Mua Nhà",
            "signature": "Xem kỹ trước khi chọn nhà.",
            "keyword": "Bình luận tuyến anh chị muốn kiểm tra.",
        },
        "mar2b": {
            "label": "Mar2B Brand (#181A4A / #4858A7)",
            "primary": "#181A4A",
            "accent": "#4858A7",
            "accentGlow": "#A8B4DC",
            "onAccent": "#FFFFFF",
            "fontDisplay": "Be Vietnam Pro",
            "fontBody": "Be Vietnam Pro",
            "channelName": "Mar2B Co., Ltd",
            "signature": "Hệ thống AI-First Marketing cho doanh nghiệp B2B.",
            "keyword": "MAR2B",
        },
    }

    swatches = [
        ("Studio Yellow", "#F8E479"),
        ("Chart Glow", "#C8CE71"),
        ("BĐS Primary", "#233B50"),
        ("BĐS Accent", "#DEB975"),
        ("Mar2B Navy", "#181A4A"),
        ("Mar2B Blue", "#4858A7"),
        ("TikTok Pink", "#FE2C55"),
        ("FB Blue", "#1877F2"),
        ("UI Cream", "#EDEEE2"),
        ("Desk Stone", "#D7D8CE"),
        ("Paper Grid", "#A3A29B"),
        ("Highlighter", "#F5E85B"),
    ]

    html_doc = f"""<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Talking-Head Video Editor — Interactive Preview Studio v3</title>
<link rel="stylesheet" href="../assets/fonts/fonts.css" />
<style>
{stage_css}
  html, body {{ width: 100%; height: 100%; margin: 0; background: #0B0D0C; color: #F1F2EE; overflow: hidden; font-family: "Be Vietnam Pro", system-ui, sans-serif; }}
  .studio-app {{ display: grid; grid-template-columns: 310px 1fr 375px; width: 100vw; height: 100vh; }}
  .sidebar {{ background: #111412; border-right: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; overflow: hidden; }}
  .brand-top {{ padding: 18px 18px 14px; border-bottom: 1px solid rgba(255,255,255,0.08); }}
  .brand-top h1 {{ font-size: 16px; font-weight: 800; color: #F8E479; letter-spacing: -0.02em; }}
  .brand-top p {{ font-size: 12px; color: rgba(255,255,255,0.58); margin-top: 4px; }}
  .search-inp {{ width: 100%; margin-top: 10px; padding: 8px 12px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.12); background: #191D1A; color: #fff; font-size: 12px; outline: none; }}
  .fx-list {{ flex: 1; overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 4px; }}
  .fx-item {{
    display: flex; align-items: center; gap: 10px; padding: 9px 11px; border-radius: 10px;
    cursor: pointer; border: 1px solid transparent; transition: background 0.15s;
  }}
  .fx-item:hover {{ background: rgba(255,255,255,0.05); }}
  .fx-item.active {{ background: rgba(248,228,121,0.14); border-color: rgba(248,228,121,0.45); }}
  .fx-num {{ font-size: 11px; font-weight: 800; color: #F8E479; min-width: 52px; font-variant-numeric: tabular-nums; }}
  .fx-name {{ font-size: 13px; font-weight: 700; color: #fff; }}
  .fx-sub {{ font-size: 11px; color: rgba(255,255,255,0.52); }}
  .pack-tabs {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; margin-top: 8px; }}
  .pack-tab {{ padding: 5px 6px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.12); background: #191D1A; color: rgba(255,255,255,0.72); font-size: 11px; font-weight: 700; cursor: pointer; text-align: center; }}
  .pack-tab.is-active {{ background: rgba(248,228,121,0.18); color: #F8E479; border-color: rgba(248,228,121,0.5); }}

  .center-pane {{ display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 14px; gap: 12px; background: radial-gradient(circle at 50% 35%, #191E1B, #090B0A); }}
  .phone-viewport {{
    position: relative; height: calc(100vh - 118px); aspect-ratio: 9 / 16; border-radius: 22px; overflow: hidden;
    border: 2px solid rgba(255,255,255,0.14); box-shadow: 0 28px 80px rgba(0,0,0,0.75);
    background-color: #1f2421;
    background-image: linear-gradient(45deg, #2b312d 25%, transparent 25%), linear-gradient(-45deg, #2b312d 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #2b312d 75%), linear-gradient(-45deg, transparent 75%, #2b312d 75%);
    background-size: 24px 24px; background-position: 0 0, 0 12px, 12px -12px, -12px 0;
  }}
  #stage-scale-box {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; transform-origin: top left; }}
  .transport {{ display: flex; align-items: center; gap: 10px; background: #141816; border: 1px solid rgba(255,255,255,0.1); padding: 9px 14px; border-radius: 14px; width: min(560px, 95%); }}
  .btn {{ padding: 7px 12px; border-radius: 9px; border: 1px solid rgba(255,255,255,0.14); background: #1E2421; color: #fff; font-size: 12px; font-weight: 700; cursor: pointer; }}
  .btn.primary {{ background: #F8E479; color: #111; border-color: #F8E479; }}
  .btn.is-active {{ background: #DEB975; color: #111; border-color: #DEB975; }}
  .scrubber {{ flex: 1; accent-color: #F8E479; cursor: pointer; }}
  .sel-inp {{ width: 100%; padding: 8px 10px; border-radius: 9px; border: 1px solid rgba(255,255,255,0.14); background: #1E2421; color: #fff; font-size: 12px; margin-bottom: 8px; }}
  .seg-row {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }}
  .seg-2 {{ display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; margin-top: 6px; }}

  .inspector {{ background: #111412; border-left: 1px solid rgba(255,255,255,0.08); padding: 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 14px; }}
  .card {{ background: #171B19; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 13px; }}
  .card h2 {{ font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #F8E479; margin-bottom: 9px; }}
  .layer-toggles {{ display: flex; flex-direction: column; gap: 6px; }}
  .lt-row {{ display: flex; align-items: center; justify-content: space-between; font-size: 12px; padding: 6px 9px; border-radius: 8px; background: rgba(255,255,255,0.03); cursor: pointer; }}
  .lt-row input {{ accent-color: #F8E479; }}
  .spec-line {{ font-size: 12px; color: rgba(255,255,255,0.78); line-height: 1.48; margin-bottom: 5px; }}
  .swatches {{ display: grid; grid-template-columns: repeat(2, 1fr); gap: 7px; }}
  .swatch {{ display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-radius: 8px; background: #1D221F; cursor: pointer; border: 1px solid rgba(255,255,255,0.06); }}
  .swatch:hover {{ border-color: #F8E479; }}
  .sw-box {{ width: 20px; height: 20px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.2); flex-shrink: 0; }}
  .sw-meta {{ font-size: 11px; line-height: 1.2; }}
  .sw-meta b {{ display: block; color: #fff; }}
  .sw-meta span {{ color: rgba(255,255,255,0.55); font-family: monospace; }}
  pre.json-box {{ background: #0B0D0C; padding: 10px; border-radius: 10px; font-size: 11px; color: #D5E8B8; overflow-x: auto; max-height: 165px; margin-top: 8px; }}
  .toast {{ position: fixed; bottom: 20px; right: 20px; background: #F8E479; color: #111; font-size: 12px; font-weight: 800; padding: 8px 14px; border-radius: 999px; opacity: 0; transition: opacity 0.2s; pointer-events: none; }}
  .toast.show {{ opacity: 1; }}
</style>
</head>
<body>
<div class="studio-app">
  <aside class="sidebar">
    <div class="brand-top">
      <h1>Talking-Head Video Editor v1.2</h1>
      <p>45 Effects (19 Core + 26 Masterclass) · 13 Fonts · 8 fontPairs</p>
      <input id="fx-search" class="search-inp" placeholder="Tìm hiệu ứng (orbit, banknote, dial...)" />
      <div class="pack-tabs" id="pack-tabs">
        <button class="pack-tab is-active" data-pack="all">Tất cả (45)</button>
        <button class="pack-tab" data-pack="core">Core (19)</button>
        <button class="pack-tab" data-pack="masterclass">Master (26)</button>
      </div>
    </div>
    <div id="fx-list" class="fx-list"></div>
  </aside>

  <main class="center-pane">
    <div id="phone-viewport" class="phone-viewport">
      <div id="stage-scale-box">
        <div id="stage-root">
          <canvas id="c-l0" class="layer-canvas" width="1080" height="1920"></canvas>
          <canvas id="c-l1" class="layer-canvas" width="1080" height="1920"></canvas>
          <div id="dom-l1" class="layer-dom"></div>
          <canvas id="c-l2" class="layer-canvas" width="1080" height="1920"></canvas>
          <div id="dom-l3" class="layer-dom"></div>
          <div id="dom-l4" class="layer-dom"></div>
        </div>
      </div>
    </div>
    <div class="transport">
      <button id="btn-play" class="btn primary">Pause</button>
      <input id="scrubber" class="scrubber" type="range" min="0" max="100" value="55" />
      <span id="pct-lbl" style="font-size:12px; min-width:38px; font-variant-numeric:tabular-nums">55%</span>
      <button id="btn-lang" class="btn">VN Song ngữ</button>
    </div>
  </main>

  <aside class="inspector">
    <div class="card">
      <h2 id="insp-title">01/17 • orbit</h2>
      <div id="insp-desc" class="spec-line"></div>
      <div id="insp-tech" class="spec-line" style="color:#F8E479"></div>
    </div>

    <div class="card">
      <h2>Design System & Social CTA (Real Brand)</h2>
      <select id="ds-select" class="sel-inp">
        <option value="studio">Studio Default (#F8E479)</option>
        <option value="excel_bds">Excel BĐS — Góc Nhìn Mua Nhà (#233B50 / #DEB975)</option>
        <option value="mar2b">Mar2B Brand (#181A4A / #4858A7)</option>
      </select>
      <select id="font-pair-select" class="sel-inp">
        <option value="">fontPair: Mặc định Preset</option>
      </select>
      <div class="seg-2">
        <button class="btn is-active" data-tmode="studio_hybrid">studio_hybrid</button>
        <button class="btn" data-tmode="brand_strict">brand_strict</button>
      </div>
      <div class="seg-row" style="margin-top:8px">
        <button class="btn is-active" data-cta="tiktok">TikTok</button>
        <button class="btn" data-cta="facebook">Facebook</button>
        <button class="btn" data-cta="instagram">Instagram</button>
      </div>
    </div>

    <div class="card">
      <h2>5-Layer Rotoscope Inspector</h2>
      <div class="layer-toggles">
        <label class="lt-row"><span><b>L0</b> Nền / Graded Plate</span><input type="checkbox" data-layer="L0" checked /></label>
        <label class="lt-row"><span><b>L1</b> Hiệu ứng sau lưng</span><input type="checkbox" data-layer="L1" checked /></label>
        <label class="lt-row"><span><b>L2</b> Chủ thể tách nền (RVM)</span><input type="checkbox" data-layer="L2" checked /></label>
        <label class="lt-row"><span><b>L3</b> Props / Khung tiền cảnh</span><input type="checkbox" data-layer="L3" checked /></label>
        <label class="lt-row"><span><b>L4</b> Typography & Captions</span><input type="checkbox" data-layer="L4" checked /></label>
      </div>
    </div>

    <div class="card">
      <h2>Design Color Palette (Click to Copy)</h2>
      <div id="swatches" class="swatches"></div>
    </div>

    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:center">
        <h2 style="margin:0">Timeline JSON</h2>
        <button id="btn-copy-json" class="btn">Copy JSON</button>
      </div>
      <pre id="json-box" class="json-box"></pre>
    </div>
  </aside>
</div>
<div id="toast" class="toast">Copied!</div>

<script>
{engine_js}
</script>
<script>
  const BG_DATA = "{bg_b64}";
  const FG_DATA = "{fg_b64}";
  const AVATAR_DATA = "{avatar_b64}";
  const POSTER_CONTOUR = {contour_json};
  const PRESETS = {json.dumps(presets, ensure_ascii=False)};
  const SWATCHES = {json.dumps(swatches)};

  const ctxObj = {{
    stageRoot: document.getElementById("stage-root"),
    cL0: document.getElementById("c-l0"),
    cL1: document.getElementById("c-l1"),
    cL2: document.getElementById("c-l2"),
    domL1: document.getElementById("dom-l1"),
    domL3: document.getElementById("dom-l3"),
    domL4: document.getElementById("dom-l4")
  }};

  const state = {{
    effectId: "01_orbit",
    progress: 0.55,
    frameIndex: 25,
    playing: true,
    lang: "vi",
    packFilter: "all",
    presetKey: "studio",
    fontPair: "",
    themeMode: "studio_hybrid",
    ctaPlatform: "tiktok",
    layers: {{ L0: true, L1: true, L2: true, L3: true, L4: true }},
    bgImage: null,
    subjectRgbaCanvasOrImg: null,
    contour: POSTER_CONTOUR
  }};

  function currentDesignSystem() {{
    const p = PRESETS[state.presetKey] || PRESETS.studio;
    const ds = {{
      themeMode: state.themeMode,
      primary: p.primary,
      accent: p.accent,
      accentGlow: p.accentGlow,
      onAccent: p.onAccent,
      fontDisplay: p.fontDisplay,
      fontBody: p.fontBody
    }};
    const pairs = window.ReelsEffectsEngine.FONT_PAIRS || {{}};
    if (state.fontPair && pairs[state.fontPair]) {{
      ds.fontPair = state.fontPair;
      ds.fontDisplay = pairs[state.fontPair].display;
      ds.fontBody = pairs[state.fontPair].body;
      ds.fontSerif = pairs[state.fontPair].serif;
      ds.fontImpact = pairs[state.fontPair].impact;
    }}
    return ds;
  }}

  function currentPropsOverride() {{
    if (state.effectId !== "19_social_cta") return {{}};
    const p = PRESETS[state.presetKey] || PRESETS.studio;
    return {{
      platform: state.ctaPlatform,
      name: p.channelName,
      bio1: p.signature,
      keyword: p.keyword,
      avatarUrl: AVATAR_DATA || null,
      posts: null, followers: null, following: null, likes: null
    }};
  }}

  function showToast(msg) {{
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 1300);
  }}

  function fitStage() {{
    const vp = document.getElementById("phone-viewport");
    const box = document.getElementById("stage-scale-box");
    box.style.transform = `scale(${{vp.clientHeight / 1920}})`;
  }}
  window.addEventListener("resize", fitStage);

  function renderInspector() {{
    const meta = window.ReelsEffectsEngine.CATALOG.find((c) => c.id === state.effectId);
    if (!meta) return;
    document.getElementById("insp-title").textContent = `${{meta.counter}} • ${{meta.name}} — ${{state.lang === "vi" ? meta.titleVi : meta.titleEn}}`;
    document.getElementById("insp-desc").textContent = state.lang === "vi" ? meta.descVi : meta.descEn;
    document.getElementById("insp-tech").textContent = `Layers: ${{meta.layers.join(" + ")}}  |  Motion: ${{meta.easing}}  |  SFX: ${{meta.sfx.join(", ") || "none"}}`;
    const sampleJson = {{
      start: 0.0, end: 1.4,
      effectId: meta.id, counter: meta.counter, label: meta.name, sfx: meta.sfx,
      designSystem: currentDesignSystem(),
      props: Object.assign({{}}, meta.defaultProps[state.lang], currentPropsOverride())
    }};
    document.getElementById("json-box").textContent = JSON.stringify(sampleJson, null, 2);
  }}

  function renderSidebar(filterText = "") {{
    const list = document.getElementById("fx-list");
    const q = filterText.trim().toLowerCase();
    list.innerHTML = "";
    window.ReelsEffectsEngine.CATALOG.filter((m) => {{
      if (state.packFilter !== "all" && (m.pack || "core") !== state.packFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.titleVi.toLowerCase().includes(q) ||
        m.titleEn.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q)
      );
    }}).forEach((m) => {{
      const el = document.createElement("div");
      el.className = "fx-item" + (m.id === state.effectId ? " active" : "");
      el.innerHTML = `<span class="fx-num">${{m.counter}}</span><div><div class="fx-name">${{m.name}}</div><div class="fx-sub">${{state.lang === "vi" ? m.titleVi : m.titleEn}}</div></div>`;
      el.onclick = () => {{
        state.effectId = m.id;
        state.progress = m.pack === "masterclass" ? (m.peakProgress || 0.65) : 0.0;
        state.frameIndex = Math.round(state.progress * 45);
        renderSidebar(document.getElementById("fx-search").value);
        renderInspector();
        drawNow();
      }};
      list.appendChild(el);
    }});
  }}

  function drawNow() {{
    if (!state.bgImage || !state.subjectRgbaCanvasOrImg) return;
    const meta = window.ReelsEffectsEngine.CATALOG.find((c) => c.id === state.effectId);
    const isCore = !meta || (meta.pack || "core") === "core";
    const hookIdx = parseInt(state.effectId.slice(0, 2), 10);
    window.ReelsEffectsEngine.renderFrame(ctxObj, {{
      ...state,
      designSystem: currentDesignSystem(),
      props: currentPropsOverride(),
      showHookHeader: isCore && hookIdx >= 1 && hookIdx <= 8,
      showEffectLabel: isCore && hookIdx >= 1 && hookIdx <= 17
    }});
    const pct = Math.round(state.progress * 100);
    document.getElementById("scrubber").value = pct;
    document.getElementById("pct-lbl").textContent = pct + "%";
  }}

  const swWrap = document.getElementById("swatches");
  SWATCHES.forEach(([name, hex]) => {{
    const d = document.createElement("div");
    d.className = "swatch";
    d.innerHTML = `<span class="sw-box" style="background:${{hex}}"></span><div class="sw-meta"><b>${{name}}</b><span>${{hex}}</span></div>`;
    d.onclick = () => {{ navigator.clipboard?.writeText(hex); showToast(`Copied ${{hex}}`); }};
    swWrap.appendChild(d);
  }});

  document.getElementById("fx-search").addEventListener("input", (e) => renderSidebar(e.target.value));
  document.querySelectorAll("[data-pack]").forEach((btn) => {{
    btn.onclick = () => {{
      state.packFilter = btn.dataset.pack;
      document.querySelectorAll("[data-pack]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderSidebar(document.getElementById("fx-search").value);
    }};
  }});
  document.getElementById("btn-play").onclick = () => {{
    state.playing = !state.playing;
    document.getElementById("btn-play").textContent = state.playing ? "Pause" : "Play";
  }};
  document.getElementById("btn-lang").onclick = () => {{
    state.lang = state.lang === "vi" ? "en" : "vi";
    document.getElementById("btn-lang").textContent = state.lang === "vi" ? "VN Song ngữ" : "Original EN";
    renderSidebar(document.getElementById("fx-search").value);
    renderInspector();
    drawNow();
  }};
  const fpSel = document.getElementById("font-pair-select");
  const allPairs = window.ReelsEffectsEngine.FONT_PAIRS || {{}};
  Object.keys(allPairs).forEach((k) => {{
    const opt = document.createElement("option");
    opt.value = k;
    opt.textContent = `${{k}} (${{allPairs[k].display}} + ${{allPairs[k].body}})`;
    fpSel.appendChild(opt);
  }});
  fpSel.addEventListener("change", (e) => {{
    state.fontPair = e.target.value;
    renderInspector();
    drawNow();
  }});

  document.getElementById("ds-select").addEventListener("change", (e) => {{
    state.presetKey = e.target.value;
    renderInspector();
    drawNow();
  }});
  document.querySelectorAll("[data-tmode]").forEach((btn) => {{
    btn.onclick = () => {{
      state.themeMode = btn.dataset.tmode;
      document.querySelectorAll("[data-tmode]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderInspector();
      drawNow();
    }};
  }});
  document.querySelectorAll("[data-cta]").forEach((btn) => {{
    btn.onclick = () => {{
      state.ctaPlatform = btn.dataset.cta;
      document.querySelectorAll("[data-cta]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderInspector();
      drawNow();
    }};
  }});
  document.getElementById("scrubber").addEventListener("input", (e) => {{
    state.playing = false;
    document.getElementById("btn-play").textContent = "Play";
    state.progress = Number(e.target.value) / 100;
    state.frameIndex = Math.round(state.progress * 45);
    drawNow();
  }});
  document.querySelectorAll("[data-layer]").forEach((chk) => {{
    chk.addEventListener("change", (e) => {{
      state.layers[e.target.dataset.layer] = e.target.checked;
      drawNow();
    }});
  }});
  document.getElementById("btn-copy-json").onclick = () => {{
    navigator.clipboard?.writeText(document.getElementById("json-box").textContent);
    showToast("Copied Effect JSON!");
  }};

  window.StudioAPI = {{
    selectEffect(id, progress = 0.72) {{
      state.playing = false;
      document.getElementById("btn-play").textContent = "Play";
      state.effectId = id;
      state.progress = progress;
      state.frameIndex = Math.round(progress * 45);
      renderSidebar();
      renderInspector();
      drawNow();
    }},
    setPreset(key, mode = "studio_hybrid") {{
      state.presetKey = key;
      state.themeMode = mode;
      document.getElementById("ds-select").value = key;
      document.querySelectorAll("[data-tmode]").forEach((b) => b.classList.toggle("is-active", b.dataset.tmode === mode));
      renderInspector();
      drawNow();
    }},
    setFontPair(fp) {{
      state.fontPair = fp || "";
      document.getElementById("font-pair-select").value = state.fontPair;
      renderInspector();
      drawNow();
    }},
    setCtaPlatform(plat) {{
      state.ctaPlatform = plat;
      document.querySelectorAll("[data-cta]").forEach((b) => b.classList.toggle("is-active", b.dataset.cta === plat));
      renderInspector();
      drawNow();
    }},
    setLayer(layer, val) {{
      state.layers[layer] = val;
      const el = document.querySelector(`[data-layer="${{layer}}"]`);
      if (el) el.checked = val;
      drawNow();
    }},
    setLang(l) {{
      state.lang = l;
      renderSidebar(document.getElementById("fx-search").value);
      renderInspector();
      drawNow();
    }},
    setPackFilter(pack) {{
      state.packFilter = pack || "all";
      document.querySelectorAll("[data-pack]").forEach((b) => b.classList.toggle("is-active", b.dataset.pack === state.packFilter));
      renderSidebar(document.getElementById("fx-search").value);
    }}
  }};

  let lastTs = 0;
  function tick(ts) {{
    if (!lastTs) lastTs = ts;
    const dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (state.playing) {{
      state.progress = (state.progress + dt * 0.55) % 1.0;
      state.frameIndex = Math.round(state.progress * 45);
      drawNow();
    }}
    requestAnimationFrame(tick);
  }}

  function applyUrlParams() {{
    const rawHash = window.location.hash ? window.location.hash.replace(/^#/, "") : "";
    const qs = window.location.search || (rawHash.includes("=") ? "?" + rawHash : "");
    if (!qs) return;
    const params = new URLSearchParams(qs);
    const packParam = params.get("pack");
    if (packParam && ["all", "core", "masterclass"].includes(packParam)) {{
      state.packFilter = packParam;
      document.querySelectorAll("[data-pack]").forEach((b) => b.classList.toggle("is-active", b.dataset.pack === state.packFilter));
    }}
    const fpParam = params.get("fontPair") || params.get("fontpair");
    if (fpParam && (window.ReelsEffectsEngine.FONT_PAIRS || {{}})[fpParam]) {{
      state.fontPair = fpParam;
      document.getElementById("font-pair-select").value = fpParam;
    }}
    const ctaParam = params.get("cta");
    if (ctaParam && ["tiktok", "facebook", "instagram"].includes(ctaParam.toLowerCase())) {{
      state.ctaPlatform = ctaParam.toLowerCase();
      document.querySelectorAll("[data-cta]").forEach((b) => b.classList.toggle("is-active", b.dataset.cta === state.ctaPlatform));
    }}
    const fxParam = params.get("fx");
    if (fxParam) {{
      const found = (window.ReelsEffectsEngine.CATALOG || []).find(
        (m) => m.id === fxParam || m.alias === fxParam
      );
      if (found) {{
        state.effectId = found.id;
        state.progress = 0.0;
        state.frameIndex = 0;
        if (!packParam && state.packFilter !== "all") {{
          state.packFilter = "all";
          document.querySelectorAll("[data-pack]").forEach((b) => b.classList.toggle("is-active", b.dataset.pack === "all"));
        }}
      }}
    }}
  }}

  Promise.all([
    new Promise((r) => {{ const i = new Image(); i.onload = () => r(i); i.src = BG_DATA; }}),
    new Promise((r) => {{ const i = new Image(); i.onload = () => r(i); i.src = FG_DATA; }})
  ]).then(([bg, fg]) => {{
    state.bgImage = bg;
    state.subjectRgbaCanvasOrImg = fg;
    applyUrlParams();
    fitStage();
    renderSidebar();
    const activeEl = document.querySelector(".fx-item.active");
    if (activeEl) activeEl.scrollIntoView({{ block: "center" }});
    renderInspector();
    drawNow();
    requestAnimationFrame(tick);
  }});
</script>
</body>
</html>
"""
    out_html.write_text(html_doc, encoding="utf-8")
    print(f"[build_previews] Interactive studio v3 saved: {out_html}")
    return out_html


def render_static_previews(poster_png: Path) -> Path:
    PREVIEWS_DIR.mkdir(parents=True, exist_ok=True)
    vig = render_reel.build_vignette_mask(1080, 1920)
    poster_bgr = render_reel.grade_olive_charcoal(cv2.imread(str(poster_png)), vig)
    bg_url = render_reel.bgr_to_data_url(poster_bgr, quality=92)
    subj = cv2.imread(str(DEMO_DIR / "poster_matte" / "subject_rgba.png"), cv2.IMREAD_UNCHANGED)
    subj[:, :, :3] = render_reel.grade_olive_charcoal(subj[:, :, :3], vig)
    fg_url = "data:image/png;base64," + base64.b64encode(cv2.imencode(".png", subj)[1].tobytes()).decode("ascii")
    contour_data = json.loads((DEMO_DIR / "poster_matte" / "poster_contour.json").read_text(encoding="utf-8"))["contour"]
    avatar_url = get_avatar_data_url()

    server, port = render_reel.start_skill_server()
    stage_url = f"http://127.0.0.1:{port}/resources/stage.html"

    peak_p = {
        "01_orbit": 0.42, "02_couch_wall": 0.50, "03_ui_world": 0.78, "04_frame_break": 0.85,
        "05_digital_zoom": 0.85, "06_phone_mockup": 0.85, "07_checklist": 0.85, "08_headline_wall": 0.82,
        "09_zoom_through_cut": 0.34, "10_chart_grow": 0.88, "11_pull_back_reveal": 0.82,
        "12_green_screen": 0.85, "13_paper_cut": 0.65, "14_doodle_boil": 0.60, "15_vertigo": 0.80,
        "16_cover_story": 0.88, "17_glass_type": 0.85, "18_kinetic_captions": 0.50, "19_social_cta": 0.56,
    }
    catalog_ids = list(peak_p.keys())

    tiles: list[np.ndarray] = []
    with sync_playwright() as pw:
        browser = render_reel.launch_browser(pw)
        page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
        page.goto(stage_url, wait_until="networkidle")
        page.evaluate("() => document.fonts.ready")

        for idx, eid in enumerate(catalog_ids):
            num = idx + 1
            p = peak_p[eid]
            props = {}
            if eid == "19_social_cta":
                props = {
                    "platform": "tiktok",
                    "name": "Góc Nhìn Mua Nhà",
                    "handle": "goc.nhin.mua.nha",
                    "bio1": "Xem kỹ trước khi chọn nhà.",
                    "keyword": "Bình luận tuyến anh chị muốn kiểm tra.",
                    "avatarUrl": avatar_url,
                    "zeroFabrication": True,
                }
            payload = {
                "bgUrl": bg_url,
                "subjectRgbaUrl": fg_url,
                "contour": contour_data,
                "effectId": eid,
                "progress": p,
                "frameIndex": int(round(p * 45)),
                "lang": "vi",
                "safeMode": "organic",
                "props": props,
                "showHookHeader": 1 <= num <= 8,
                "hookLine1": "17 hiệu ứng video",
                "hookLine2": "AI tự dựng chuẩn studio",
                "showEffectLabel": 1 <= num <= 17,
            }
            page.evaluate("(p) => window.renderStage(p)", payload)
            jpg_bytes = page.screenshot(type="jpeg", quality=92)
            arr = cv2.imdecode(np.frombuffer(jpg_bytes, np.uint8), cv2.IMREAD_COLOR)
            out_card = PREVIEWS_DIR / f"{eid}.jpg"
            cv2.imwrite(str(out_card), cv2.resize(arr, (540, 960), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 90])
            tiles.append(cv2.resize(arr, (270, 480), interpolation=cv2.INTER_AREA))
            print(f"[build_previews] Saved card {out_card.name}")

        # Also render dedicated 3-Platform Social CTA cards using Excel BĐS real Design System (#233B50 / #DEB975)
        bds_ds = {"themeMode": "studio_hybrid", "primary": "#233B50", "accent": "#DEB975", "accentGlow": "#E7CD9C", "onAccent": "#111210"}
        for plat in ("tiktok", "facebook", "instagram"):
            payload = {
                "bgUrl": bg_url,
                "subjectRgbaUrl": fg_url,
                "contour": contour_data,
                "effectId": "19_social_cta",
                "progress": 0.56,
                "frameIndex": 25,
                "lang": "vi",
                "safeMode": "organic",
                "designSystem": bds_ds,
                "showEffectLabel": False,
                "showHookHeader": False,
                "props": {
                    "platform": plat,
                    "name": "Góc Nhìn Mua Nhà",
                    "handle": "goc.nhin.mua.nha",
                    "bio1": "Xem kỹ trước khi chọn nhà.",
                    "keyword": "Bình luận tuyến anh chị muốn kiểm tra.",
                    "avatarUrl": avatar_url,
                    "zeroFabrication": True,
                },
            }
            page.evaluate("(p) => window.renderStage(p)", payload)
            jpg_bytes = page.screenshot(type="jpeg", quality=92)
            arr = cv2.imdecode(np.frombuffer(jpg_bytes, np.uint8), cv2.IMREAD_COLOR)
            out_plat = PREVIEWS_DIR / f"19_cta_{plat}.jpg"
            cv2.imwrite(str(out_plat), cv2.resize(arr, (540, 960), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 90])
            print(f"[build_previews] Saved CTA card {out_plat.name}")

        # Render all 26 Masterclass Pack effects (20_press_front -> 45_checklist_hud)
        mc_items = page.evaluate(
            "() => (window.MasterclassFXPack ? window.MasterclassFXPack.CATALOG.map(e => ({ id: e.id, title: e.titleVi, peak: e.peakProgress })) : [])"
        )
        mc_cards: list[tuple[str, str, Path]] = []
        for fx in mc_items:
            payload = {
                "bgUrl": bg_url,
                "subjectRgbaUrl": fg_url,
                "contour": contour_data,
                "effectId": fx["id"],
                "progress": fx["peak"],
                "frameIndex": int(round(fx["peak"] * 45)),
                "lang": "vi",
                "safeMode": "organic",
                "props": {},
                "showHookHeader": False,
                "showEffectLabel": False,
            }
            page.evaluate("(p) => window.renderStage(p)", payload)
            page.wait_for_timeout(30)
            jpg_bytes = page.screenshot(type="jpeg", quality=92)
            arr = cv2.imdecode(np.frombuffer(jpg_bytes, np.uint8), cv2.IMREAD_COLOR)
            out_mc = PREVIEWS_DIR / f"{fx['id']}.jpg"
            cv2.imwrite(str(out_mc), cv2.resize(arr, (540, 960), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 90])
            mc_cards.append((fx["id"], fx["title"], out_mc))
            print(f"[build_previews] Saved MC card {out_mc.name}")

        browser.close()
    server.shutdown()

    # Compose Masterclass 26-FX Sheet (6 cols x 5 rows) with Pillow for crisp Vietnamese labels
    if mc_cards:
        from PIL import Image, ImageDraw, ImageFont
        cols, rows_mc = 6, 5
        tw, th = 300, 533
        top_b, bot_b = 30, 34
        ch = top_b + th + bot_b
        px, py, hh = 16, 18, 92
        sw, sh = cols * tw + (cols + 1) * px, hh + rows_mc * ch + (rows_mc + 1) * py
        sheet_mc = Image.new("RGB", (sw, sh), (12, 16, 14))
        draw = ImageDraw.Draw(sheet_mc)
        try:
            f_h1 = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", 30)
            f_sub = ImageFont.truetype(r"C:\Windows\Fonts\arial.ttf", 18)
            f_tag = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", 15)
        except Exception:
            f_h1 = f_sub = f_tag = ImageFont.load_default()
        draw.text((px, 18), "TALKING-HEAD VIDEO EDITOR v1.2 — MASTERCLASS 26 FX PACK (20 -> 45)", fill=(244, 241, 234), font=f_h1)
        draw.text((px, 56), "Tích hợp 26 hiệu ứng Masterclass song hành cùng 19 Core FX • RVM ONNX • 13 Font Việt hóa", fill=(248, 228, 121), font=f_sub)
        for idx, (eid, title, img_p) in enumerate(mc_cards):
            r_i, c_i = divmod(idx, cols)
            x = px + c_i * (tw + px)
            y = hh + py + r_i * (ch + py)
            im = Image.open(img_p).resize((tw, th), Image.Resampling.LANCZOS)
            draw.rectangle([x, y, x + tw, y + top_b], fill=(22, 30, 26))
            draw.text((x + 8, y + 6), eid, fill=(248, 228, 121), font=f_tag)
            sheet_mc.paste(im, (x, y + top_b))
            fy = y + top_b + th
            draw.rectangle([x, fy, x + tw, fy + bot_b], fill=(22, 30, 26))
            draw.text((x + 8, fy + 8), title, fill=(244, 241, 234), font=f_tag)
        mc_sheet_path = PREVIEWS_DIR / "master_catalog_sheet_mc26.jpg"
        sheet_mc.save(mc_sheet_path, quality=90)
        print(f"[build_previews] Masterclass 26 sheet saved: {mc_sheet_path}")

    legend = np.full((480, 270, 3), (14, 16, 15), dtype=np.uint8)
    cv2.putText(legend, "17+2 EFFECTS", (24, 195), cv2.FONT_HERSHEY_SIMPLEX, 0.85, (121, 228, 248), 2, cv2.LINE_AA)
    cv2.putText(legend, "IG / TT / FB CTA", (24, 240), cv2.FONT_HERSHEY_SIMPLEX, 0.72, (255, 255, 255), 2, cv2.LINE_AA)
    cv2.putText(legend, "EXCEL + RVM", (24, 280), cv2.FONT_HERSHEY_SIMPLEX, 0.58, (180, 190, 180), 1, cv2.LINE_AA)
    tiles.append(legend)

    rows = [np.hstack(tiles[r * 5 : (r + 1) * 5]) for r in range(4)]
    master_path = PREVIEWS_DIR / "master_catalog_sheet.jpg"
    cv2.imwrite(str(master_path), np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 92])
    print(f"[build_previews] Master catalog sheet saved: {master_path}")
    return master_path


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--cards-only", action="store_true", help="Build preview_studio.html + 22 preview JPGs only")
    args = parser.parse_args()

    poster_png = DEMO_DIR / "demo_clean_poster.png"
    build_interactive_studio_html(poster_png)
    render_static_previews(poster_png)
    if not args.cards_only:
        showcase_mp4 = PREVIEWS_DIR / "showcase_reel_9x16.mp4"
        timeline_json = SKILL_ROOT / "examples" / "timeline_demo_17_effects.json"
        render_reel.render_timeline(timeline_json, showcase_mp4, grade=True, safe_mode="organic")


if __name__ == "__main__":
    main()
