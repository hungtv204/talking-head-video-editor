/**
 * Talking-Head Reels Studio — Unified 5-Layer Effects Engine (v1.0)
 * Shared by both production renderer (stage.html + render_reel.py)
 * and standalone Interactive Preview Studio (preview_studio.html).
 *
 * Stage coordinate space: 1080 x 1920 (9:16).
 */
(function (global) {
  "use strict";

  const W = 1080;
  const H = 1920;

  // ── Easing & Math Helpers ──────────────────────────────────────────────────
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
  const easeOutQuart = (t) => 1 - Math.pow(1 - clamp01(t), 4);
  const easeInQuart = (t) => Math.pow(clamp01(t), 4);
  const easeInOutCubic = (t) => {
    const x = clamp01(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };
  const springOut = (t) => {
    const x = clamp01(t);
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };
  const hash2 = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  };
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const FONT_PAIRS = {
    "editorial-luxury": {
      label: "Editorial Luxury (Playfair + Be Vietnam Pro)",
      display: "Playfair Display",
      body: "Be Vietnam Pro",
      serif: "Playfair Display",
      impact: "Playfair Display",
      mood: "Sang trọng, di sản, thẩm mỹ"
    },
    "b2b-executive": {
      label: "B2B Executive (Space Grotesk + Be Vietnam Pro)",
      display: "Space Grotesk",
      body: "Be Vietnam Pro",
      serif: "Playfair Display",
      impact: "Space Grotesk",
      mood: "Hiện đại, sắc sảo, B2B/Mar2B"
    },
    "tech-blueprint": {
      label: "Tech Blueprint (JetBrains Mono + Space Grotesk)",
      display: "JetBrains Mono",
      body: "Space Grotesk",
      serif: "Playfair Display",
      impact: "JetBrains Mono",
      mood: "Kỹ thuật, dữ liệu, AI pipeline"
    },
    "whiteboard-marker": {
      label: "Whiteboard Marker (Patrick Hand + Be Vietnam Pro)",
      display: "Patrick Hand",
      body: "Be Vietnam Pro",
      serif: "Patrick Hand",
      impact: "Patrick Hand",
      mood: "Gần gũi, giải thích bảng trắng"
    },
    "chalk-sketch": {
      label: "Chalk Sketch (Pangolin + Oswald)",
      display: "Pangolin",
      body: "Oswald",
      serif: "Pangolin",
      impact: "Pangolin",
      mood: "Phóng khoáng, workshop, phác thảo"
    },
    "bold-viral-hook": {
      label: "Bold Viral Hook (Anton + Be Vietnam Pro)",
      display: "Anton",
      body: "Be Vietnam Pro",
      serif: "Playfair Display",
      impact: "Anton",
      mood: "Hook 0–3s tương phản mạnh"
    },
    "poetic-essay": {
      label: "Poetic Essay (Cormorant Garamond + Lora)",
      display: "Cormorant Garamond",
      body: "Lora",
      serif: "Cormorant Garamond",
      impact: "Cormorant Garamond",
      mood: "Trầm lắng, chiều sâu, văn hóa"
    },
    "modern-storyteller": {
      label: "Modern Storyteller (Merriweather + Montserrat)",
      display: "Merriweather",
      body: "Montserrat",
      serif: "Merriweather",
      impact: "Merriweather",
      mood: "Báo chí, case study chuyên sâu"
    }
  };

  const DEFAULT_DS = {
    themeMode: "studio_hybrid",
    primary: "#101211",
    accent: "#F8E479",
    accentGlow: "#C8CE71",
    onAccent: "#111210",
    fontDisplay: "Be Vietnam Pro",
    fontBody: "Be Vietnam Pro",
    fontSerif: "Playfair Display",
    fontImpact: "Anton"
  };

  function hexToRgba(hex, alpha) {
    const h = String(hex || "#101211").replace("#", "");
    if (h.length !== 6) return `rgba(16,18,17,${alpha})`;
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function resolveDesignSystem(state) {
    const rawDs = Object.assign({}, DEFAULT_DS, state && state.designSystem ? state.designSystem : {});
    const pairKey = (state && state.fontPair) || rawDs.fontPair;
    if (pairKey && FONT_PAIRS[pairKey]) {
      const pair = FONT_PAIRS[pairKey];
      return Object.assign({}, rawDs, {
        fontPair: pairKey,
        fontDisplay: pair.display,
        fontBody: pair.body,
        fontSerif: pair.serif,
        fontImpact: pair.impact
      });
    }
    return rawDs;
  }

  function applyDesignTokens(stageRoot, ds) {
    if (!stageRoot) return;
    const isStrict = ds.themeMode === "brand_strict";
    stageRoot.style.setProperty("--primary", ds.primary);
    stageRoot.style.setProperty("--accent", ds.accent);
    stageRoot.style.setProperty("--accent-glow", ds.accentGlow || ds.accent);
    stageRoot.style.setProperty("--accent-soft", hexToRgba(ds.accent, 0.16));
    stageRoot.style.setProperty("--accent-border", hexToRgba(ds.accent, 0.42));
    stageRoot.style.setProperty("--on-accent", ds.onAccent || "#111210");
    stageRoot.style.setProperty(
      "--surface-dark",
      isStrict ? hexToRgba(ds.primary, 0.92) : "rgba(16, 18, 17, 0.86)"
    );
    stageRoot.style.setProperty("--font-display", `"${ds.fontDisplay || "Be Vietnam Pro"}", "Be Vietnam Pro", sans-serif`);
    stageRoot.style.setProperty("--font-body", `"${ds.fontBody || "Be Vietnam Pro"}", "Be Vietnam Pro", sans-serif`);
    stageRoot.style.setProperty("--font-serif", `"${ds.fontSerif || "Playfair Display"}", "Playfair Display", serif`);
    stageRoot.style.setProperty("--font-impact", `"${ds.fontImpact || "Anton"}", "Be Vietnam Pro", sans-serif`);
  }

  // ── Catalog Metadata (Bilingual VN / EN) ───────────────────────────────────
  const CATALOG = [
    {
      id: "01_orbit", counter: "01/17", name: "orbit", sfx: ["whoosh.wav"],
      layers: ["L1", "L2", "L3"],
      titleVi: "Quỹ đạo thẻ 3D xuyên lớp", titleEn: "3D Elliptical Card Orbit",
      descVi: "Các thẻ Reels xoay theo quỹ đạo elip 3D: z < 0 đi sau lưng chủ thể (L1), z >= 0 vòng ra trước mặt (L3).",
      descEn: "Vertical cards orbit a 3D ellipse: z < 0 passes behind subject (L1), z >= 0 crosses in front (L3).",
      easing: "linear orbit + depth z-sort",
      fonts: ["Be Vietnam Pro 900 (-0.045em)"],
      defaultProps: {
        en: {
          cards: [
            { title: "GPT-5 vs Claude", tag: "AI REELS", accent: "#F8E479" },
            { title: "Auto-Cut Workflow", tag: "10X SPEED", accent: "#6EE7B7" },
            { title: "Build 30 Days AI", tag: "CASE STUDY", accent: "#93C5FD" },
            { title: "Hook Formula #1", tag: "RETENTION", accent: "#FCA5A5" },
            { title: "Studio Grade LUT", tag: "COLOR", accent: "#FCD34D" }
          ]
        },
        vi: {
          cards: [
            { title: "Mar2B AI Pipeline", tag: "B2B REELS", accent: "#F8E479" },
            { title: "Tự động dựng 30s", tag: "TỐC ĐỘ 10X", accent: "#6EE7B7" },
            { title: "Lead Gen LinkedIn", tag: "CASE STUDY", accent: "#93C5FD" },
            { title: "Công thức Hook 3s", tag: "GIỮ CHÂN", accent: "#FCA5A5" },
            { title: "Bộ màu Studio LUT", tag: "MÀU SẮC", accent: "#FCD34D" }
          ]
        }
      }
    },
    {
      id: "02_couch_wall", counter: "02/17", name: "couch wall", sfx: ["shutter-modern.wav"],
      layers: ["L1", "L2"],
      titleVi: "Tường thẻ video trượt vô tận", titleEn: "Counter-Scrolling Video Wall",
      descVi: "3 hàng thẻ video trượt ngược chiều phía sau lưng chủ thể, giảm sáng 68% để giữ chủ thể nổi bật.",
      descEn: "Three alternating rows of video cards scroll infinitely behind the rotoscoped speaker.",
      easing: "constant parallax velocity",
      fonts: ["Be Vietnam Pro 700"],
      defaultProps: {
        en: { labels: ["Create realistic AI hooks", "How I edit 17 effects", "Auto rotoscope matte", "Zero keyframes needed", "Scale B2B reels", "Batch render 30fps"] },
        vi: { labels: ["Tạo hook giữ chân 3 giây", "17 hiệu ứng dựng tự động", "Tách nền mượt không nháy", "Không cần keyframe tay", "Nhân bản video B2B", "Xuất file chuẩn 30fps"] }
      }
    },
    {
      id: "03_ui_world", counter: "03/17", name: "ui world", sfx: ["tick.wav"],
      layers: ["L0", "L1", "L2"],
      titleVi: "Đưa chủ thể vào thế giới giao diện AI", titleEn: "AI Chat World Occlusion",
      descVi: "Thay nền thành giao diện chat kem #EDEEE2, ô prompt gõ chữ từng ký tự bị che khuất sau lưng chủ thể.",
      descEn: "Replaces the room background with warm #EDEEE2 AI chat UI typing out a prompt behind the speaker.",
      easing: "linear typewriter + cursor blink",
      fonts: ["Playfair Display 600", "Be Vietnam Pro 500"],
      defaultProps: {
        en: { wordmark: "Claude", prompt: "Edit my reel in my style|" },
        vi: { wordmark: "Mar2B AI", prompt: "Dựng video Reels theo phong cách của tôi|" }
      }
    },
    {
      id: "04_frame_break", counter: "04/17", name: "frame break", sfx: ["whip.wav"],
      layers: ["L0", "L2", "L3"],
      titleVi: "Phá vỡ khung hình 3D", titleEn: "3D Card Frame Break",
      descVi: "Video thu vào khung bo góc 36px trên nền mờ tối, nhưng đầu & vai chủ thể (L2) tràn lên vượt khỏi cạnh trên khung.",
      descEn: "Background blurs & dims while footage shrinks into a 36px rounded frame; head and shoulders break above the top bezel.",
      easing: "easeOutCubic(t)",
      fonts: ["Be Vietnam Pro 900"],
      defaultProps: { en: { cardScale: 0.62 }, vi: { cardScale: 0.62 } }
    },
    {
      id: "05_digital_zoom", counter: "05/17", name: "digital zoom", sfx: ["soft-impact.wav"],
      layers: ["L0", "L2"],
      titleVi: "Zoom kỹ thuật số neo ánh mắt", titleEn: "Eye-Anchored Digital Punch-In",
      descVi: "Phóng to mượt từ 1.0x lên 1.32x theo đường cong easeOutQuart vào đúng tầm mắt kết hợp rung cầm tay vi mô ±3px.",
      descEn: "Smooth easeOutQuart 1.0x -> 1.32x push-in anchored on the eye-line with subtle ±3px handheld drift.",
      easing: "easeOutQuart(t) + sinusoidal drift",
      fonts: ["Be Vietnam Pro 900"],
      defaultProps: { en: { maxScale: 1.32 }, vi: { maxScale: 1.32 } }
    },
    {
      id: "06_phone_mockup", counter: "06/17", name: "phone mockup", sfx: ["soft-impact.wav", "ding.wav"],
      layers: ["L1", "L2"],
      titleVi: "Điện thoại 3D nghiêng sau vai", titleEn: "3D Tilted Phone Behind Shoulder",
      descVi: "Khung iPhone tối màu nghiêng 3D (rotateY -18deg) trượt lên sau vai phải với nút Done vàng #F8E479 phát sáng.",
      descEn: "3D tilted dark phone mockup slides up behind the right shoulder showing workflow tasks and glowing #F8E479 Done pill.",
      easing: "easeOutCubic slide + pulse",
      fonts: ["Be Vietnam Pro 600–800"],
      defaultProps: {
        en: { title: "Edit my clips into a reel", steps: ["Best takes picked", "Captions on", "Effects added"], cta: "Done" },
        vi: { title: "Dựng clip thành Reels", steps: ["Chọn đoạn nói đắt nhất", "Chèn phụ đề mờ nét", "Lắp 17 hiệu ứng"], cta: "Hoàn tất" }
      }
    },
    {
      id: "07_checklist", counter: "07/17", name: "checklist", sfx: ["switch.wav"],
      layers: ["L1", "L2"],
      titleVi: "Danh sách việc kính mờ tối", titleEn: "Frosted Glass Checklist",
      descVi: "Thẻ kính mờ rgba(16,18,17,0.86) sau vai trái, đếm 1 of 3 -> 3 of 3 với dấu tick vàng #F8E479 bật nảy.",
      descEn: "Frosted dark glass card floats behind left shoulder, ticking off 3 steps in #F8E479 with live counter.",
      easing: "springOut tick pop",
      fonts: ["Be Vietnam Pro 600–700"],
      defaultProps: {
        en: { eyebrow: "✦ EDIT WITH CLAUDE", items: ["Drop your clips", "Trigger the skill", "Post it"] },
        vi: { eyebrow: "✦ DỰNG CÙNG AI STUDIO", items: ["Thả clip gốc vào", "Chạy bộ hiệu ứng", "Đăng Reels ngay"] }
      }
    },
    {
      id: "08_headline_wall", counter: "08/17", name: "headline wall", sfx: ["mouse-click.wav"],
      layers: ["L1", "L2"],
      titleVi: "Bức tường tiêu đề & tìm kiếm", titleEn: "Staggered Headline & Search Wall",
      descVi: "7 thẻ báo, bình luận và thanh tìm kiếm xoay nghiêng -5°..+5° bật pop-in so le phía sau lưng chủ thể.",
      descEn: "7 tilted editorial headlines, comments, and search pill pop behind the speaker in staggered spring motion.",
      easing: "staggered springOut(t)",
      fonts: ["Playfair Display 700", "Be Vietnam Pro 600"],
      defaultProps: {
        en: {
          search: "can claude edit videos",
          cards: [
            { tag: "TECH NEWS", text: "Claude can edit your videos now" },
            { tag: "A CREATOR", text: "Claude edits video now" },
            { tag: "POST", text: "Claude edited this entire reel" },
            { tag: "AGENCY OWNER", text: "cut my whole reel." }
          ]
        },
        vi: {
          search: "AI tự dựng video Reels",
          cards: [
            { tag: "MAR2B INSIGHT", text: "AI tự dựng toàn bộ video Reels" },
            { tag: "CREATOR", text: "Tách nền mượt không cần After Effects" },
            { tag: "BÀI VIẾT", text: "Giữ chân người xem gấp 3 lần" },
            { tag: "FOUNDER", text: "Xuất video chuẩn 30fps." }
          ]
        }
      }
    },
    {
      id: "09_zoom_through_cut", counter: "09/17", name: "zoom-through cut", sfx: ["whip.wav", "whoosh.wav"],
      layers: ["L0", "L2", "L4"],
      titleVi: "Chuyển cảnh lao xuyên khung hình", titleEn: "Whip-Zoom Motion-Blur Cut",
      descVi: "Tăng tốc phóng đại 1.0x -> 2.65x kèm nhòe chuyển động -> cắt cứng tại đỉnh -> đáp ngược 1.38x -> 1.0x.",
      descEn: "Accelerating 1.0x -> 2.65x push with radial blur into a hard cut, then settling 1.38x -> 1.0x.",
      easing: "easeInQuart -> hard cut -> easeOutQuart",
      fonts: ["Be Vietnam Pro 900"],
      defaultProps: { en: { peakScale: 2.65 }, vi: { peakScale: 2.65 } }
    },
    {
      id: "10_chart_grow", counter: "10/17", name: "chart grow", sfx: ["whoosh.wav", "ding.wav"],
      layers: ["L1", "L2"],
      titleVi: "Biểu đồ tăng trưởng phát sáng", titleEn: "Neon Blooming Growth Chart",
      descVi: "Lưới tọa độ mờ + đường polyline vẽ dần sau lưng: đoạn đầu trắng, đoạn bứt phá chuyển vàng neon #F8E479 phát sáng.",
      descEn: "Subtle grid + progressive SVG chart behind speaker: white baseline transitioning into glowing #F8E479 neon surge.",
      easing: "easeInOutCubic path draw",
      fonts: ["Be Vietnam Pro 900"],
      defaultProps: {
        en: { points: [[0.03, 0.68], [0.22, 0.67], [0.40, 0.69], [0.66, 0.56], [0.80, 0.43], [0.95, 0.16]] },
        vi: { points: [[0.03, 0.68], [0.22, 0.67], [0.40, 0.69], [0.66, 0.56], [0.80, 0.43], [0.95, 0.16]] }
      }
    },
    {
      id: "11_pull_back_reveal", counter: "11/17", name: "pull-back reveal", sfx: ["whoosh.wav", "switch.wav"],
      layers: ["L0", "L3"],
      titleVi: "Lùi camera lộ trình dựng Studio", titleEn: "Studio Window Pull-Back Reveal",
      descVi: "Camera lùi 1.0 -> 0.56 lộ cửa sổ ứng dụng Studio trên bàn đá #D7D8CE, thẻ Working on & thanh waveform rendering.",
      descEn: "Pulls back 1.0 -> 0.56 into a light macOS Studio frame over stone desk, showing live task popover and blue rendering bar.",
      easing: "easeOutCubic pull-back",
      fonts: ["Be Vietnam Pro 500–700"],
      defaultProps: {
        en: {
          winTitle: "Claude", statusHead: "Working on",
          tasks: ["Transcribed the take", "Cut 17 effect slots", "Built every effect", "Captions added", "Graded and mixed"],
          renderLabel: "rendering"
        },
        vi: {
          winTitle: "Mar2B Studio", statusHead: "Đang xử lý",
          tasks: ["Bóc băng lời thoại", "Chia 17 nhịp hiệu ứng", "Tách nền từng khung hình", "Chèn phụ đề mờ nét", "Cân màu & xuất âm thanh"],
          renderLabel: "đang xuất file"
        }
      }
    },
    {
      id: "12_green_screen", counter: "12/17", name: "green screen", sfx: ["shutter-modern.wav"],
      layers: ["L0", "L1", "L2"],
      titleVi: "Phông nền tối & B-Roll nổi phía trên", titleEn: "Dark Stage + Floating B-Roll Screen",
      descVi: "Đổi nền sang phông tối #080A09, thu nhỏ chủ thể xuống 1/3 dưới và đặt khung màn hình B-roll bo góc phía trên đầu.",
      descEn: "Replaces room with radial dark stage #080A09, scales subject down to bottom-center, and floats a rounded B-roll frame above.",
      easing: "easeOutCubic scale + pop",
      fonts: ["Be Vietnam Pro 700"],
      defaultProps: {
        en: { brollTitle: "AI Studio Timeline", brollTag: "LIVE PREVIEW" },
        vi: { brollTitle: "Bản dựng B2B Reels", brollTag: "XEM TRƯỚC" }
      }
    },
    {
      id: "13_paper_cut", counter: "13/17", name: "paper cut", sfx: ["page-turn.wav"],
      layers: ["L0", "L1", "L2"],
      titleVi: "Cắt dán tạp chí & viền sticker trắng", titleEn: "6fps Paper Collage + Die-Cut Sticker",
      descVi: "Giấy ô #A3A29B, giấy kraft xé, dải vàng, nét bút sáp, chữ cắt báo nhảy 6fps và viền sticker trắng 14px quanh người nói.",
      descEn: "6fps stop-motion grid paper, torn kraft/yellow strips, crayon scribbles, ransom tiles, and a 14px white die-cut subject border.",
      easing: "6fps stepped stop-motion",
      fonts: ["Anton 400", "Playfair Display 700", "Be Vietnam Pro 900"],
      defaultProps: {
        en: { topWord: "PAPER", bottomWord: "CUT" },
        vi: { topWord: "PAPER", bottomWord: "CUT" }
      }
    },
    {
      id: "14_doodle_boil", counter: "14/17", name: "doodle boil", sfx: ["page-turn.wav", "tick.wav"],
      layers: ["L1", "L2", "L3"],
      titleVi: "Nét vẽ tay rung 7.5fps bám viền cơ thể", titleEn: "7.5fps Hand-Drawn Contour Boil",
      descVi: "Tái tạo nét bút trắng rung 7.5fps ôm khít đường bao thật của chủ thể (contours.json) + tim & sao vẽ tay rung quanh đầu.",
      descEn: "7.5fps boiling white chalk stroke tracing the true subject silhouette polygon plus boiling heart & sparkle doodles.",
      easing: "7.5fps stepped boil",
      fonts: ["Be Vietnam Pro 900"],
      defaultProps: { en: { strokeColor: "#FFFFFF" }, vi: { strokeColor: "#FFFFFF" } }
    },
    {
      id: "15_vertigo", counter: "15/17", name: "vertigo", sfx: ["whip.wav"],
      layers: ["L0", "L2"],
      titleVi: "Hiệu ứng Hitchcock Dolly Zoom tách lớp", titleEn: "AI Rotoscoped Dolly Zoom",
      descVi: "Nền L0 thu nhỏ (1.24x -> 1.00x) ngược chiều chủ thể L2 phóng to (0.98x -> 1.18x), tạo ảo giác không gian kéo giãn.",
      descEn: "Background room zooms out (1.24x -> 1.00x) while rotoscoped subject zooms in (0.98x -> 1.18x) for true Zolly depth.",
      easing: "easeInOutCubic counter-zoom",
      fonts: ["Be Vietnam Pro 900"],
      defaultProps: { en: { bgStart: 1.24, fgEnd: 1.18 }, vi: { bgStart: 1.24, fgEnd: 1.18 } }
    },
    {
      id: "16_cover_story", counter: "16/17", name: "cover story", sfx: ["shutter-modern.wav"],
      layers: ["L1", "L2", "L3"],
      titleVi: "Bìa tạp chí cao cấp tách lớp đầu", titleEn: "Editorial Magazine Cover Occlusion",
      descVi: "Chữ serif STUDIO khổng lồ trượt sau đầu (L1), khung viền mảnh 1px, metadata đối xứng và câu quote nghiêng ở tầng trước (L3).",
      descEn: "Giant Playfair masthead rises behind head (L1), paired with 1px hairline border, tracked metadata & italic quote in foreground (L3).",
      easing: "easeOutQuart masthead reveal",
      fonts: ["Playfair Display 400 / Italic", "Be Vietnam Pro 600–900"],
      defaultProps: {
        en: { masthead: "STUDIO", leftMeta: "THE AI ISSUE", rightMeta: "NO EDITOR REQUIRED", kicker: "HOW IT WAS MADE", quote: "Claude edited this reel" },
        vi: { masthead: "STUDIO", leftMeta: "SỐ ĐẶC BIỆT AI", rightMeta: "KHÔNG CẦN EDITOR", kicker: "CÁCH TẠO RA REEL NÀY", quote: "AI tự dựng trọn bộ video" }
      }
    },
    {
      id: "17_glass_type", counter: "17/17", name: "glass type", sfx: ["ding.wav"],
      layers: ["L1", "L2"],
      titleVi: "Chữ 3D thủy tinh khúc xạ nền thật", titleEn: "3D Refractive Liquid-Glass Type",
      descVi: "Chữ khối khổng lồ trong suốt nằm sau đầu chủ thể, khúc xạ trực tiếp hậu cảnh thật L0 + viền sáng specular trắng.",
      descEn: "Extruded 3D transparent glyphs behind the speaker's head refracting the live L0 background with white specular bevels.",
      easing: "easeOutCubic glass rise",
      fonts: ["Anton 400 (215px)"],
      defaultProps: { en: { word: "CLAUDE" }, vi: { word: "MAR2B" } }
    },
    {
      id: "18_kinetic_captions", counter: "CAP", name: "kinetic captions", sfx: [],
      layers: ["L4"],
      titleVi: "Phụ đề 2 tầng chuyển nét Gaussian Blur", titleEn: "2-Tier Gaussian Blur-In Captions",
      descVi: "Tầng thường trắng #FFFFFF (44px) + từ khóa vàng #F8E479 (64px) vào/ra bằng blur(14px) -> nét 0px trong 180ms.",
      descEn: "Two-tier white/yellow #F8E479 captions entering & exiting via crisp 180ms Gaussian blur-in/out.",
      easing: "180ms blur(14px) -> 0px + scale(0.92 -> 1)",
      fonts: ["Be Vietnam Pro 700 / 900"],
      defaultProps: {
        en: { text: "that claude can create **100% for you**" },
        vi: { text: "AI tự dựng hoàn chỉnh **100% cho anh**" }
      }
    },
    {
      id: "19_social_cta", counter: "CTA", name: "social cta", sfx: ["mouse-click.wav", "tick.wav", "ding.wav"],
      layers: ["L3"],
      titleVi: "Thẻ CTA Comment & Follow tương tác", titleEn: "Interactive Profile, Comment & Follow Card",
      descVi: "Thẻ hồ sơ tối trượt lên -> mở Comment gõ từ khóa -> đăng bình luận -> đóng ngăn kéo -> bấm Follow thành Following.",
      descEn: "Dark profile slides up -> opens comments drawer -> types CTA keyword -> posts -> closes -> clicks Follow -> Following.",
      easing: "choreographed 4-beat UI timeline",
      fonts: ["Be Vietnam Pro 500–700"],
      defaultProps: {
        en: { handle: "tenfoldmarc", name: "Marc Cleroux", bio1: "Teaching AI to non-technical folks", bio2: "Automate ads & content with AI", posts: "372", followers: "103K", following: "205", keyword: "STUDIO", follow: "Follow", followingBtn: "Following" },
        vi: { handle: "davidtran.mar2b", name: "David Trần • Mar2B", bio1: "AI Marketing & Automation cho B2B SME", bio2: "Nhận bộ template 17 hiệu ứng Reels", posts: "372", followers: "103K", following: "205", keyword: "STUDIO", follow: "Theo dõi", followingBtn: "Đang theo dõi" }
      }
    }
  ];

  // Tag core effects and merge Masterclass 26-Effect Pack if loaded
  CATALOG.forEach((c) => { c.pack = "core"; });
  if (global.MasterclassFXPack && Array.isArray(global.MasterclassFXPack.CATALOG)) {
    global.MasterclassFXPack.CATALOG.forEach((c) => CATALOG.push(c));
  }

  function resolveEffectId(rawId) {
    if (!rawId) return "01_orbit";
    if (global.MasterclassFXPack && global.MasterclassFXPack.ALIASES && global.MasterclassFXPack.ALIASES[rawId]) {
      return global.MasterclassFXPack.ALIASES[rawId];
    }
    return rawId;
  }

  // ── Cached Offscreen Canvases for Heavy Pixel Passes ───────────────────────
  let offSubject = null;
  let offMask = null;
  let offSticker = null;
  let offGlass = null;

  function ensureCanvas(ref, w = W, h = H) {
    if (!ref || ref.width !== w || ref.height !== h) {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      return c;
    }
    return ref;
  }

  /**
   * Build masked RGBA subject canvas on offSubject.
   * Supports either:
   *  - subjectImage already containing alpha (Preview Studio)
   *  - bgImage + alphaMaskImage (Production renderer from matte_alpha.mp4)
   */
  function buildSubjectCanvas(state) {
    offSubject = ensureCanvas(offSubject, W, H);
    const ctx = offSubject.getContext("2d");
    ctx.clearRect(0, 0, W, H);

    if (state.subjectRgbaCanvasOrImg) {
      ctx.drawImage(state.subjectRgbaCanvasOrImg, 0, 0, W, H);
      return offSubject;
    }

    if (!state.bgImage || !state.alphaImage) return offSubject;

    offMask = ensureCanvas(offMask, W, H);
    const mctx = offMask.getContext("2d");
    mctx.clearRect(0, 0, W, H);
    mctx.drawImage(state.alphaImage, 0, 0, W, H);
    // Convert grayscale luminance to alpha channel cleanly
    const imgData = mctx.getImageData(0, 0, W, H);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      d[i + 3] = d[i]; // R channel -> Alpha
    }
    mctx.putImageData(imgData, 0, 0);

    ctx.drawImage(state.bgImage, 0, 0, W, H);
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(offMask, 0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
    return offSubject;
  }

  // ── SVG & Canvas Helpers ───────────────────────────────────────────────────
  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawTornPaperShape(ctx, x, y, w, h, jagSeed, edgeSide) {
    ctx.beginPath();
    const steps = 28;
    if (edgeSide === "top" || edgeSide === "both") {
      ctx.moveTo(x, y + 12);
      for (let i = 1; i <= steps; i++) {
        const px = x + (w * i) / steps;
        const py = y + (hash2(jagSeed + i * 3.1) - 0.5) * 26;
        ctx.lineTo(px, py);
      }
    } else {
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
    }

    if (edgeSide === "right") {
      for (let i = 1; i <= steps; i++) {
        const px = x + w + (hash2(jagSeed + i * 5.7) - 0.5) * 32;
        const py = y + (h * i) / steps;
        ctx.lineTo(px, py);
      }
    } else {
      ctx.lineTo(x + w, y + h);
    }

    if (edgeSide === "bottom" || edgeSide === "both") {
      for (let i = steps - 1; i >= 0; i--) {
        const px = x + (w * i) / steps;
        const py = y + h + (hash2(jagSeed + i * 7.3) - 0.5) * 24;
        ctx.lineTo(px, py);
      }
    } else {
      ctx.lineTo(x, y + h);
    }
    ctx.closePath();
  }

  function drawCrayonScribble(ctx, x, y, w, h, color, seed, step) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const cols = 18;
    for (let pass = 0; pass < 3; pass++) {
      ctx.globalAlpha = 0.55 + pass * 0.14;
      ctx.lineWidth = 7 + pass * 2;
      ctx.beginPath();
      for (let i = 0; i <= cols; i++) {
        const px = x + (w * i) / cols + (hash2(seed + i + pass * 10 + step * 0.3) - 0.5) * 14;
        const py = (i % 2 === 0 ? y : y + h) + (hash2(seed + i * 2 + pass + step * 0.5) - 0.5) * 18;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawDieCutStickerSubject(ctx, subjectCanvas, contour, step) {
    if (!contour || contour.length < 6) {
      // Fallback soft white outline via shadow ring
      ctx.save();
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        ctx.shadowColor = "#F6F6F2";
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = Math.cos(ang) * 14;
        ctx.shadowOffsetY = Math.sin(ang) * 14;
        ctx.drawImage(subjectCanvas, 0, 0);
      }
      ctx.restore();
      ctx.drawImage(subjectCanvas, 0, 0);
      return;
    }

    // Build crisp white cutout paper backing from contour polygon + slight paper jag
    ctx.save();
    ctx.beginPath();
    contour.forEach(([nx, ny], idx) => {
      const jx = (hash2(idx * 3.1 + step) - 0.5) * 5;
      const jy = (hash2(idx * 7.7 + step) - 0.5) * 5;
      const px = nx * W + jx;
      const py = ny * H + jy;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.shadowColor = "rgba(0,0,0,0.42)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetX = 10;
    ctx.shadowOffsetY = 14;
    ctx.strokeStyle = "#F6F6F2";
    ctx.lineWidth = 30;
    ctx.stroke();
    ctx.fillStyle = "#F6F6F2";
    ctx.fill();
    ctx.restore();

    ctx.drawImage(subjectCanvas, 0, 0);
  }

  function drawDoodleBoilContour(ctx, contour, step, strokeColor) {
    if (!contour || contour.length < 6) return;
    ctx.save();
    ctx.strokeStyle = strokeColor || "#FFFFFF";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let pass = 0; pass < 2; pass++) {
      ctx.lineWidth = pass === 0 ? 7.5 : 4.2;
      ctx.globalAlpha = pass === 0 ? 0.94 : 0.72;
      ctx.beginPath();
      for (let i = 0; i <= contour.length; i++) {
        const pt = contour[i % contour.length];
        const jit = pass === 0 ? 11 : 15;
        const px = pt[0] * W + (hash2(i * 4.3 + step * 11 + pass * 31) - 0.5) * jit;
        const py = pt[1] * H + (hash2(i * 6.9 + step * 17 + pass * 47) - 0.5) * jit;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBoilStickers(ctx, step, accentColor) {
    const acc = accentColor || "#F8E479";
    const ox = Math.sin(step * 1.9) * 3;
    const oy = Math.cos(step * 2.3) * 3;
    // Left pink crayon heart
    ctx.save();
    ctx.translate(295 + ox, 570 + oy);
    ctx.rotate(-0.18 + (hash2(step + 3) - 0.5) * 0.08);
    ctx.fillStyle = "rgba(217, 83, 111, 0.72)";
    ctx.strokeStyle = "#F9D5DE";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.bezierCurveTo(-36, -16, -62, 22, 0, 62);
    ctx.bezierCurveTo(62, 22, 36, -16, 0, 18);
    ctx.fill();
    ctx.stroke();
    // Little radiating rays around heart
    ctx.strokeStyle = acc;
    ctx.lineWidth = 4;
    [[34, -22, 48, -32], [44, 0, 62, -2], [32, 22, 46, 30]].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
    ctx.restore();

    // Right 4-point sparkle cluster
    const drawSparkle = (cx, cy, r, fill, rot) => {
      ctx.save();
      ctx.translate(cx + ox * 0.8, cy - oy * 0.8);
      ctx.rotate(rot);
      ctx.fillStyle = fill;
      ctx.strokeStyle = "#FFF9C4";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : r * 0.28;
        const a = (i * Math.PI) / 4;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };
    drawSparkle(740, 560, 48, hexToRgba(acc, 0.88), 0.14 + (hash2(step + 9) - 0.5) * 0.1);
    drawSparkle(796, 616, 22, "rgba(255, 255, 255, 0.9)", -0.1 + (hash2(step + 12) - 0.5) * 0.1);
    drawSparkle(786, 512, 16, hexToRgba(acc, 0.85), 0.22);
  }

  function drawGlassTypeCanvas(ctx, bgImage, word, progress, fontImpact) {
    if (!bgImage) return;
    const t = easeOutCubic(progress);
    const yOffset = lerp(120, 0, t);
    const alpha = clamp01(progress * 3.5);
    const text = String(word || "CLAUDE").toUpperCase();
    const fontSize = text.length <= 6 ? 278 : Math.max(150, Math.floor(1380 / text.length));

    offGlass = ensureCanvas(offGlass, W, H);
    const gctx = offGlass.getContext("2d");
    gctx.clearRect(0, 0, W, H);

    gctx.save();
    gctx.font = `700 ${fontSize}px "${fontImpact || "Anton"}", "Be Vietnam Pro", sans-serif`;
    gctx.textAlign = "center";
    gctx.textBaseline = "middle";
    const cx = W / 2;
    const cy = 545 + yOffset;

    // 1. Extruded 3D thickness shadow layers
    for (let d = 14; d >= 2; d -= 2) {
      gctx.fillStyle = `rgba(10, 14, 12, ${0.09 * alpha})`;
      gctx.fillText(text, cx + d * 0.7, cy + d * 1.1);
    }

    // 2. Refracted live background inside glyph clip
    gctx.save();
    gctx.beginPath();
    // Clip via destination-in on temp text mask
    gctx.fillStyle = "#FFFFFF";
    gctx.fillText(text, cx, cy);
    gctx.globalCompositeOperation = "source-in";
    // Draw distorted/magnified L0 background inside the letters for real optical glass refraction
    gctx.filter = "blur(3px) contrast(1.18) brightness(1.14)";
    gctx.drawImage(bgImage, -75, -110, W * 1.14, H * 1.14);
    gctx.filter = "none";
    gctx.restore();

    // 3. Translucent frosted sheen gradient inside letters
    gctx.save();
    gctx.globalCompositeOperation = "source-atop";
    const grad = gctx.createLinearGradient(0, cy - fontSize * 0.6, 0, cy + fontSize * 0.6);
    grad.addColorStop(0, `rgba(255, 255, 255, ${0.38 * alpha})`);
    grad.addColorStop(0.45, `rgba(255, 255, 255, ${0.08 * alpha})`);
    grad.addColorStop(0.75, `rgba(195, 230, 255, ${0.14 * alpha})`);
    grad.addColorStop(1, `rgba(255, 255, 255, ${0.30 * alpha})`);
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, W, H);
    gctx.restore();

    // 4. Crisp specular glass rim highlights (chromatic + white bevel)
    gctx.save();
    gctx.globalAlpha = alpha;
    gctx.lineJoin = "round";
    gctx.strokeStyle = "rgba(170, 235, 255, 0.28)";
    gctx.lineWidth = 7;
    gctx.strokeText(text, cx - 2, cy - 2);

    gctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    gctx.lineWidth = 3.2;
    gctx.strokeText(text, cx - 1.5, cy - 1.5);

    gctx.strokeStyle = "rgba(25, 32, 30, 0.55)";
    gctx.lineWidth = 2.5;
    gctx.strokeText(text, cx + 2, cy + 2.5);
    gctx.restore();

    gctx.restore();
    ctx.drawImage(offGlass, 0, 0);
  }

  // ── DOM Layer Builders (L1 / L3 / L4) ──────────────────────────────────────
  function orbitThumbSVG(idx, accent) {
    const c = esc(accent || "#F8E479");
    switch (idx % 5) {
      case 0: // Audio waveform timeline
        return `<svg viewBox="0 0 160 88" width="100%" height="100%">
          <rect x="6" y="42" width="148" height="4" rx="2" fill="rgba(255,255,255,0.12)"/>
          ${[16, 30, 52, 38, 66, 44, 72, 34, 58, 28, 46, 20].map((h, k) =>
            `<rect x="${12 + k * 12}" y="${44 - h / 2}" width="6" height="${h}" rx="3" fill="${k < 7 ? c : "rgba(255,255,255,0.34)"}"/>`
          ).join("")}
          <line x1="94" y1="6" x2="94" y2="82" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="3 3"/>
        </svg>`;
      case 1: // Growth chart curve
        return `<svg viewBox="0 0 160 88" width="100%" height="100%">
          <path d="M12 70 L46 66 L76 58 L108 38 L146 14" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M12 70 L46 66 L76 58 L108 38 L146 14 L146 78 L12 78 Z" fill="${c}" opacity="0.16"/>
          <circle cx="146" cy="14" r="5" fill="#FFFFFF" stroke="${c}" stroke-width="2.5"/>
        </svg>`;
      case 2: // 9:16 video play reticle
        return `<svg viewBox="0 0 160 88" width="100%" height="100%">
          <rect x="52" y="8" width="56" height="72" rx="10" fill="rgba(255,255,255,0.06)" stroke="${c}" stroke-width="2"/>
          <polygon points="74,34 74,54 92,44" fill="${c}"/>
          <path d="M22 20 L34 20 M22 20 L22 32 M138 20 L126 20 M138 20 L138 32 M22 68 L34 68 M22 68 L22 56 M138 68 L126 68 M138 68 L138 56" stroke="rgba(255,255,255,0.38)" stroke-width="2" fill="none"/>
        </svg>`;
      case 3: // Speed / Retention bars
        return `<svg viewBox="0 0 160 88" width="100%" height="100%">
          ${[0.52, 0.88, 0.68, 0.96].map((w, k) =>
            `<rect x="14" y="${12 + k * 18}" width="132" height="10" rx="5" fill="rgba(255,255,255,0.1)"/>
             <rect x="14" y="${12 + k * 18}" width="${Math.round(132 * w)}" height="10" rx="5" fill="${k === 3 ? c : "rgba(255,255,255,0.72)"}"/>`
          ).join("")}
        </svg>`;
      default: // Color grade 3-wheel LUT rings
        return `<svg viewBox="0 0 160 88" width="100%" height="100%">
          <circle cx="54" cy="44" r="24" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="2.5"/>
          <circle cx="80" cy="44" r="24" fill="none" stroke="${c}" stroke-width="3"/>
          <circle cx="106" cy="44" r="24" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="2.5"/>
          <circle cx="80" cy="44" r="5" fill="${c}"/>
        </svg>`;
    }
  }

  function renderOrbitCardsHTML(cards, p, isFront, ds) {
    const list = cards && cards.length ? cards : [{ title: "AI Reels", tag: "FX", accent: "#F8E479" }];
    const n = list.length;
    const cx = W / 2;
    const cy = 945;
    const rx = 415;
    const ry = 175;
    const tiltY = -42;

    const enter = easeOutCubic(clamp01(p / 0.22));
    const curRx = lerp(rx * 0.74, rx, enter);
    const curRy = lerp(ry * 0.74, ry, enter);
    const rotOffset = p * Math.PI * 1.45 + (1 - enter) * 0.55 + 0.42;

    // Split Orbital Halo Track SVG (rear arc L1 / front arc L3)
    const trackAccent = esc((ds && ds.accent) || "#F8E479");
    const steps = 36;
    const pts = [];
    for (let s = 0; s <= steps; s++) {
      const th = (s / steps) * Math.PI * 2;
      const zz = Math.cos(th);
      if ((isFront && zz >= -0.04) || (!isFront && zz <= 0.04)) {
        const px = cx + Math.sin(th) * curRx;
        const py = cy + zz * curRy + Math.sin(th) * tiltY;
        pts.push({ px, py, th });
      }
    }
    let trackSvg = "";
    if (pts.length > 1) {
      // Split continuous arc segments when crossing z=0
      const dStr = pts
        .map((pt, idx) => `${idx === 0 || Math.abs(pt.px - pts[idx - 1].px) > 120 ? "M" : "L"}${pt.px.toFixed(1)} ${pt.py.toFixed(1)}`)
        .join(" ");
      trackSvg = `<svg class="orbit-track" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
        <path d="${dStr}" fill="none" stroke="${trackAccent}" stroke-width="${isFront ? 2.5 : 1.6}" stroke-dasharray="${isFront ? "none" : "8 8"}" opacity="${(enter * (isFront ? 0.36 : 0.2)).toFixed(3)}"/>
      </svg>`;
    }

    const items = [];
    for (let i = 0; i < n; i++) {
      const base = (i / n) * Math.PI * 2;
      const angle = base + rotOffset;
      const z = Math.cos(angle);
      if ((isFront && z < 0) || (!isFront && z >= 0)) continue;
      const x = cx + Math.sin(angle) * curRx;
      const y = cy + z * curRy + Math.sin(angle) * tiltY;
      const sc = lerp(0.64, 1.04, (z + 1) / 2);
      const rotY = Math.sin(angle) * -50;
      const rotX = z * 6;
      const blur = z < 0 ? lerp(2.5, 0.4, z + 1) : 0;
      const bright = z < 0 ? lerp(0.56, 0.80, z + 1) : 1.0;
      const alpha = enter * (z < 0 ? lerp(0.74, 0.94, z + 1) : 1.0);
      const card = list[i % list.length];
      const isStrict = ds && ds.themeMode === "brand_strict";
      const accentColor = isStrict ? ds.accent : (card.accent || (ds && ds.accent) || "#F8E479");
      items.push({ i, x, y, z, sc, rotY, rotX, blur, bright, alpha, card, accentColor });
    }
    items.sort((a, b) => a.z - b.z);
    const cardsHtml = items
      .map(
        ({ i, x, y, z, sc, rotY, rotX, blur, bright, alpha, card, accentColor }) => `
      <div class="orbit-card" style="
        left:${x.toFixed(1)}px; top:${y.toFixed(1)}px;
        opacity:${alpha.toFixed(3)};
        border-color:${z >= 0.45 ? hexToRgba(accentColor, 0.52) : "rgba(255,255,255,0.22)"};
        transform:translate(-50%,-50%) perspective(950px) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) scale(${sc.toFixed(3)});
        filter:brightness(${bright.toFixed(2)})${blur > 0.1 ? ` blur(${blur.toFixed(2)}px)` : ""};
        box-shadow:0 22px 52px rgba(0,0,0,0.65)${z > 0.35 ? `, 0 0 28px ${hexToRgba(accentColor, 0.22)}` : ""};
      ">
        <div class="orbit-tag" style="background:${esc(accentColor)}">${esc(card.tag)}</div>
        <div class="orbit-thumb" style="border-color:${hexToRgba(accentColor, 0.24)}">${orbitThumbSVG(i, accentColor)}</div>
        <div class="orbit-title">${esc(card.title)}</div>
      </div>`
      )
      .join("");
    return trackSvg + cardsHtml;
  }

  function renderCouchWallHTML(labels, p) {
    const rows = [0, 1, 2];
    const items = labels && labels.length ? labels : ["AI Reels"];
    return `
      <div class="couch-wall">
        ${rows
          .map((r) => {
            const dir = r % 2 === 0 ? -1 : 1;
            const shift = ((p * 360 * dir) % 340) - (dir > 0 ? 340 : 0);
            const tiles = Array.from({ length: 6 }, (_, idx) => {
              const txt = items[(idx + r * 2) % items.length];
              return `<div class="cw-tile">
                <div class="cw-chip">0${((idx + r) % 4) + 1}</div>
                <div class="cw-txt">${esc(txt)}</div>
              </div>`;
            }).join("");
            return `<div class="cw-row" style="transform:translateX(${shift.toFixed(1)}px)">${tiles}</div>`;
          })
          .join("")}
      </div>`;
  }

  function renderUIWorldHTML(props, p) {
    const full = String(props.prompt || "Edit my reel in my style|");
    const clean = full.replace(/\|$/, "");
    const typedLen = Math.floor(clamp01(p * 1.25) * clean.length);
    const shown = clean.slice(0, typedLen);
    const caret = Math.floor(p * 12) % 2 === 0 ? "|" : "";
    const slideY = lerp(50, 0, easeOutCubic(clamp01(p * 2.4)));
    return `
      <div class="ui-world-stage">
        <div class="ui-wordmark" style="opacity:${clamp01(p * 3).toFixed(2)}">${esc(props.wordmark || "Claude")}</div>
        <div class="ui-prompt-card" style="transform:translateY(${slideY.toFixed(1)}px)">
          <div class="ui-prompt-text">${esc(shown)}<span class="ui-caret">${caret}</span></div>
          <div class="ui-prompt-foot">
            <div class="ui-icons"><span>+</span><span>⇄</span></div>
            <div class="ui-send">↑</div>
          </div>
        </div>
      </div>`;
  }

  function renderPhoneMockupHTML(props, p) {
    const slideY = lerp(220, 0, easeOutCubic(clamp01(p * 2.2)));
    const donePulse = p > 0.65 ? 1 + Math.sin((p - 0.65) * 18) * 0.04 : 1;
    const steps = props.steps || ["Best takes picked", "Captions on", "Effects added"];
    const doneCount = Math.floor(clamp01((p - 0.15) * 1.45) * (steps.length + 0.5));
    return `
      <div class="phone-mockup-wrap" style="transform:translateY(${slideY.toFixed(1)}px) perspective(1100px) rotateY(-18deg) rotateZ(4deg)">
        <div class="phone-notch"></div>
        <div class="phone-screen">
          <div class="phone-head">${esc(props.title || "Edit my clips into a reel")}</div>
          <div class="phone-steps">
            ${steps
              .map((s, i) => {
                const ok = i < doneCount;
                return `<div class="phone-step ${ok ? "is-ok" : ""}">
                  <span class="phone-dot">${ok ? "✓" : ""}</span>
                  <span>${esc(s)}</span>
                </div>`;
              })
              .join("")}
          </div>
          <div class="phone-done" style="transform:scale(${donePulse.toFixed(3)})">${esc(props.cta || "Done")}</div>
        </div>
      </div>`;
  }

  function renderChecklistHTML(props, p) {
    const items = props.items || ["Drop your clips", "Trigger the skill", "Post it"];
    const checkedCount =
      props.forceCount != null
        ? p < 0.28
          ? Math.max(0, Number(props.forceCount) - 1)
          : Number(props.forceCount)
        : Math.min(items.length, Math.floor(clamp01(p * 1.3) * (items.length + 0.8)));
    const enter = easeOutCubic(clamp01(p * 3));
    return `
      <div class="glass-checklist" style="opacity:${enter.toFixed(2)}; transform:translateY(${lerp(45, 0, enter).toFixed(1)}px)">
        <div class="cl-head">
          <span class="cl-eyebrow">${esc(props.eyebrow || "✦ EDIT WITH CLAUDE")}</span>
          <span class="cl-badge">${checkedCount} of ${items.length}</span>
        </div>
        <div class="cl-list">
          ${items
            .map((label, idx) => {
              const on = idx < checkedCount;
              return `<div class="cl-row ${on ? "is-checked" : ""}">
                <span class="cl-circle">${on ? "✓" : ""}</span>
                <span class="cl-text">${esc(label)}</span>
              </div>`;
            })
            .join("")}
        </div>
      </div>`;
  }

  function renderHeadlineWallHTML(props, p) {
    const layouts = [
      { x: 64, y: 390, w: 330, r: -4.5 },
      { x: 675, y: 375, w: 345, r: 3.8 },
      { x: 105, y: 695, w: 285, r: -2.2 },
      { x: 650, y: 690, w: 325, r: 4.6 }
    ];
    const cards = props.cards || [];
    const cardsHTML = cards
      .slice(0, 4)
      .map((c, idx) => {
        const pos = layouts[idx % layouts.length];
        const localT = clamp01((p - idx * 0.08) / 0.36);
        const sc = localT <= 0 ? 0.5 : lerp(0.5, 1, springOut(localT));
        const op = clamp01(localT * 2.5);
        return `<div class="hw-card" style="left:${pos.x}px; top:${pos.y}px; width:${pos.w}px; opacity:${op.toFixed(2)}; transform:rotate(${pos.r}deg) scale(${sc.toFixed(3)})">
          <div class="hw-tag">${esc(c.tag)}</div>
          <div class="hw-title">${esc(c.text)}</div>
        </div>`;
      })
      .join("");

    const searchT = clamp01((p - 0.25) / 0.35);
    const searchSc = searchT <= 0 ? 0.7 : lerp(0.7, 1, springOut(searchT));
    return `
      <div class="hw-wrap">
        ${cardsHTML}
        <div class="hw-search" style="opacity:${clamp01(searchT * 2).toFixed(2)}; transform:rotate(-2deg) scale(${searchSc.toFixed(3)})">
          <span class="hw-mag">⌕</span>
          <span>${esc(props.search || "can claude edit videos")}|</span>
        </div>
      </div>`;
  }

  function renderChartGrowHTML(props, p, ds) {
    const acc = (ds && ds.accent) || "#F8E479";
    const glow = (ds && ds.accentGlow) || "#C8CE71";
    const pts = props.points || [[0.03, 0.68], [0.22, 0.67], [0.40, 0.69], [0.66, 0.56], [0.80, 0.43], [0.95, 0.16]];
    const drawP = easeInOutCubic(clamp01(p * 1.18));
    const maxSeg = pts.length - 1;
    const exactIdx = drawP * maxSeg;
    const fullSegs = Math.floor(exactIdx);
    const frac = exactIdx - fullSegs;

    const mapped = pts.map(([nx, ny]) => [nx * W, ny * H]);
    const activePts = mapped.slice(0, fullSegs + 1);
    if (fullSegs < maxSeg) {
      const a = mapped[fullSegs];
      const b = mapped[fullSegs + 1];
      activePts.push([lerp(a[0], b[0], frac), lerp(a[1], b[1], frac)]);
    }

    const splitIdx = Math.min(2, activePts.length - 1);
    const basePts = activePts.slice(0, splitIdx + 1);
    const surgePts = activePts.length > splitIdx ? activePts.slice(splitIdx) : [];
    const toStr = (arr) => arr.map((pt) => `${pt[0].toFixed(1)},${pt[1].toFixed(1)}`).join(" ");
    const tip = activePts[activePts.length - 1];

    let grid = "";
    for (let x = 108; x < W; x += 108) grid += `<line x1="${x}" y1="160" x2="${x}" y2="1650" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>`;
    for (let y = 220; y < 1650; y += 160) grid += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>`;

    const dots = mapped
      .map(([x, y], idx) => {
        if (idx > exactIdx + 0.02) return "";
        const isSurge = idx >= 3;
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isSurge ? 11 : 8}" fill="#121412" stroke="${isSurge ? acc : "#FFFFFF"}" stroke-width="4"/>`;
      })
      .join("");

    return `
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
        <defs>
          <filter id="neonBloom" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="12" result="blur1"/>
            <feGaussianBlur stdDeviation="28" result="blur2"/>
            <feMerge>
              <feMergeNode in="blur2"/>
              <feMergeNode in="blur1"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          <radialGradient id="tipGlow">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="1"/>
            <stop offset="30%" stop-color="${acc}" stop-opacity="0.9"/>
            <stop offset="70%" stop-color="${glow}" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="${glow}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        ${grid}
        ${basePts.length >= 2 ? `<polyline points="${toStr(basePts)}" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` : ""}
        ${surgePts.length >= 2 ? `<polyline points="${toStr(surgePts)}" fill="none" stroke="${acc}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" filter="url(#neonBloom)"/>` : ""}
        ${dots}
        ${tip ? `<circle cx="${tip[0].toFixed(1)}" cy="${tip[1].toFixed(1)}" r="54" fill="url(#tipGlow)"/>` : ""}
      </svg>`;
  }

  function renderPullBackOverlayHTML(props, p) {
    const enter = easeOutCubic(clamp01((p - 0.12) * 2.2));
    const tasks = props.tasks || ["Transcribed the take", "Cut 17 effect slots", "Built every effect", "Captions added", "Graded and mixed"];
    const doneIdx = Math.floor(clamp01((p - 0.2) * 1.4) * tasks.length);
    const waveBars = Array.from({ length: 42 }, (_, i) => {
      const h = 10 + Math.floor(hash2(i * 5.1) * 34);
      const active = i / 42 <= clamp01((p - 0.15) * 1.2);
      return `<span class="pb-bar ${active ? "is-on" : ""}" style="height:${h}px"></span>`;
    }).join("");

    return `
      <div class="pb-hud" style="opacity:${enter.toFixed(2)}">
        <div class="pb-popover" style="transform:translateX(${lerp(-60, 0, enter).toFixed(1)}px)">
          <div class="pb-pop-head"><span class="pb-blue-dot"></span>${esc(props.statusHead || "Working on")}</div>
          <div class="pb-pop-list">
            ${tasks
              .map((t, i) => {
                const isDone = i < doneIdx;
                const isCurr = i === doneIdx;
                return `<div class="pb-task ${isDone ? "is-done" : isCurr ? "is-curr" : "is-wait"}">
                  <span class="pb-ico">${isDone ? "✓" : isCurr ? "◐" : "○"}</span>
                  <span>${esc(t)}</span>
                </div>`;
              })
              .join("")}
          </div>
        </div>
        <div class="pb-wave-card">
          <div class="pb-wave-head"><span class="pb-blue-dot"></span>${esc(props.renderLabel || "rendering")}</div>
          <div class="pb-wave-bars">${waveBars}</div>
        </div>
      </div>`;
  }

  function renderPaperCutBackHTML(props, step) {
    const palette = [
      { bg: "#2142A8", fg: "#ECECE6", font: "Be Vietnam Pro" },
      { bg: "#ECECE6", fg: "#141414", font: "Playfair Display" },
      { bg: "#B01E2B", fg: "#ECECE6", font: "Anton" },
      { bg: "#F5E25E", fg: "#141414", font: "Anton" },
      { bg: "#141414", fg: "#ECECE6", font: "Playfair Display" }
    ];
    const renderWord = (word, yTop, seedOffset) => {
      const chars = String(word).split("");
      return `<div class="pc-word" style="top:${yTop}px">
        ${chars
          .map((ch, idx) => {
            const st = palette[(idx + seedOffset) % palette.length];
            const rot = ((hash2(idx * 7 + step * 3 + seedOffset) - 0.5) * 10).toFixed(1);
            const dy = ((hash2(idx * 11 + step * 5 + seedOffset) - 0.5) * 10).toFixed(1);
            return `<span class="pc-tile" style="background:${st.bg}; color:${st.fg}; font-family:'${st.font}',sans-serif; transform:translateY(${dy}px) rotate(${rot}deg)">${esc(ch)}</span>`;
          })
          .join("")}
      </div>`;
    };
    return `<div class="pc-ransom">${renderWord(props.topWord || "PAPER", 250, 0)}${renderWord(props.bottomWord || "CUT", 435, 3)}</div>`;
  }

  function renderCoverStoryBackHTML(props, p) {
    const t = easeOutQuart(clamp01(p * 1.45));
    const slideY = lerp(220, 0, t);
    const masthead = String(props.masthead || "STUDIO");
    const fontSize = masthead.length <= 6 ? 205 : Math.max(96, Math.floor(1320 / masthead.length));
    return `
      <div class="cs-masthead-mask">
        <div class="cs-masthead" style="font-size:${fontSize}px; transform:translateY(${slideY.toFixed(1)}px)">${esc(masthead)}</div>
      </div>`;
  }

  function renderCoverStoryFrontHTML(props, p) {
    const t = easeOutCubic(clamp01(p * 1.6));
    const qShift = lerp(40, 0, t);
    return `
      <div class="cs-front" style="opacity:${t.toFixed(2)}">
        <div class="cs-hairline"></div>
        <div class="cs-meta-left">${esc(props.leftMeta || "THE AI ISSUE")}</div>
        <div class="cs-meta-right">${esc(props.rightMeta || "NO EDITOR REQUIRED")}</div>
        <div class="cs-lower" style="transform:translateY(${qShift.toFixed(1)}px)">
          <div class="cs-kicker">${esc(props.kicker || "HOW IT WAS MADE")}</div>
          <div class="cs-quote">${esc(props.quote || "Claude edited this reel")}</div>
        </div>
      </div>`;
  }

  function renderSocialCTAHTML(props, p, ds) {
    const cardSlide = lerp(920, 0, easeOutCubic(clamp01(p / 0.20)));

    // Support pre-approved custom End Card image directly from Excel / _Brand kit
    if (props.endCardImageUrl) {
      return `<div class="sc-endcard-wrap" style="transform:translateY(${cardSlide.toFixed(1)}px)"><img class="sc-endcard-img" src="${props.endCardImageUrl}" alt=""/></div>`;
    }

    const plat = String(props.platform || "tiktok").toLowerCase();
    let drawerY = 100;
    if (p >= 0.18 && p < 0.72) {
      if (p < 0.30) drawerY = lerp(100, 0, easeOutCubic((p - 0.18) / 0.12));
      else if (p < 0.62) drawerY = 0;
      else drawerY = lerp(0, 100, easeOutCubic((p - 0.62) / 0.10));
    }

    const kw = String(props.keyword || "BÌNH LUẬN");
    const typedCount = p < 0.30 ? 0 : p >= 0.48 ? kw.length : Math.floor(((p - 0.30) / 0.18) * kw.length);
    const isPosted = p >= 0.52;
    const typedText = isPosted ? "" : kw.slice(0, typedCount);

    const isFollowed = p >= 0.84;
    const tapPulse = p >= 0.78 && p <= 0.88 ? Math.sin(((p - 0.78) / 0.10) * Math.PI) : 0;

    const dispName = props.name || "Kênh Video";
    const handle = props.handle || dispName.toLowerCase().replace(/\s+/g, ".");
    const initial = dispName.trim().slice(0, 2).toUpperCase();
    const avatarHTML = props.avatarUrl
      ? `<div class="sc-avatar-box"><img class="sc-avatar-img" src="${props.avatarUrl}" alt=""/></div>`
      : `<div class="sc-avatar-box">${esc(initial)}</div>`;

    // Zero-Fabrication: only render stats row if explicit real numbers are provided
    const hasStats = props.posts != null || props.followers != null || props.following != null || props.likes != null;
    const gridThumbs = Array.isArray(props.gridThumbs) ? props.gridThumbs : [];
    const renderGrid = () => {
      const labels = props.gridLabels || ["VIDEO 01", "VIDEO 02", "VIDEO 03"];
      return `<div class="sc-grid">${[0, 1, 2]
        .map((i) => `<div class="sc-grid-item g${i + 1}">${gridThumbs[i] ? `<img src="${gridThumbs[i]}" alt=""/>` : ""}<span>${esc(labels[i] || "")}</span></div>`)
        .join("")}</div>`;
    };

    const followLabel = isFollowed
      ? props.followingBtn || (plat === "instagram" ? "Following" : "Đang theo dõi")
      : props.follow || (plat === "facebook" ? "+ Theo dõi" : plat === "tiktok" ? "Follow" : "Follow");

    const drawerTitle = plat === "instagram" ? "Comments" : "Bình luận";
    const drawerPh = plat === "facebook" ? "Viết bình luận công khai..." : "Thêm bình luận...";
    const sendLbl = plat === "tiktok" ? "↑" : plat === "facebook" ? "Gửi" : "Post";

    const drawerHTML = `
      <div class="sc-drawer" style="transform:translateY(${drawerY.toFixed(1)}%)">
        <div class="sc-drawer-handle"></div>
        <div class="sc-drawer-title">${drawerTitle}</div>
        <div class="sc-comment-body">
          ${
            isPosted
              ? `<div class="sc-comment-row">
                  <div class="sc-c-ava"></div>
                  <div class="sc-c-txt"><b>bạn <span class="sc-now">vừa xong</span></b><div>${esc(kw)}</div></div>
                  <div class="sc-heart">♥</div>
                </div>`
              : `<div class="sc-comment-empty">${esc(props.bio1 || "Để lại bình luận ngay bên dưới")}</div>`
          }
        </div>
        <div class="sc-emoji-row">❤️  🙌  🔥  👏  😢  😍  😮  😂</div>
        <div class="sc-input-row">
          <div class="sc-c-ava sm"></div>
          <div class="sc-input-box">${typedText ? `<span>${esc(typedText)}</span>` : `<span class="sc-ph">${drawerPh}</span>`}</div>
          <div class="sc-post-pill ${typedText || isPosted ? "is-ready" : ""}">${sendLbl}</div>
        </div>
      </div>`;

    if (plat === "facebook") {
      const coverHTML = props.coverUrl ? `<img src="${props.coverUrl}" alt=""/>` : "";
      return `
        <div class="sc-card is-facebook" style="transform:translateY(${cardSlide.toFixed(1)}px)">
          <div class="fb-cover">${coverHTML}</div>
          <div class="fb-body">
            <div class="fb-head-row">
              ${avatarHTML}
              <div style="padding-bottom:6px">
                <div class="sc-name">${esc(dispName)} <span class="sc-ver">✓</span></div>
                ${props.followers ? `<div style="font-size:18px;color:rgba(255,255,255,0.65)">${esc(props.followers)} người theo dõi</div>` : ""}
              </div>
            </div>
            <div class="sc-bio">
              ${props.bio1 ? `<div class="sc-sig">${esc(props.bio1)}</div>` : ""}
              ${props.bio2 ? `<div>${esc(props.bio2)}</div>` : ""}
            </div>
            <div class="sc-actions">
              <div class="sc-follow-btn ${isFollowed ? "is-following" : ""}" style="transform:scale(${(1 - tapPulse * 0.08).toFixed(3)})">
                ${esc(followLabel)}
                ${tapPulse > 0.1 ? `<span class="sc-ripple" style="opacity:${tapPulse.toFixed(2)}; transform:scale(${(0.7 + tapPulse * 0.9).toFixed(2)})"></span>` : ""}
              </div>
              <div class="sc-msg-btn">Nhắn tin</div>
            </div>
            <div class="fb-tabs"><span>Reels</span><span>Bài viết</span><span>Giới thiệu</span></div>
            ${renderGrid()}
          </div>
          ${drawerHTML}
        </div>`;
    }

    if (plat === "tiktok") {
      return `
        <div class="sc-card is-tiktok" style="transform:translateY(${cardSlide.toFixed(1)}px)">
          <div class="sc-topbar">
            <span>‹ ${esc(dispName)}</span>
            <span class="sc-plat-pill">TikTok</span>
          </div>
          <div class="tt-center">
            ${avatarHTML}
            <div class="tt-handle">@${esc(handle)}</div>
            ${
              hasStats
                ? `<div class="sc-stats" style="width:100%; margin:4px 0">
                    ${props.following != null ? `<div><b>${esc(props.following)}</b><span>Đang follow</span></div>` : ""}
                    ${props.followers != null ? `<div><b>${esc(props.followers)}</b><span>Follower</span></div>` : ""}
                    ${props.likes != null ? `<div><b>${esc(props.likes)}</b><span>Thích</span></div>` : ""}
                  </div>`
                : ""
            }
          </div>
          <div class="sc-actions">
            <div class="sc-follow-btn ${isFollowed ? "is-following" : ""}" style="transform:scale(${(1 - tapPulse * 0.08).toFixed(3)})">
              ${esc(followLabel)}
              ${tapPulse > 0.1 ? `<span class="sc-ripple" style="opacity:${tapPulse.toFixed(2)}; transform:scale(${(0.7 + tapPulse * 0.9).toFixed(2)})"></span>` : ""}
            </div>
            <div class="sc-msg-btn">Nhắn tin</div>
          </div>
          <div class="sc-bio" style="text-align:center">
            ${props.bio1 ? `<div class="sc-sig">${esc(props.bio1)}</div>` : ""}
            ${props.bio2 ? `<div>${esc(props.bio2)}</div>` : ""}
          </div>
          ${renderGrid()}
          ${drawerHTML}
        </div>`;
    }

    // Instagram
    return `
      <div class="sc-card is-instagram" style="transform:translateY(${cardSlide.toFixed(1)}px)">
        <div class="sc-topbar">
          <span>‹ ${esc(handle)} <span class="sc-ver">✓</span></span>
          <span class="sc-plat-pill">Instagram</span>
        </div>
        <div class="sc-profile-row">
          ${avatarHTML}
          ${
            hasStats
              ? `<div class="sc-stats">
                  ${props.posts != null ? `<div><b>${esc(props.posts)}</b><span>bài viết</span></div>` : ""}
                  ${props.followers != null ? `<div><b>${esc(props.followers)}</b><span>follower</span></div>` : ""}
                  ${props.following != null ? `<div><b>${esc(props.following)}</b><span>đang theo dõi</span></div>` : ""}
                </div>`
              : `<div class="sc-bio" style="margin:0"><div class="sc-name">${esc(dispName)}</div>${props.bio1 ? `<div class="sc-sig">${esc(props.bio1)}</div>` : ""}</div>`
          }
        </div>
        ${
          hasStats
            ? `<div class="sc-bio">
                <div class="sc-name">${esc(dispName)}</div>
                ${props.bio1 ? `<div class="sc-sig">${esc(props.bio1)}</div>` : ""}
                ${props.bio2 ? `<div>${esc(props.bio2)}</div>` : ""}
              </div>`
            : props.bio2
            ? `<div class="sc-bio"><div>${esc(props.bio2)}</div></div>`
            : ""
        }
        <div class="sc-actions">
          <div class="sc-follow-btn ${isFollowed ? "is-following" : ""}" style="transform:scale(${(1 - tapPulse * 0.08).toFixed(3)})">
            ${esc(followLabel)}
            ${tapPulse > 0.1 ? `<span class="sc-ripple" style="opacity:${tapPulse.toFixed(2)}; transform:scale(${(0.7 + tapPulse * 0.9).toFixed(2)})"></span>` : ""}
          </div>
          <div class="sc-msg-btn">Nhắn tin</div>
        </div>
        ${renderGrid()}
        ${drawerHTML}
      </div>`;
  }

  function renderCaptionsHTML(captionState, hasSocialCTA, safeMode, liftBottom = false) {
    if (!captionState || !captionState.text) return "";
    const p = clamp01(captionState.progress ?? 0.5);
    const dur = Math.max(0.4, captionState.duration || 1.5);
    const fadeWindow = Math.min(0.22, 0.20 / dur);

    let blur = 0;
    let sc = 1;
    let op = 1;
    if (p < fadeWindow) {
      const k = easeOutCubic(p / fadeWindow);
      blur = (1 - k) * 14;
      sc = lerp(0.92, 1, k);
      op = k;
    } else if (p > 1 - fadeWindow) {
      const k = easeOutCubic((1 - p) / fadeWindow);
      blur = (1 - k) * 14;
      sc = lerp(0.92, 1, k);
      op = k;
    }

    // Parse **keyword** while preserving natural Vietnamese word order:
    // - If **keyword** is solely at the end after a non-empty base, render crisp 2-tier stack
    // - Otherwise render inline flow with enlarged #F8E479 highlight so word order is NEVER scrambled!
    const raw = String(captionState.text).trim();
    const parts = raw.split(/(\*\*.*?\*\*)/g).filter((s) => s.length > 0);
    const trimmedParts = parts.map((s) => s.trim()).filter(Boolean);
    const isCleanTwoTier =
      trimmedParts.length === 2 &&
      !trimmedParts[0].startsWith("**") &&
      trimmedParts[1].startsWith("**") &&
      trimmedParts[1].endsWith("**");

    const posClass = hasSocialCTA || captionState.position === "top"
      ? "pos-top"
      : safeMode === "ads"
      ? "pos-ads"
      : "pos-organic";

    let bodyHTML = "";
    if (isCleanTwoTier) {
      bodyHTML = `<div class="cap-base">${esc(trimmedParts[0])}</div><div class="cap-hero">${esc(trimmedParts[1].slice(2, -2))}</div>`;
    } else {
      const inlineHTML = parts
        .map((seg) => {
          if (seg.startsWith("**") && seg.endsWith("**")) {
            return `<span class="cap-inline-hero">${esc(seg.slice(2, -2))}</span>`;
          }
          return `<span class="cap-inline-base">${esc(seg)}</span>`;
        })
        .join("");
      bodyHTML = `<div class="cap-flow">${inlineHTML}</div>`;
    }

    const liftStyle =
      liftBottom && posClass !== "pos-top"
        ? `bottom:${safeMode === "ads" ? 740 : 660}px; `
        : "";
    return `
      <div class="kinetic-cap ${posClass}" style="${liftStyle}opacity:${op.toFixed(3)}; filter:blur(${blur.toFixed(2)}px); transform:translateX(-50%) scale(${sc.toFixed(3)})">
        ${bodyHTML}
      </div>`;
  }

  // ── Main Unified Frame Renderer ────────────────────────────────────────────
  function renderFrame(ctxObj, state) {
    const {
      cL0, cL1, cL2,
      domL1, domL3, domL4
    } = ctxObj;

    const ctx0 = cL0.getContext("2d");
    const ctx1 = cL1.getContext("2d");
    const ctx2 = cL2.getContext("2d");

    ctx0.clearRect(0, 0, W, H);
    ctx1.clearRect(0, 0, W, H);
    ctx2.clearRect(0, 0, W, H);
    domL1.innerHTML = "";
    domL3.innerHTML = "";
    domL4.innerHTML = "";

    const layers = Object.assign({ L0: true, L1: true, L2: true, L3: true, L4: true }, state.layers || {});
    const ds = resolveDesignSystem(state);
    applyDesignTokens(ctxObj.stageRoot, ds);

    const lang = state.lang || "vi";
    const effectId = resolveEffectId(state.effectId || "01_orbit");
    const p = clamp01(state.progress ?? 0.5);
    const frame = state.frameIndex ?? Math.round(p * 45);
    const meta = CATALOG.find((c) => c.id === effectId) || CATALOG[0];
    const baseProps =
      effectId === "19_social_cta" && state.props && (state.props.name || state.props.zeroFabrication)
        ? {}
        : (meta.defaultProps && (meta.defaultProps[lang] || meta.defaultProps.en || meta.defaultProps.vi)) || {};
    const rawProps = Object.assign({}, state.props || {});
    if (rawProps.metaLeft && !rawProps.leftMeta) rawProps.leftMeta = rawProps.metaLeft;
    if (rawProps.metaRight && !rawProps.rightMeta) rawProps.rightMeta = rawProps.metaRight;
    if (rawProps.done && !rawProps.cta) rawProps.cta = rawProps.done;
    const props = Object.assign({}, baseProps, rawProps);

    const subjectCanvas = buildSubjectCanvas(state);

    if (meta && meta.pack === "masterclass" && global.MasterclassFXPack) {
      if (ctxObj.stageRoot) {
        ctxObj.stageRoot.style.transform = "scale(1)";
        ctxObj.stageRoot.style.filter = "none";
      }
      global.MasterclassFXPack.render(ctxObj, state, meta, ds, layers, subjectCanvas, props);
      if (layers.L4 && state.caption) {
        const capDiv = document.createElement("div");
        capDiv.innerHTML = renderCaptionsHTML(state.caption, false, state.safeMode || "organic", false);
        while (capDiv.firstChild) domL4.appendChild(capDiv.firstChild);
      }
      return;
    }

    // ── Compute Spatial Transforms (Digital Zoom / Whip Zoom / Vertigo / Pull-Back / Green Screen) ──
    let l0Scale = 1, l0X = 0, l0Y = 0, l0Blur = 0, l0Bright = 1;
    let l2Scale = 1, l2X = 0, l2Y = 0, l2Blur = 0;
    let stageScale = 1, stageBlur = 0, stageFlash = 0;

    if (effectId === "04_frame_break") {
      l0Blur = 24;
      l0Bright = 0.34;
    } else if (effectId === "05_digital_zoom") {
      const z = lerp(1.0, props.maxScale || 1.32, easeOutQuart(p));
      const dx = Math.sin(p * 7) * 4;
      const dy = Math.cos(p * 5) * 3;
      l0Scale = l2Scale = z;
      l0X = l2X = dx;
      l0Y = l2Y = (1 - z) * -280 + dy; // anchor upper eye-line
    } else if (effectId === "09_zoom_through_cut") {
      if (p < 0.46) {
        const k = easeInQuart(p / 0.46);
        stageScale = lerp(1.0, props.peakScale || 2.65, k);
        stageBlur = k * 18;
      } else if (p < 0.52) {
        stageScale = 2.4;
        stageBlur = 20;
        stageFlash = 0.35;
      } else {
        const k = easeOutQuart((p - 0.52) / 0.48);
        stageScale = lerp(1.38, 1.0, k);
        stageBlur = (1 - k) * 12;
      }
    } else if (effectId === "12_green_screen") {
      l2Scale = 0.72;
      l2Y = H * 0.28;
    } else if (effectId === "15_vertigo") {
      const k = easeInOutCubic(p);
      l0Scale = lerp(props.bgStart || 1.07, 1.0, k);
      l0Blur = 3;
      l2Scale = lerp(1.09, props.fgEnd || 1.22, k);
      l0Bright = 0.85;
    }

    // Apply stage-level whip zoom wrapper if needed
    const stageRoot = ctxObj.stageRoot;
    if (stageRoot) {
      stageRoot.style.transform = `scale(${stageScale.toFixed(4)})`;
      stageRoot.style.filter = stageBlur > 0.1 ? `blur(${stageBlur.toFixed(1)}px)` : "none";
    }

    // ════════════════════ LAYER 0 (Base World / Graded Footage) ════════════════════
    if (layers.L0) {
      if (effectId === "03_ui_world") {
        const g = ctx0.createRadialGradient(W / 2, H * 0.42, 120, W / 2, H * 0.5, H * 0.75);
        g.addColorStop(0, "#EDEEE2");
        g.addColorStop(1, "#DEDFD2");
        ctx0.fillStyle = g;
        ctx0.fillRect(0, 0, W, H);
      } else if (effectId === "11_pull_back_reveal") {
        const g = ctx0.createRadialGradient(W / 2, H * 0.42, 140, W / 2, H * 0.5, H * 0.7);
        g.addColorStop(0, "#D7D8CE");
        g.addColorStop(1, "#9B9D94");
        ctx0.fillStyle = g;
        ctx0.fillRect(0, 0, W, H);

        // Animated pull-back macOS Studio window containing live footage
        const pbT = easeOutCubic(clamp01(p * 1.45));
        const winScale = lerp(1.0, 0.56, pbT);
        const winW = W * winScale;
        const winH = H * winScale;
        const winX = lerp(0, 325, pbT);
        const winY = lerp(0, 310, pbT);
        const rad = lerp(0, 26, pbT);

        ctx0.save();
        ctx0.shadowColor = `rgba(0,0,0,${(0.32 * pbT).toFixed(2)})`;
        ctx0.shadowBlur = 55;
        ctx0.shadowOffsetY = 26;
        roundRectPath(ctx0, winX, winY, winW, winH, rad);
        ctx0.fillStyle = "#E5E7DF";
        ctx0.fill();
        ctx0.restore();

        ctx0.save();
        roundRectPath(ctx0, winX, winY, winW, winH, rad);
        ctx0.clip();
        if (state.bgImage) ctx0.drawImage(state.bgImage, winX, winY, winW, winH);
        // Top macOS title bar
        const barH = 44 * pbT;
        if (barH > 4) {
          ctx0.fillStyle = "rgba(235, 236, 229, 0.96)";
          ctx0.fillRect(winX, winY, winW, barH);
          ["#FF5F57", "#FEBC2E", "#28C840"].forEach((col, i) => {
            ctx0.fillStyle = col;
            ctx0.beginPath();
            ctx0.arc(winX + 24 + i * 20, winY + barH / 2, 6, 0, Math.PI * 2);
            ctx0.fill();
          });
          ctx0.fillStyle = "#1F1F1D";
          ctx0.font = "600 18px 'Be Vietnam Pro', sans-serif";
          ctx0.textAlign = "right";
          ctx0.fillText(props.winTitle || "Claude", winX + winW - 20, winY + barH / 2 + 6);
        }
        ctx0.restore();
      } else if (effectId === "12_green_screen") {
        const g = ctx0.createRadialGradient(W / 2, H * 0.35, 80, W / 2, H * 0.5, H * 0.72);
        g.addColorStop(0, "#191E1B");
        g.addColorStop(1, "#060807");
        ctx0.fillStyle = g;
        ctx0.fillRect(0, 0, W, H);
      } else if (effectId === "13_paper_cut") {
        const step6 = Math.floor(frame / 5);
        ctx0.fillStyle = "#A3A29B";
        ctx0.fillRect(0, 0, W, H);
        // Architectural grid lines
        ctx0.strokeStyle = "rgba(65, 75, 82, 0.16)";
        ctx0.lineWidth = 2;
        for (let x = 0; x < W; x += 96) {
          ctx0.beginPath(); ctx0.moveTo(x, 0); ctx0.lineTo(x, H); ctx0.stroke();
        }
        for (let y = 0; y < H; y += 96) {
          ctx0.beginPath(); ctx0.moveTo(0, y); ctx0.lineTo(W, y); ctx0.stroke();
        }
        // Top-left faint periwinkle scribble
        drawCrayonScribble(ctx0, 20, 620, 380, 175, "#8E99C6", 11, step6);
        // Torn yellow highlighter strip right-middle
        ctx0.save();
        ctx0.shadowColor = "rgba(0,0,0,0.22)";
        ctx0.shadowBlur = 16;
        ctx0.shadowOffsetY = 8;
        drawTornPaperShape(ctx0, 390, 680, 720, 360, 42 + step6 * 0.2, "both");
        ctx0.fillStyle = "#F5E85B";
        ctx0.fill();
        ctx0.restore();
        // Blue & coral crayon zigzags + doodle ink marks over yellow paper
        drawCrayonScribble(ctx0, 635, 760, 270, 175, "#7484BC", 29, step6);
        drawCrayonScribble(ctx0, 730, 1020, 195, 110, "#D9536F", 53, step6);
        // Torn kraft brown paper bottom-left
        ctx0.save();
        ctx0.shadowColor = "rgba(0,0,0,0.32)";
        ctx0.shadowBlur = 20;
        drawTornPaperShape(ctx0, -30, 920, 460, 1030, 77 + step6 * 0.2, "right");
        ctx0.fillStyle = "#B29674";
        ctx0.fill();
        ctx0.restore();
        // Hand-drawn ink X and loop marks
        ctx0.save();
        ctx0.strokeStyle = "#181818";
        ctx0.lineWidth = 4;
        ctx0.beginPath();
        ctx0.moveTo(790, 985); ctx0.lineTo(832, 1025);
        ctx0.moveTo(832, 985); ctx0.lineTo(790, 1025);
        ctx0.stroke();
        ctx0.restore();
      } else if (state.bgImage) {
        ctx0.save();
        ctx0.translate(W / 2 + l0X, H / 2 + l0Y);
        ctx0.scale(l0Scale, l0Scale);
        if (l0Blur > 0 || l0Bright !== 1) {
          ctx0.filter = `blur(${l0Blur}px) brightness(${l0Bright})`;
        }
        ctx0.drawImage(state.bgImage, -W / 2, -H / 2, W, H);
        ctx0.restore();

        // 04_frame_break inner card video base (before top-head break)
        if (effectId === "04_frame_break") {
          const t = easeOutCubic(clamp01(p * 1.9));
          const cw = lerp(W, W * (props.cardScale || 0.60), t);
          const ch = lerp(H, H * (props.cardScale || 0.60), t);
          const cx = (W - cw) / 2;
          const cy = (H - ch) / 2 - 20;
          const rad = lerp(0, 38, t);
          ctx0.save();
          ctx0.shadowColor = "rgba(0,0,0,0.65)";
          ctx0.shadowBlur = 50;
          roundRectPath(ctx0, cx, cy, cw, ch, rad);
          ctx0.fillStyle = "#121413";
          ctx0.fill();
          ctx0.clip();
          ctx0.drawImage(state.bgImage, 0, 0, W, H);
          ctx0.restore();
        }
      }
    }

    // ════════════════════ LAYER 1 (Behind-Subject World & FX) ════════════════════
    if (layers.L1) {
      if (effectId === "01_orbit") {
        domL1.innerHTML = renderOrbitCardsHTML(props.cards || [], p, false, ds);
      } else if (effectId === "02_couch_wall") {
        domL1.innerHTML = renderCouchWallHTML(props.labels || [], p);
      } else if (effectId === "03_ui_world") {
        domL1.innerHTML = renderUIWorldHTML(props, p);
      } else if (effectId === "06_phone_mockup") {
        domL1.innerHTML = renderPhoneMockupHTML(props, p);
      } else if (effectId === "07_checklist") {
        domL1.innerHTML = renderChecklistHTML(props, p);
      } else if (effectId === "08_headline_wall") {
        domL1.innerHTML = renderHeadlineWallHTML(props, p);
      } else if (effectId === "10_chart_grow") {
        domL1.innerHTML = renderChartGrowHTML(props, p, ds);
      } else if (effectId === "12_green_screen") {
        if (props.fullscreenBroll && props.brollImageUrl) {
          const kbScale = lerp(1.04, 1.18, easeInOutCubic(p));
          const kbX = lerp(18, -18, p);
          const kbY = lerp(14, -16, p);
          const hudEnter = easeOutCubic(clamp01(p * 3.0));
          const pulse = 0.5 + 0.5 * Math.sin(p * Math.PI * 6);
          const pinScale = lerp(1.0, 2.1, pulse);
          const pinOp = lerp(0.85, 0.0, pulse);
          const subLine = props.brollSub
            ? `<div style="margin-top:8px;font-family:var(--font-body);font-size:26px;font-weight:600;color:rgba(255,255,255,0.88);text-shadow:0 2px 12px rgba(0,0,0,0.85)">${esc(props.brollSub)}</div>`
            : "";
          domL1.innerHTML = `<div style="position:absolute;inset:0;overflow:hidden;background:#060807;">
            <img src="${props.brollImageUrl}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:translate(${kbX.toFixed(1)}px,${kbY.toFixed(1)}px) scale(${kbScale.toFixed(4)});filter:brightness(0.86) contrast(1.08) saturate(1.05);" />
            <div style="position:absolute;inset:0;background:linear-gradient(to bottom,rgba(6,8,7,0.72) 0%,rgba(6,8,7,0.08) 32%,rgba(6,8,7,0.12) 62%,rgba(6,8,7,0.88) 100%);"></div>
            <div style="position:absolute;left:46%;top:53%;transform:translate(-50%,-50%);">
              <div style="position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;border:3px solid var(--accent);opacity:${pinOp.toFixed(2)};transform:scale(${pinScale.toFixed(2)});"></div>
              <div style="width:20px;height:20px;border-radius:50%;background:var(--accent);border:3px solid #fff;box-shadow:0 0 24px rgba(0,0,0,0.8);"></div>
            </div>
            <div style="position:absolute;left:64px;right:180px;top:275px;opacity:${hudEnter.toFixed(2)};transform:translateY(${lerp(20, 0, hudEnter).toFixed(1)}px);">
              <div style="display:inline-block;padding:8px 18px;border-radius:999px;background:rgba(16,18,17,0.82);backdrop-filter:blur(10px);border:1.5px solid var(--accent-border);color:var(--accent);font-size:20px;font-weight:800;letter-spacing:0.08em;">${esc(props.brollTag || "B-ROLL")}</div>
              <div style="margin-top:14px;font-family:var(--font-display);font-size:52px;font-weight:900;color:#fff;line-height:1.12;letter-spacing:-0.02em;text-shadow:0 6px 24px rgba(0,0,0,0.85);">${esc(props.brollTitle || "")}</div>
              ${subLine}
            </div>
          </div>`;
        } else {
          const pop = easeOutCubic(clamp01(p * 2.2));
          const imgLayer = props.brollImageUrl
            ? `<img class="gs-broll-img" src="${props.brollImageUrl}" alt=""/><div class="gs-broll-scrim"></div>`
            : `<div class="gs-broll-glow"></div>`;
          domL1.innerHTML = `<div class="gs-broll-card" style="opacity:${pop.toFixed(2)}; transform:translateX(-50%) scale(${lerp(0.88, 1, pop).toFixed(3)})">
            ${imgLayer}
            <div class="gs-broll-badge">${esc(props.brollTag || "LIVE PREVIEW")}</div>
            <div class="gs-broll-title">${esc(props.brollTitle || "AI Studio Timeline")}</div>
            <div class="gs-broll-bars">
              <span style="width:${(40 + p * 55).toFixed(0)}%"></span>
              <span style="width:${(25 + p * 70).toFixed(0)}%"></span>
              <span style="width:${(55 + p * 38).toFixed(0)}%"></span>
            </div>
          </div>`;
        }
      } else if (effectId === "13_paper_cut") {
        const step6 = Math.floor(frame / 5);
        domL1.innerHTML = renderPaperCutBackHTML(props, step6);
      } else if (effectId === "16_cover_story") {
        domL1.innerHTML = renderCoverStoryBackHTML(props, p);
      } else if (effectId === "17_glass_type") {
        drawGlassTypeCanvas(ctx1, state.bgImage, props.word || "CLAUDE", p, ds.fontImpact);
      }
    }

    // ════════════════════ LAYER 2 (Rotoscoped Subject Cutout) ════════════════════
    if (layers.L2 && effectId !== "11_pull_back_reveal" && !(effectId === "12_green_screen" && props.fullscreenBroll)) {
      ctx2.save();
      ctx2.translate(W / 2 + l2X, H / 2 + l2Y);
      ctx2.scale(l2Scale, l2Scale);
      ctx2.translate(-W / 2, -H / 2);

      if (effectId === "04_frame_break") {
        // Clip ONLY bottom/left/right inside rounded card; TOP stays open so head breaks frame!
        const t = easeOutCubic(clamp01(p * 1.9));
        const cw = lerp(W, W * (props.cardScale || 0.60), t);
        const ch = lerp(H, H * (props.cardScale || 0.60), t);
        const cx = (W - cw) / 2;
        const cy = (H - ch) / 2 - 20;
        const rad = lerp(0, 38, t);
        ctx2.beginPath();
        ctx2.rect(cx, 0, cw, cy + ch - rad);
        ctx2.roundRect ? ctx2.roundRect(cx, cy, cw, ch, rad) : roundRectPath(ctx2, cx, cy, cw, ch, rad);
        // Clean union: clip sides to [cx..cx+cw], bottom to card bottom, top open to 0
        ctx2.beginPath();
        ctx2.moveTo(cx, 0);
        ctx2.lineTo(cx + cw, 0);
        ctx2.lineTo(cx + cw, cy + ch - rad);
        ctx2.quadraticCurveTo(cx + cw, cy + ch, cx + cw - rad, cy + ch);
        ctx2.lineTo(cx + rad, cy + ch);
        ctx2.quadraticCurveTo(cx, cy + ch, cx, cy + ch - rad);
        ctx2.closePath();
        ctx2.clip();
        ctx2.drawImage(subjectCanvas, 0, 0);
      } else if (effectId === "13_paper_cut") {
        const step6 = Math.floor(frame / 5);
        drawDieCutStickerSubject(ctx2, subjectCanvas, state.contour, step6);
      } else if (effectId === "14_doodle_boil") {
        const stepBoil = Math.floor(frame / 4); // 7.5fps at 30fps
        drawDoodleBoilContour(ctx2, state.contour, stepBoil, props.strokeColor || "#FFFFFF");
        ctx2.drawImage(subjectCanvas, 0, 0);
        drawBoilStickers(ctx2, stepBoil, ds.accent);
      } else {
        ctx2.drawImage(subjectCanvas, 0, 0);
      }
      ctx2.restore();
    }

    // ════════════════════ LAYER 3 (Foreground Props & Frames) ════════════════════
    if (layers.L3) {
      if (effectId === "01_orbit") {
        domL3.innerHTML = renderOrbitCardsHTML(props.cards || [], p, true, ds);
      } else if (effectId === "04_frame_break") {
        const t = easeOutCubic(clamp01(p * 1.9));
        const cw = lerp(W, W * (props.cardScale || 0.60), t);
        const ch = lerp(H, H * (props.cardScale || 0.60), t);
        const cx = (W - cw) / 2;
        const cy = (H - ch) / 2 - 20;
        const rad = lerp(0, 38, t);
        domL3.innerHTML = `<div class="fb-bezel" style="left:${cx.toFixed(1)}px; top:${cy.toFixed(1)}px; width:${cw.toFixed(1)}px; height:${ch.toFixed(1)}px; border-radius:${rad.toFixed(1)}px"></div>`;
      } else if (effectId === "11_pull_back_reveal") {
        domL3.innerHTML = renderPullBackOverlayHTML(props, p);
      } else if (effectId === "16_cover_story") {
        domL3.innerHTML = renderCoverStoryFrontHTML(props, p);
      } else if (effectId === "19_social_cta") {
        domL3.innerHTML = renderSocialCTAHTML(props, p, ds);
      }
    }

    // ════════════════════ LAYER 4 (Global Typography & Captions) ════════════════════
    if (layers.L4) {
      const parts = [];
      if (state.bottomScrim) {
        parts.push(`<div class="bottom-scrim"></div>`);
      }

      // Hook Header (shown on 01..08 or whenever explicitly enabled in timeline)
      if (state.showHookHeader) {
        const l1 = state.hookLine1 || (lang === "vi" ? "17 hiệu ứng video" : "17 video effects");
        const l2 = state.hookLine2 || (lang === "vi" ? "AI tự dựng chuẩn studio" : "claude can create");
        parts.push(`<div class="hook-header">
          <div class="hh-l1">${esc(l1)}</div>
          <div class="hh-l2">${esc(l2)}</div>
        </div>`);
      }

      // Effect Counter + Lower Title (shown for 01..17)
      let hasBottomOverlay = effectId === "16_cover_story";
      if (state.showEffectLabel !== false && meta.counter !== "CAP" && meta.counter !== "CTA") {
        const label = state.effectLabel || meta.name;
        const leftMode = effectId === "16_cover_story" || effectId === "13_paper_cut";
        const isCounterOnly = effectId === "13_paper_cut";
        const isPullBack = effectId === "11_pull_back_reveal";
        const cls = leftMode ? (effectId === "16_cover_story" ? "el-cover-left" : "el-paper-left") : isPullBack ? "el-pullback" : "el-center";
        if (cls === "el-center" || cls === "el-pullback") hasBottomOverlay = true;
        parts.push(`<div class="effect-label ${cls}">
          <div class="el-counter">${esc(state.counter || meta.counter)}</div>
          ${isCounterOnly ? "" : `<div class="el-name">${esc(label)}</div>`}
        </div>`);
      }

      // Kinetic Captions (18_kinetic_captions or timeline active caption)
      if (effectId === "18_kinetic_captions" && !state.caption) {
        parts.push(
          renderCaptionsHTML(
            { text: props.text, progress: p, duration: 1.8, position: "bottom" },
            false,
            state.safeMode || "organic",
            hasBottomOverlay
          )
        );
      } else if (state.caption) {
        parts.push(renderCaptionsHTML(state.caption, effectId === "19_social_cta", state.safeMode || "organic", hasBottomOverlay));
      }

      if (stageFlash > 0) {
        parts.push(`<div class="whip-flash" style="opacity:${stageFlash.toFixed(2)}"></div>`);
      }

      domL4.innerHTML = parts.join("");
    }
  }

  const ReelsEffectsObj = {
    W,
    H,
    CATALOG,
    FONT_PAIRS,
    renderFrame
  };
  global.ReelsEffectsEngine = ReelsEffectsObj;
  global.ReelsEffects = ReelsEffectsObj;
})(typeof window !== "undefined" ? window : globalThis);
