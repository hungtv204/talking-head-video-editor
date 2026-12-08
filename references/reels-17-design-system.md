# Design System Specification (`talking-head-reels-studio`)

Exact visual blueprint reverse-engineered from the reference 17-effect Reels showcase, adapted with full Vietnamese diacritic support using local offline WOFF2 fonts.

---

## 1. 5-Layer Rotoscope Compositing Stack

```
L4 (z: 40)  Global Typography & Transitions
            ├─ Hook Header ("17 video effects / claude can create")
            ├─ Effect Counter ("01/17") + Effect Title ("orbit")
            ├─ Kinetic Captions (Gaussian blur-in/out 2-tier)
            └─ Whip-Zoom Blur Overlay (09_zoom_through_cut)
───────────────────────────────────────────────────────────────────
L3 (z: 30)  Foreground Props & Frames
            ├─ Orbit front arc cards (z >= 0)
            ├─ Frame Break card bezel (clips subject bottom/sides ONLY)
            ├─ Pull-Back macOS window + Working On card + rendering bar
            ├─ Cover Story 1px hairline border + italic lower quote
            └─ Social CTA Profile / Comment / Follow mockup
───────────────────────────────────────────────────────────────────
L2 (z: 20)  Rotoscoped Subject Cutout (Alpha Matte)
            ├─ RVM ONNX temporally smooth alpha matte
            ├─ 13_paper_cut: 14px dilated white die-cut sticker border
            └─ 14_doodle_boil: 7.5fps sketchy contour trace
───────────────────────────────────────────────────────────────────
L1 (z: 10)  Behind-Subject World & Motion FX
            ├─ Orbit back arc cards (z < 0), Couch Wall 3-row matrix
            ├─ UI World prompt card, 3D Phone Mockup, Glass Checklist
            ├─ Headline Wall stagger cards, Glow Chart polyline
            ├─ Paper Cut kraft/yellow/crayon/ransom collage
            ├─ Cover Story giant serif masthead ("STUDIO")
            └─ Glass Type 3D refractive letters ("CLAUDE")
───────────────────────────────────────────────────────────────────
L0 (z: 0)   Graded Footage / Synthetic World Plate
            ├─ Moody Olive-Charcoal graded talking-head footage
            └─ Or synthetic backdrop (UI Cream, Desk Stone, Dark Void, Paper Grid)
```

---

## 2. Color System (Sampled Hex & RGBA Tokens)

| Token | Value | Usage |
|---|---|---|
| `--studio-yellow` | `#F8E479` | Hook Line 1, effect titles, highlighted caption words, checklist ticks, Phone `Done` pill |
| `--chart-glow` | `#C8CE71` | Radial bloom & multi-pass glow behind `10_chart_grow` surge segment |
| `--ink-white` | `#FFFFFF` | Hook Line 2, `01/17` counters, normal caption tier, checklist labels |
| `--glass-dark` | `rgba(16, 18, 17, 0.86)` | `07_checklist` card, `06_phone_mockup` UI, `19_social_cta` overlay (`backdrop-filter: blur(18px)`) |
| `--glass-border` | `rgba(255, 255, 255, 0.14)` | 1px subtle highlight edge on dark frosted cards |
| `--ui-cream` | `#EDEEE2` | `03_ui_world` Anthropic-inspired warm minimal backdrop (`#FFFFFF` prompt card, `#141413` send circle) |
| `--ui-ink` | `#1F1F1D` | Prompt typing text & wordmark in `03_ui_world` |
| `--desk-stone-center` | `#D7D8CE` | Center highlight of `11_pull_back_reveal` studio desk backdrop |
| `--desk-stone-edge` | `#9B9D94` | Outer radial vignette of `11_pull_back_reveal` studio desk backdrop |
| `--status-green` | `#1DB954` | Completed task checkmark circle in `11_pull_back_reveal` |
| `--render-blue` | `#2563EB` | Active waveform progress & spinner accent in `11_pull_back_reveal` |
| `--paper-grid` | `#A3A29B` | Architectural grid paper background in `13_paper_cut` |
| `--paper-kraft` | `#B29674` | Torn kraft paper corner accent in `13_paper_cut` |
| `--paper-yellow` | `#F5E85B` | Torn highlighter paper strip in `13_paper_cut` |
| `--sticker-white` | `#F6F6F2` | 14px die-cut subject border in `13_paper_cut` |
| `--ransom-cobalt` | `#2142A8` | Ransom letter tile (Cobalt Blue) |
| `--ransom-crimson` | `#B01E2B` | Ransom letter tile (Crimson Red) |
| `--ransom-ink` | `#141414` | Ransom letter tile (Black) |
| `--ransom-cream` | `#ECECE6` | Ransom letter tile (Off-White) |
| `--crayon-blue` | `#8E99C6` | Hand-drawn pastel scribble zigzag |
| `--crayon-coral` | `#D9536F` | Hand-drawn coral scribble & doodle heart |
| `--void-dark` | `#080A09` | Dark radial stage for `12_green_screen` and `04_frame_break` |

### Footage Color Grade (`Moody Olive-Charcoal LUT`)
Applied to `L0` talking-head footage so `#F8E479` yellow typography achieves maximum contrast without harsh clipping:
```
eq=contrast=1.08:brightness=-0.02:saturation=0.84,colorbalance=rs=-0.03:gs=0.02:bs=-0.03:rm=-0.01:gm=0.01:bm=-0.02,vignette=PI/4.5
```

---

## 3. Typography System (13 Offline Vietnamese Fonts & 8 `fontPair` Presets)

All **13 Vietnamese-ready families (`90` `.woff2` files, `2.22 MB`)** load locally offline from `assets/fonts/fonts.css` (`Anton`, `Be Vietnam Pro`, `Cormorant Garamond`, `Dancing Script`, `JetBrains Mono`, `Lora`, `Merriweather`, `Montserrat`, `Oswald`, `Pangolin`, `Patrick Hand`, `Playfair Display`, `Space Grotesk`):

| `fontPair` Key | `--font-display` | `--font-body` | `--font-serif` | Best Mood / Use Case |
|---|---|---|---|---|
| `editorial-luxury` | `Playfair Display` | `Be Vietnam Pro` | `Playfair Display` | Luxury, BĐS cao cấp, magazine (`16_cover_story`) |
| `b2b-executive` | `Space Grotesk` | `Be Vietnam Pro` | `Playfair Display` | Modern B2B / Mar2B executive clarity |
| `tech-blueprint` | `JetBrains Mono` | `Space Grotesk` | `Playfair Display` | AI pipelines, technical systems, data HUD |
| `whiteboard-marker` | `Patrick Hand` | `Be Vietnam Pro` | `Patrick Hand` | Approchable explainer, doodle notes (`14_doodle_boil`) |
| `chalk-sketch` | `Pangolin` | `Oswald` | `Pangolin` | Sketchy workshop / paper cut collage (`13_paper_cut`) |
| `bold-viral-hook` | `Anton` | `Be Vietnam Pro` | `Playfair Display` | High-contrast 0–3s Hooks & bold viral reels |
| `poetic-essay` | `Cormorant Garamond` | `Lora` | `Cormorant Garamond` | Thoughtful storytelling, cultural/market essay |
| `modern-storyteller` | `Merriweather` | `Montserrat` | `Merriweather` | Authoritative documentary journalism & case studies |

Select via `--font-pair <key>` on `load_handoff.py` / `render_reel.py`, `timeline.fontPair`, or live inside Interactive Preview Studio v3.

### Default Stage Scale Table (`1080×1920`)

| Role | Font Family | Weight / Size (`1080×1920`) | Tracking & Shadow |
|---|---|---|---|
| Hook Line 1 | `Be Vietnam Pro` | `900` / `68px` | `-0.04em`, `#F8E479`, `0 4px 20px rgba(0,0,0,0.75)` |
| Hook Line 2 | `Be Vietnam Pro` | `700` / `40px` | `-0.03em`, `#FFFFFF`, `line-height: 0.95` |
| Effect Counter | `Be Vietnam Pro` (`tabular-nums`) | `700` / `26px` | `+0.04em`, `#FFFFFF`, `0 2px 10px rgba(0,0,0,0.85)` |
| Effect Name | `Be Vietnam Pro` | `900` / `82px` | `-0.045em`, lowercase, `#F8E479`, `0 6px 26px rgba(0,0,0,0.85)` |
| Caption Normal | `Be Vietnam Pro` | `700` / `44px` | `-0.02em`, `#FFFFFF`, Gaussian blur-in `180ms` |
| Caption Highlight | `Be Vietnam Pro` | `900` / `64px` | `-0.035em`, `#F8E479` (`1.35×` visual punch) |
| Cover Story Masthead | `Playfair Display` | `400` / `172px` | `+0.04em`, uppercase, `#F7F7F5` (occluded behind head) |
| Cover Story Italic Quote | `Playfair Display` Italic | `400` / `54px` | `-0.01em`, `#F7F7F5` |
| Glass Type 3D | `Anton` / `Oswald` | `700` / `210px` | `-0.02em`, uppercase, SVG refraction + white bevel |
| Metadata / UI | `Be Vietnam Pro` / `Consolas` | `500–600` / `16–24px` | `+0.16em` for editorial labels |

---

## 4. Motion Curves & Stop-Motion Cadence

- **`easeOutCubic(t)`**: `1 - (1 - t)^3` — standard UI slide-ins (`06_phone_mockup`, `11_pull_back_reveal`, `19_social_cta`).
- **`easeOutQuart(t)`**: `1 - (1 - t)^4` — crisp camera punch-ins (`05_digital_zoom`, `09_zoom_through_cut` exit settle).
- **`easeInQuart(t)`**: `t^4` — accelerating rush into `09_zoom_through_cut` cut frame.
- **`springOut(t)`**: `1 + c3*(t-1)^3 + c1*(t-1)^2` (`c1=1.70158, c3=c1+1`) — staggered card pop-ins (`08_headline_wall`, `07_checklist` tick pop).
- **`6fps` Stop-Motion Step** (`Math.floor(frame / 5)` at 30fps): `13_paper_cut` ransom tile jitter & paper angle shift.
- **`7.5fps` Doodle Boil Step** (`Math.floor(frame / 4)` at 30fps): `14_doodle_boil` hand-drawn white outline & floating heart/star vertex boil.

---

## 5. Safe Zones (`1080×1920`)

- **Organic Mode (`--safe-mode organic`)**:
  - Top HUD clearance: `y >= 250px` (Hook title sits cleanly around `y: 250–380px`).
  - Right platform icon column clearance: `x <= 900px` for interactive UI widgets.
  - Bottom caption/title clearance: `y <= 1420px` (`bottom >= 500px`), keeping effect titles (`y ~ 1320–1440px`) and captions visible above TikTok/Reels descriptions.
- **Ads Mode (`--safe-mode ads`)**: Bottom margin rises to `bottom >= 672px`.
- **Social CTA Override**: Whenever `19_social_cta` is active in the lower half, `18_kinetic_captions` automatically repositions to `top: 290px` so captions never collide with the dark profile card.
