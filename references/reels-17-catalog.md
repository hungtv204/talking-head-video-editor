# 19-Module Effects Catalog (`talking-head-reels-studio`)

Technical specification and JSON schema reference for every effect (`01_orbit` → `19_social_cta`). All effects operate on normalized progress `p ∈ [0, 1]` and frame index `f`.

---

## 01 — `01_orbit` (3D Elliptical Card Orbit)
- **Ref Timestamp**: `00:00.0–00:00.7` | **Layers**: `L1 (back arc) + L2 (subject) + L3 (front arc)` | **SFX**: `whoosh.wav`
- **Anatomy**: 4–6 vertical Reels mini-cards orbit an ellipse around the speaker (`rx = 390px`, `ry = 75px`, `tiltY`, `z = cos(angle)`). Cards with `z < 0` render in `L1` behind the speaker (`scale = 0.72..0.90`, `brightness(0.76)`); cards with `z >= 0` cross in front in `L3` (`scale = 0.90..1.10`, crisp border & shadow).
- **JSON Props**: `cards: [{ title, tag, accent }]`, `speed: 1.45`.

## 02 — `02_couch_wall` (Infinite Counter-Scrolling Video Matrix)
- **Ref Timestamp**: `00:00.7–00:01.7` | **Layers**: `L1 + L2` | **SFX**: `shutter-modern.wav`
- **Anatomy**: 3 horizontal rows of rounded 9:16/16:10 creator video cards in `L1` behind the speaker, scrolling continuously in alternating directions (`row0: -x`, `row1: +x`, `row2: -x`), dimmed (`brightness(0.68)`) with soft vignette so the speaker stays razor-sharp in foreground.
- **JSON Props**: `rows: 3`, `labels: [...]`.

## 03 — `03_ui_world` (Minimalist AI Chat Backdrop Occlusion)
- **Ref Timestamp**: `00:01.7–00:02.9` | **Layers**: `L0 (cream world) + L1 (prompt UI) + L2 (subject)` | **SFX**: `tick.wav`
- **Anatomy**: Swaps `L0` to `#EDEEE2` warm cream with subtle top/bottom shading. In `L1` behind the speaker: serif wordmark (`Claude` / `Mar2B AI`) near `y: 230px` and floating white prompt box (`#FFFFFF`, `border-radius: 26px`, `y: 590px`) typing `promptText` character-by-character with blinking `|`, bottom-left `+` and sliders icons, and `#141413` send arrow button.
- **JSON Props**: `brandWordmark`, `promptText`.

## 04 — `04_frame_break` (3D Pop-Out Card Frame)
- **Ref Timestamp**: `00:02.9–00:03.9` | **Layers**: `L0 (blurred dark bg) + L2 (subject top unclipped) + L3 (card bezel)` | **SFX**: `whip.wav`
- **Anatomy**: `L0` blurs & darkens (`blur(24px) brightness(0.32)`). A rounded vertical frame (`58% × 62%`, `border-radius: 36px`, subtle highlight stroke) shrinks smoothly into place, clipping the bottom/side video footage while `L2` subject cutout stays **unclipped along the top edge** so head and shoulders break dramatically out of the card.
- **JSON Props**: `cardScale: 0.62`, `radius: 36`.

## 05 — `05_digital_zoom` (Eye-Anchored Smooth Punch-In)
- **Ref Timestamp**: `00:03.9–00:05.1` | **Layers**: `L0 + L2` | **SFX**: `soft-impact.wav`
- **Anatomy**: `easeOutQuart` zoom (`1.0 → 1.32`) anchored on subject eye-line (`50% 34%`) combined with organic handheld micro-drift (`±3px`) and subtle edge vignette darkening.
- **JSON Props**: `maxScale: 1.32`, `originY: 0.34`.

## 06 — `06_phone_mockup` (Tilted 3D Phone Behind Shoulder)
- **Ref Timestamp**: `00:05.1–00:06.2` | **Layers**: `L1 + L2` | **SFX**: `soft-impact.wav`, `ding.wav`
- **Anatomy**: Dark titanium iPhone frame (`perspective(1100px) rotateY(-18deg) rotateZ(4deg)`) slides up into `L1` behind the speaker's right shoulder. Displays workflow steps lighting up sequentially and a glowing `#F8E479` `Done` pill button.
- **JSON Props**: `header`, `steps: [...]`, `ctaLabel`.

## 07 — `07_checklist` (Frosted Dark Glass Checklist)
- **Ref Timestamp**: `00:06.2–00:07.2` | **Layers**: `L1 + L2` | **SFX**: `switch.wav`
- **Anatomy**: Dark frosted glass panel (`--glass-dark`, `blur(18px)`) floats behind the speaker's left shoulder (`x: 56px, y: 420px`). Eyebrow `✦ EDIT WITH CLAUDE`, live badge `1 of 3 → 3 of 3`, and 3 checklist rows that spring-fill `#F8E479` checkmarks sequentially.
- **JSON Props**: `eyebrow`, `items: [str, str, str]`.

## 08 — `08_headline_wall` (Staggered Editorial Cards & Search Pill)
- **Ref Timestamp**: `00:07.2–00:08.4` | **Layers**: `L1 + L2` | **SFX**: `mouse-click.wav`
- **Anatomy**: 7 rotated white news headlines, creator comments, and a crisp search bar (`Q ...|`) pop in behind the speaker (`stagger = 0.08`, `springOut` overshoot, `-5°..+5°` tilt).
- **JSON Props**: `headlines: [...]`, `searchQuery`.

## 09 — `09_zoom_through_cut` (Whip-Zoom Motion-Blur Transition)
- **Ref Timestamp**: `00:08.4–00:09.8` | **Layers**: `L0 + L2 + L4` | **SFX**: `whip.wav`, `whoosh.wav`
- **Anatomy**: `p ∈ [0, 0.46]` accelerates scale `1.0 → 2.65` (`easeInQuart`) with directional blur `0 → 18px`; brief dark/flash apex at `0.48`; `p ∈ [0.50, 1.0]` settles `1.38 → 1.0` (`easeOutQuart`).
- **JSON Props**: `peakScale: 2.65`.

## 10 — `10_chart_grow` (Neon Blooming Growth Line)
- **Ref Timestamp**: `00:09.8–00:10.7` | **Layers**: `L1 + L2` | **SFX**: `whoosh.wav`, `ding.wav`
- **Anatomy**: Subtle 1px gridlines (`rgba(255,255,255,0.08)`) in `L1`. An SVG polyline draws left-to-right behind the speaker: flat baseline in crisp `#FFFFFF` with ringed dots, then an exponential climb behind the right shoulder glowing in `#F8E479` + `#C8CE71` multi-blur bloom and bright orb at the leading tip.
- **JSON Props**: `points: [[x,y], ...]` (normalized `0..1`).

## 11 — `11_pull_back_reveal` (Studio Window & Live Render Desk)
- **Ref Timestamp**: `00:10.7–00:12.2` | **Layers**: `L0 (desk) + L3 (UI popover + waveform)` | **SFX**: `whoosh.wav`, `switch.wav`
- **Anatomy**: Camera pulls back (`1.0 → 0.56`) from fullscreen footage into a light-mode macOS/Studio window (`Claude`) resting over a `--desk-stone` radial desk. Left floating popover (`• Working on`) checks off green `#1DB954` items while bottom `• rendering` waveform fills in `#2563EB`.
- **JSON Props**: `windowTitle`, `tasks: [...]`, `renderLabel`.

## 12 — `12_green_screen` (Dark Studio Stage + Floating B-Roll)
- **Ref Timestamp**: `00:12.2–00:13.2` | **Layers**: `L0 (void) + L1 (B-roll card) + L2 (scaled subject)` | **SFX**: `shutter-modern.wav`
- **Anatomy**: `L0` turns to `--void-dark` radial studio backdrop. A rounded vertical B-roll preview card (`border-radius: 28px`) floats in the upper center while `L2` subject scales down (`0.72x`) anchored at bottom center.
- **JSON Props**: `brollTitle`, `brollSubtitle`.

## 13 — `13_paper_cut` (6fps Mixed-Media Collage + White Die-Cut Sticker)
- **Ref Timestamp**: `00:13.2–00:14.2` | **Layers**: `L0 + L1 + L2` | **SFX**: `page-turn.wav`
- **Anatomy**: Updates on **6fps cadence** (`Math.floor(f/5)`). `L0/L1` layers grey grid paper (`#A3A29B`), torn kraft paper (`#B29674`), torn highlighter strip (`#F5E85B`), pastel crayon zigzags (`#8E99C6`, `#D9536F`), ink `×` marks, and Ransom-note cutout letter tiles (`P A P E R / C U T`). `L2` renders the subject cutout inside a **14px dilated ragged white sticker outline** (`#F6F6F2`) with paper drop shadow.
- **JSON Props**: `topWord: "PAPER"`, `bottomWord: "CUT"`.

## 14 — `14_doodle_boil` (7.5fps Hand-Drawn Contour Boil & Stickers)
- **Ref Timestamp**: `00:14.2–00:15.2` | **Layers**: `L1 + L2 + L3` | **SFX**: `page-turn.wav`, `tick.wav`
- **Anatomy**: Updates on **7.5fps cadence** (`Math.floor(f/4)`). Traces the subject's `contours.json` silhouette polygon with deterministic dual-pass jittered white chalk/marker strokes (`#FFFFFF`), plus boiling crayon heart & 4-point sparkles around the speaker's head.
- **JSON Props**: `strokeColor: "#FFFFFF"`, `boilFps: 7.5`.

## 15 — `15_vertigo` (AI Rotoscoped Hitchcock Dolly Zoom)
- **Ref Timestamp**: `00:15.2–00:16.2` | **Layers**: `L0 + L2` | **SFX**: `whip.wav`
- **Anatomy**: Counter-zoom optical illusion made possible by rotoscoping: `L0` background room zooms **out** (`1.24 → 1.00`) while `L2` subject cutout zooms **in** (`0.98 → 1.18`), warping spatial depth behind the speaker.
- **JSON Props**: `bgStartScale: 1.24`, `fgEndScale: 1.18`.

## 16 — `16_cover_story` (Luxury Editorial Magazine Occlusion)
- **Ref Timestamp**: `00:16.2–00:17.4` | **Layers**: `L1 (masthead) + L2 (subject) + L3 (hairline & italic quote)` | **SFX**: `shutter-modern.wav`
- **Anatomy**: Giant `Playfair Display` masthead (`STUDIO`) rises from a clip mask behind the speaker's head (`L1`). `L3` overlays a `1px` inset magazine frame, micro tracked headers (`THE AI ISSUE` / `NO EDITOR REQUIRED`), yellow `16/17 cover story` block, and sweeping lower `Playfair Display Italic` quote.
- **JSON Props**: `masthead`, `leftMeta`, `rightMeta`, `kicker`, `quote`.

## 17 — `17_glass_type` (3D Refractive Liquid-Glass Letters)
- **Ref Timestamp**: `00:17.4–00:18.3` | **Layers**: `L1 + L2` | **SFX**: `ding.wav`
- **Anatomy**: Giant `Anton` uppercase word (`CLAUDE`) rises behind the speaker's head (`L1`). Rendered via Canvas multi-pass glass shader: refracts a slightly zoomed/shifted copy of the real `L0` background plate inside the glyphs, adds frosted internal depth, extruded dark thickness shadow, and crisp top-left white specular rim highlights.
- **JSON Props**: `word: "CLAUDE"`.

## 18 — `18_kinetic_captions` (Gaussian Blur-In 2-Tier Subtitles)
- **Ref Timestamp**: `00:18.4–00:28.9` | **Layers**: `L4` | **SFX**: —
- **Anatomy**: Two-tier subtitle renderer (`#FFFFFF` `44px` base + `#F8E479` `64px` hero keyword via `**keyword**` markup). Enters and exits via `blur(14px) scale(0.92) opacity(0)` → `blur(0) scale(1) opacity(1)` over `180ms`. Automatically shifts upward (`top: 290px`) when `19_social_cta` is visible.
- **JSON Props**: `text` (supports `**highlight**`), `position: "auto" | "bottom" | "top"`.

## 19 — `19_social_cta` (Animated Dark-Mode Profile, Comment & Follow Card)
- **Ref Timestamp**: `00:24.2–00:28.9` | **Layers**: `L3` | **SFX**: `mouse-click.wav`, `tick.wav`, `ding.wav`
- **Anatomy**: Dark-mode social profile card (`#0E1010`, `border-radius: 26px`) springs up over the lower half: opens Comments drawer, types CTA keyword (`STUDIO` / `MAR2B`), posts comment (`you now`), closes drawer, and taps blue `Follow` button → morphs into `Following`.
- **JSON Props**: `handle`, `displayName`, `bioLines`, `stats`, `commentKeyword`, `followLabel`, `followingLabel`.
