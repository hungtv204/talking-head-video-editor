/**
 * Masterclass 26-Effect Plugin Pack (20_press_front -> 45_checklist_hud)
 * Integrated into Talking-Head Video Editor v1.2 (Zero-API local stack).
 * Adapts to studio_hybrid / brand_strict Design Systems, 8 offline Vietnamese fontPairs,
 * and live video frames as well as static Preview Studio portraits.
 */
(function (global) {
  "use strict";

  const W = 1080;
  const H = 1920;

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const subP = (p, a, b) => clamp01((p - a) / Math.max(1e-5, b - a));
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
  const easeOutQuart = (t) => 1 - Math.pow(1 - clamp01(t), 4);
  const easeInQuart = (t) => Math.pow(clamp01(t), 4);
  const easeInOutQuint = (t) => {
    const x = clamp01(t);
    return x < 0.5 ? 16 * Math.pow(x, 5) : 1 - Math.pow(-2 * x + 2, 5) / 2;
  };
  const springOut = (t) => {
    const x = clamp01(t);
    if (x === 0 || x === 1) return x;
    return Math.pow(2, -10 * x) * Math.sin(((x * 10 - 0.75) * (2 * Math.PI)) / 3) + 1;
  };
  const backOut = (t) => {
    const x = clamp01(t);
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };
  const quantize = (p, durMs, fps) => {
    const n = Math.max(1, Math.round((durMs / 1000) * fps));
    return Math.floor(clamp01(p) * n) / n;
  };
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  function makeCanvas(w = W, h = H) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;";
    return c;
  }

  // Resolve design tokens + single-quoted font stacks safe for inline HTML attributes
  function resolveTokensAndFonts(ds) {
    const isDefault = !ds || !ds.primary || ds.primary.toLowerCase() === "#101211";
    const tokens = {
      primary: isDefault ? "#1E3A2D" : ds.primary,
      primaryDeep: isDefault ? "#173328" : ds.primary,
      captionPill: isDefault ? "#1B3228" : ds.primary,
      bgVoid: isDefault ? "#0B110E" : ds.themeMode === "brand_strict" ? ds.primary : "#0B110E",
      paper: "#F1EBDF",
      newsprint: "#F0E4D6",
      sage: "#979D91",
      sageInner: "#F4EBDE",
      uiMuted: "#4A554E",
      gold: isDefault ? "#D7B95D" : ds.accent || "#D7B95D",
      burgundy: "#7A282D",
      coral: "#D96B6B",
      rose: "#C95B6B",
      red: "#D93829",
      green: "#25A55A",
      textPrimary: "#F4F1EA",
      textMuted: "#8A9A91",
      textInk: "#141715",
    };

    const fDisp = ds?.fontDisplay || "Playfair Display";
    const fBody = ds?.fontBody || "Be Vietnam Pro";
    const fSerif = ds?.fontSerif || "Playfair Display";
    const fonts = {
      display: `'${fDisp}', 'Be Vietnam Pro', sans-serif`,
      body: `'${fBody}', 'Be Vietnam Pro', sans-serif`,
      serif: `'${fSerif}', Georgia, serif`,
      mono: `'JetBrains Mono', monospace`,
      hand: `'Dancing Script', cursive`,
    };
    return { tokens, fonts };
  }

  // Per-frame pixel caches (reused when scrubbing static Preview Studio, refreshed on video frames)
  const PIXEL_CACHE = {
    bgRef: null,
    subjRef: null,
    halftone: null,
    engraved: null,
    impactLight: null,
    impactDark: null,
    dustSamples: null,
    codeGrid: null,
    bgDataUrl: null,
    subjDataUrl: null,
  };

  function getMediaSources(bgImg, subjCanvas, state) {
    // Prefer direct Data URLs when static preview so HTML <img> tags don't re-encode every scrub frame
    if (state.bgImage && state.subjectRgbaCanvasOrImg) {
      return {
        bgUrl: state.bgImage.src,
        subjUrl: state.subjectRgbaCanvasOrImg.src,
      };
    }
    if (PIXEL_CACHE.bgRef !== bgImg && bgImg) {
      const c = document.createElement("canvas");
      c.width = W; c.height = H;
      c.getContext("2d").drawImage(bgImg, 0, 0, W, H);
      PIXEL_CACHE.bgDataUrl = c.toDataURL("image/jpeg", 0.88);
    }
    if (subjCanvas) {
      PIXEL_CACHE.subjDataUrl = subjCanvas.toDataURL("image/png");
    }
    return { bgUrl: PIXEL_CACHE.bgDataUrl || "", subjUrl: PIXEL_CACHE.subjDataUrl || "" };
  }

  function ensureHalftone(bgImg) {
    if (PIXEL_CACHE.bgRef === bgImg && PIXEL_CACHE.halftone) return PIXEL_CACHE.halftone;
    const w = 520, h = 620;
    const sc = document.createElement("canvas");
    sc.width = w; sc.height = h;
    sc.getContext("2d").drawImage(bgImg, 120, 420, 840, 1000, 0, 0, w, h);
    const data = sc.getContext("2d").getImageData(0, 0, w, h).data;
    const out = document.createElement("canvas");
    out.width = w; out.height = h;
    const ctx = out.getContext("2d");
    ctx.fillStyle = "#F0E4D6";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#181A18";
    const step = 8;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const ox = ((y / step) % 2) * (step * 0.5);
        const sx = Math.min(w - 1, Math.floor(x + ox));
        const idx = (y * w + sx) * 4;
        const lum = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
        const r = Math.max(0.4, (1 - lum) * (step * 0.62));
        ctx.beginPath();
        ctx.arc(x + ox, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    PIXEL_CACHE.halftone = out;
    return out;
  }

  function ensureEngraved(bgImg) {
    if (PIXEL_CACHE.bgRef === bgImg && PIXEL_CACHE.engraved) return PIXEL_CACHE.engraved;
    const s = 520;
    const sc = document.createElement("canvas");
    sc.width = s; sc.height = s;
    sc.getContext("2d").drawImage(bgImg, 140, 440, 800, 800, 0, 0, s, s);
    const data = sc.getContext("2d").getImageData(0, 0, s, s).data;
    const out = document.createElement("canvas");
    out.width = s; out.height = s;
    const ctx = out.getContext("2d");
    ctx.fillStyle = "#DCE0D6";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#1A3227";
    for (let y = 2; y < s; y += 5) {
      for (let x = 0; x < s; x += 2) {
        const idx = (y * s + x) * 4;
        const lum = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
        const th = Math.max(0.5, (1 - lum) * 4.4);
        ctx.fillRect(x, y - th * 0.5, 2, th);
      }
    }
    PIXEL_CACHE.engraved = out;
    return out;
  }

  function ensureImpact(subjCanvas, bgImg, state) {
    const keyRef = state.subjectRgbaCanvasOrImg || bgImg;
    if (PIXEL_CACHE.subjRef === keyRef && PIXEL_CACHE.impactLight) {
      return { light: PIXEL_CACHE.impactLight, dark: PIXEL_CACHE.impactDark };
    }
    const w = 540, h = 960;
    const sc = document.createElement("canvas");
    sc.width = w; sc.height = h;
    sc.getContext("2d").drawImage(subjCanvas, 0, 0, w, h);
    const px = sc.getContext("2d").getImageData(0, 0, w, h).data;

    const lC = document.createElement("canvas"); lC.width = w; lC.height = h;
    const lCtx = lC.getContext("2d"); const lImg = lCtx.createImageData(w, h);
    const dC = document.createElement("canvas"); dC.width = w; dC.height = h;
    const dCtx = dC.getContext("2d"); const dImg = dCtx.createImageData(w, h);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const a = px[i + 3];
        if (a < 80) continue;
        const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
        const ir = (y * w + Math.min(w - 1, x + 2)) * 4;
        const ib = (Math.min(h - 1, y + 2) * w + x) * 4;
        const edge =
          Math.abs(lum - (0.299 * px[ir] + 0.587 * px[ir + 1] + 0.114 * px[ir + 2])) +
          Math.abs(lum - (0.299 * px[ib] + 0.587 * px[ib + 1] + 0.114 * px[ib + 2]));
        const isInk = lum < 64 || edge > 34;
        if (isInk) {
          lImg.data[i] = 16; lImg.data[i + 1] = 18; lImg.data[i + 2] = 16; lImg.data[i + 3] = a;
          dImg.data[i] = 241; dImg.data[i + 1] = 235; dImg.data[i + 2] = 223; dImg.data[i + 3] = a;
        } else {
          lImg.data[i] = 241; lImg.data[i + 1] = 235; lImg.data[i + 2] = 223; lImg.data[i + 3] = a;
          dImg.data[i] = 14; dImg.data[i + 1] = 16; dImg.data[i + 2] = 15; dImg.data[i + 3] = a;
        }
      }
    }
    lCtx.putImageData(lImg, 0, 0);
    dCtx.putImageData(dImg, 0, 0);
    PIXEL_CACHE.impactLight = lC;
    PIXEL_CACHE.impactDark = dC;
    return { light: lC, dark: dC };
  }

  function ensureDustSamples(subjCanvas, bgImg, state) {
    const keyRef = state.subjectRgbaCanvasOrImg || bgImg;
    if (PIXEL_CACHE.subjRef === keyRef && PIXEL_CACHE.dustSamples) return PIXEL_CACHE.dustSamples;
    const sw = 180, sh = 320;
    const sc = document.createElement("canvas");
    sc.width = sw; sc.height = sh;
    sc.getContext("2d").drawImage(subjCanvas, 0, 0, sw, sh);
    const data = sc.getContext("2d").getImageData(0, 0, sw, sh).data;
    const rng = mulberry32(4210);
    const pts = [];
    for (let y = 0; y < sh; y += 2) {
      for (let x = 0; x < sw; x += 2) {
        const i = (y * sw + x) * 4;
        if (data[i + 3] > 110) {
          const nx = x / sw, ny = y / sh;
          const threshold = clamp01(nx * 0.45 + (1 - ny) * 0.35 + (rng() - 0.5) * 0.22);
          pts.push({
            x: nx * W, y: ny * H, r: data[i], g: data[i + 1], b: data[i + 2],
            threshold, vx: 280 + rng() * 560, vy: -140 - rng() * 280, size: 3.0 + rng() * 4.5,
          });
        }
      }
    }
    PIXEL_CACHE.dustSamples = pts;
    return pts;
  }

  function ensureCodeGrid(subjCanvas, bgImg, state) {
    const keyRef = state.subjectRgbaCanvasOrImg || bgImg;
    if (PIXEL_CACHE.subjRef === keyRef && PIXEL_CACHE.codeGrid) return PIXEL_CACHE.codeGrid;
    const gw = 120, gh = 213;
    const sc = document.createElement("canvas");
    sc.width = gw; sc.height = gh;
    sc.getContext("2d").drawImage(subjCanvas, 0, 0, gw, gh);
    const sData = sc.getContext("2d").getImageData(0, 0, gw, gh).data;
    PIXEL_CACHE.codeGrid = { gw, gh, sData };
    return PIXEL_CACHE.codeGrid;
  }

  // Draw Vintage Press Front Page onto any Canvas2D context
  function drawNewspaperPage(cctx, p, copy, tokens, fonts, halftoneCanvas) {
    const bg = tokens.newsprint;
    const ink = tokens.textInk;
    cctx.fillStyle = bg;
    cctx.fillRect(0, 0, W, H);
    cctx.fillStyle = "rgba(20,23,21,0.035)";
    for (let i = 0; i < 420; i++) cctx.fillRect((i * 197) % W, (i * 313) % H, 2, 2);

    const padX = 46;
    cctx.strokeStyle = ink;
    cctx.lineWidth = 2;
    cctx.strokeRect(padX, 54, 152, 82);
    cctx.strokeRect(W - padX - 152, 54, 152, 82);
    cctx.fillStyle = ink;
    cctx.textAlign = "center";
    cctx.font = `700 17px ${fonts.serif}`;
    cctx.fillText(copy.earLeftTitle, padX + 76, 82);
    cctx.fillText(copy.earRightTitle, W - padX - 76, 82);
    cctx.font = `400 14px ${fonts.body}`;
    cctx.fillText(copy.earLeftSub, padX + 76, 108);
    cctx.fillText(copy.earRightSub, W - padX - 76, 108);

    cctx.font = `900 64px ${fonts.serif}`;
    cctx.fillText(copy.masthead, W / 2, 114, W - 430);

    cctx.lineWidth = 3;
    cctx.beginPath(); cctx.moveTo(padX, 154); cctx.lineTo(W - padX, 154); cctx.stroke();
    cctx.lineWidth = 1;
    cctx.beginPath(); cctx.moveTo(padX, 190); cctx.lineTo(W - padX, 190); cctx.stroke();

    cctx.font = `600 17px ${fonts.mono}`;
    cctx.textAlign = "left"; cctx.fillText(copy.editionTag, padX, 178);
    cctx.textAlign = "center"; cctx.fillText(copy.issueDate, W / 2, 178);
    cctx.textAlign = "right"; cctx.fillText(copy.setBy, W - padX, 178);

    cctx.textAlign = "center";
    cctx.font = `900 84px ${fonts.serif}`;
    cctx.fillText(copy.headline, W / 2, 286, W - padX * 2);

    const deckReveal = subP(p, 0.25, 0.85);
    cctx.font = `italic 600 42px ${fonts.serif}`;
    cctx.fillText(copy.deck.slice(0, Math.round(copy.deck.length * deckReveal)), W / 2, 352, W - padX * 2);

    cctx.lineWidth = 2;
    cctx.beginPath(); cctx.moveTo(padX, 386); cctx.lineTo(W - padX, 386); cctx.stroke();

    const bodyTop = 412, leftW = 190, photoX = padX + leftW + 22, photoW = 520, photoH = 620;
    const rightX = photoX + photoW + 22, rightW = W - padX - rightX;

    cctx.fillStyle = "#E6D8C7";
    cctx.fillRect(photoX - 6, bodyTop - 6, photoW + 12, photoH + 12);
    cctx.strokeStyle = ink; cctx.lineWidth = 2;
    cctx.strokeRect(photoX, bodyTop, photoW, photoH);
    if (halftoneCanvas) cctx.drawImage(halftoneCanvas, photoX, bodyTop, photoW, photoH);

    cctx.fillStyle = ink;
    cctx.textAlign = "center";
    cctx.font = `italic 600 20px ${fonts.serif}`;
    cctx.fillText(copy.photoCaption, photoX + photoW / 2, bodyTop + photoH + 34);

    const drawCol = (x, y, w, hTitle, lines) => {
      cctx.textAlign = "center"; cctx.font = `700 26px ${fonts.serif}`;
      cctx.fillText(hTitle, x + w / 2, y + 26);
      cctx.textAlign = "left"; cctx.font = `400 18px ${fonts.serif}`;
      lines.forEach((ln, idx) => cctx.fillText(ln, x, y + 60 + idx * 25));
    };
    drawCol(padX, bodyTop, leftW, copy.colLeftTitle, copy.colLeftLines);
    drawCol(rightX, bodyTop, rightW, copy.colRightTitle, copy.colRightLines);

    cctx.lineWidth = 1;
    cctx.beginPath();
    cctx.moveTo(photoX - 11, bodyTop); cctx.lineTo(photoX - 11, 1460);
    cctx.moveTo(rightX - 11, bodyTop); cctx.lineTo(rightX - 11, 1460);
    cctx.stroke();

    const botY = 1485;
    cctx.lineWidth = 2;
    cctx.beginPath(); cctx.moveTo(padX, botY); cctx.lineTo(W - padX, botY); cctx.stroke();

    cctx.textAlign = "center";
    cctx.font = `italic 600 34px ${fonts.serif}`;
    cctx.fillText(copy.pullQuote1, 660, botY + 90, 700);
    cctx.fillText(copy.pullQuote2, 660, botY + 142, 700);
    cctx.fillText(copy.pullQuote3, 660, botY + 194, 700);

    cctx.strokeStyle = ink; cctx.fillStyle = "#E6D8C7";
    cctx.fillRect(padX, botY + 28, 220, 290);
    cctx.strokeRect(padX, botY + 28, 220, 290);
    cctx.fillStyle = ink;
    cctx.font = `700 22px ${fonts.serif}`;
    cctx.fillText(copy.indexTitle, padX + 110, botY + 64);
    cctx.font = `400 18px ${fonts.mono}`;
    cctx.textAlign = "left";
    copy.indexItems.forEach((it, idx) => cctx.fillText(it, padX + 18, botY + 106 + idx * 36));
  }

  // =========================================================================
  // 26 MASTERCLASS CATALOG DEFINITIONS (20_press_front -> 45_checklist_hud)
  // =========================================================================
  const CATALOG = [
    {
      id: "20_press_front", alias: "mc_01_press_front", pack: "masterclass", counter: "MC-01/26", name: "press front",
      sfx: ["page-turn.wav"], layers: ["L0", "L2", "L4"],
      titleVi: "Trang Nhất Báo Cổ", titleEn: "Vintage Press Front",
      descVi: "Trang báo cổ điển nền #F0E4D6 với ảnh chân dung lưới halftone 45° tạo tự động từ chủ thể.",
      descEn: "Vintage #F0E4D6 front-page spread featuring an auto-generated 45° halftone portrait.",
      easing: "easeOutCubic(t)", fonts: ["Playfair Display 900", "JetBrains Mono"], peakProgress: 0.72,
      defaultProps: {
        vi: {
          masthead: "Nhật Báo Sáng Tạo", earLeftTitle: "Ấn Bản Đặc Biệt", earLeftSub: "Xuất bản 30fps",
          earRightTitle: "Tin Tiêu Điểm", earRightSub: "Dựng 100% cục bộ", editionTag: "STUDIO FX",
          issueDate: "SỐ CHUYÊN ĐỀ • 2026", setBy: "BỘ THƯ VIỆN 26 FX", headline: "TỰ ĐỘNG HÓA DỰNG.",
          deck: "Và đây là lý do nhịp dựng bùng nổ.", photoCaption: "Chân dung tách nền RVM chuyển lưới halftone 45°.",
          colLeftTitle: "Quy Trình", colLeftLines: ["Chuyển từ dựng thủ công", "sang hệ thống module", "giữ nguyên bản sắc", "hình ảnh thương hiệu.", "Từng khung hình đều", "đo đạc thông số thật,", "hỗ trợ đầy đủ dấu", "tiếng Việt sắc nét."],
          colRightTitle: "Hiệu Suất", colRightLines: ["Chạy cục bộ không tốn", "chi phí API mỗi lần", "xuất bản video mới.", "Tùy biến bảng màu", "và cặp font nhanh", "trong vài giây.", "Sẵn sàng tích hợp", "vào mọi kịch bản."],
          pullQuote1: "“Mở đầu bằng trang báo cổ điển", pullQuote2: "giúp giữ chân người xem ngay", pullQuote3: "trong hai giây đầu tiên.”",
          indexTitle: "MỤC LỤC", indexItems: ["01 Mở đầu   0:00", "02 Xé giấy  0:03", "03 Dữ liệu  0:06", "04 Vòng 3D  0:14", "05 Kết thúc 0:24"],
        },
        en: {
          masthead: "The Studio Daily", earLeftTitle: "Final Edition", earLeftSub: "Local 30fps Build",
          earRightTitle: "Feature Story", earRightSub: "Zero API Cost", editionTag: "STUDIO FX",
          issueDate: "SPECIAL ISSUE • 2026", setBy: "26-MODULE LIBRARY", headline: "BUILT TO SCALE.",
          deck: "And here is why the pacing works.", photoCaption: "RVM portrait rendered through a 45-degree halftone screen.",
          colLeftTitle: "Workflow", colLeftLines: ["Shift from manual cuts", "to reusable modules", "while preserving crisp", "visual identity.", "Every token is measured", "directly from frame", "data for sharp", "editorial output."],
          colRightTitle: "Performance", colRightLines: ["Runs 100% locally with", "zero paid API calls", "per render pass.", "Swap palettes and", "font pairs in seconds", "without rebuilding", "your core timeline", "architecture."],
          pullQuote1: "“Opening with a tactile print front", pullQuote2: "captures attention inside the", pullQuote3: "very first two seconds.”",
          indexTitle: "IN THIS PACK", indexItems: ["01 Opening   0:00", "02 Tear cut  0:03", "03 Heatmap   0:06", "04 Orbit 3D  0:14", "05 Impact    0:24"],
        },
      },
    },
    {
      id: "21_paper_tear", alias: "mc_02_paper_tear", pack: "masterclass", counter: "MC-02/26", name: "paper tear",
      sfx: ["page-turn.wav"], layers: ["L0", "L2", "L4"],
      titleVi: "Xé Giấy Chuyển Cảnh", titleEn: "Paper Tear Reveal",
      descVi: "Xé đôi trang báo theo mép răng cưa tự nhiên với sợi giấy trắng & đổ bóng để lộ cảnh chủ thể.",
      descEn: "Tears the vintage front page down the center with jagged white fibers to reveal the speaker.",
      easing: "easeInQuart(t)", fonts: ["Playfair Display"], peakProgress: 0.55,
      defaultProps: { vi: {}, en: {} },
    },
    {
      id: "22_blade_slice", alias: "mc_03_blade_slice", pack: "masterclass", counter: "MC-03/26", name: "blade slice",
      sfx: ["whip.wav"], layers: ["L0", "L2", "L4"],
      titleVi: "Lưỡi Dao Chém Khung", titleEn: "Blade Slice",
      descVi: "Đường chém chéo -19° tách lệch 2 nửa khung hình với khe tối và tia lóe sắc cạnh rồi khớp lại.",
      descEn: "Diagonal -19° razor cut offsetting upper and lower frame halves across a dark gap.",
      easing: "easeOutQuart -> easeInQuart", fonts: ["Be Vietnam Pro"], peakProgress: 0.55,
      defaultProps: { vi: { angleDeg: -19, maxShiftPx: 92 }, en: { angleDeg: -19, maxShiftPx: 92 } },
    },
    {
      id: "23_editorial_flash", alias: "mc_04_editorial_flash", pack: "masterclass", counter: "MC-04/26", name: "editorial flash",
      sfx: ["switch.wav"], layers: ["L0", "L2", "L4"],
      titleVi: "Thẻ Chữ Chuyển Nhịp", titleEn: "Editorial Word Flash",
      descVi: "Thẻ nền thương hiệu toàn màn hình đổi nhịp chữ đơn lẻ xen kẽ Serif nghiêng và Sans thẳng.",
      descEn: "Full-bleed brand card flashing single words alternating italic serif and clean sans.",
      easing: "stepped cadence", fonts: ["Playfair Display Italic", "Be Vietnam Pro"], peakProgress: 0.55,
      defaultProps: {
        vi: { words: [{ text: "không bao giờ", italic: true }, { text: "thật sự", italic: false }, { text: "là vấn đề", italic: false }] },
        en: { words: [{ text: "never", italic: true }, { text: "real", italic: false }, { text: "problem", italic: false }] },
      },
    },
    {
      id: "24_post_wall", alias: "mc_05_post_wall", pack: "masterclass", counter: "MC-05/26", name: "post wall",
      sfx: ["tick.wav", "ding.wav"], layers: ["L0", "L1", "L2"],
      titleVi: "Bức Tường Lưới Dữ Liệu", titleEn: "Heatmap Post Wall",
      descVi: "Lưới heatmap 24×10 ô lấp dần sau lưng chủ thể kèm bộ đếm ngày & số lượng bài chuyển vàng.",
      descEn: "24×10 contribution heatmap filling behind the speaker with rolling day & post counters.",
      easing: "easeOutCubic(t)", fonts: ["JetBrains Mono"], peakProgress: 0.78,
      defaultProps: {
        vi: { dayLabel: "NGÀY", targetDays: 564, unitLabel: "BÀI ĐĂNG", targetCount: 1711, emptyLabel: "CHƯA CÓ DỮ LIỆU" },
        en: { dayLabel: "DAY", targetDays: 564, unitLabel: "POSTS", targetCount: 1711, emptyLabel: "NO DATA" },
      },
    },
    {
      id: "25_predict_keys", alias: "mc_06_predict_keys", pack: "masterclass", counter: "MC-06/26", name: "predict keys",
      sfx: ["tick.wav", "mouse-click.wav"], layers: ["L0", "L2", "L3"],
      titleVi: "Bàn Phím Gợi Ý Từ", titleEn: "Predictive Keyboard",
      descVi: "Bàn phím điện thoại nổi kính mờ gõ từng ký tự có bóng phím phóng to & thanh gợi ý 3 từ.",
      descEn: "Floating frosted mobile keyboard with live typing, pop-up keycaps, and 3 prediction pills.",
      easing: "backOut(t)", fonts: ["Be Vietnam Pro"], peakProgress: 0.72,
      defaultProps: {
        vi: { prefix: "Điều khiến tôi mất thời gian nhất chính là ", highlightWord: "ý tưởng", suggestions: ["dựng", "ý tưởng", "tốc độ"] },
        en: { prefix: "And the thing I was struggling the most with was ", highlightWord: "ideas", suggestions: ["editing", "ideas", "time"] },
      },
    },
    {
      id: "26_day_dial", alias: "mc_07_day_dial", pack: "masterclass", counter: "MC-07/26", name: "day dial",
      sfx: ["tick.wav", "whoosh.wav"], layers: ["L0", "L1", "L2"],
      titleVi: "Mặt Đồng Hồ Thời Gian", titleEn: "Day Dial Wipe",
      descVi: "Mặt đồng hồ giấy kem quét 360° sau đầu chủ thể với chữ lặp theo bán kính & nêm đen kéo theo.",
      descEn: "360° clockwise cream dial sweep behind the speaker with radial labels and trailing black wedge.",
      easing: "easeOutCubic(t)", fonts: ["Playfair Display"], peakProgress: 0.82,
      defaultProps: { vi: { ringWord: "dựng phim", trailWord: "ý tưởng" }, en: { ringWord: "editing", trailWord: "ideating" } },
    },
    {
      id: "27_letter_dive", alias: "mc_08_letter_dive", pack: "masterclass", counter: "MC-08/26", name: "letter dive",
      sfx: ["whip.wav"], layers: ["L0", "L2", "L4"],
      titleVi: "Lao Xuyên Mặt Chữ", titleEn: "Letter Dive Mask",
      descVi: "Màn giấy kem đục lỗ hình chữ serif khổng lồ nhìn xuyên vào chủ thể rồi phóng lao thẳng qua chữ.",
      descEn: "Cream paper mask punched through by giant serif typography zooming straight into the footage.",
      easing: "easeInQuart(t)", fonts: ["Playfair Display 700"], peakProgress: 0.58,
      defaultProps: { vi: { word: "đột phá." }, en: { word: "experiment." } },
    },
    {
      id: "28_live_cursor", alias: "mc_09_live_cursor", pack: "masterclass", counter: "MC-09/26", name: "live cursor",
      sfx: ["mouse-click.wav", "whoosh.wav"], layers: ["L0", "L2", "L3"],
      titleVi: "Con Trỏ & Khung Chọn", titleEn: "Live Editor Cursor",
      descVi: "Khung bounding box Figma 8 nút + thước đo + đường gióng & thẻ PiP 9:16 trượt vào bên phải.",
      descEn: "Figma-style selection box, smart guide, collaborator cursor pill, and sliding 9:16 PiP card.",
      easing: "easeOutQuart + backOut", fonts: ["JetBrains Mono", "Be Vietnam Pro"], peakProgress: 0.65,
      defaultProps: { vi: { cursorTag: "Biên tập", pipLabel: "một thước phim", pipTitle: "Studio" }, en: { cursorTag: "Editor", pipLabel: "one reel", pipTitle: "Studio" } },
    },
    {
      id: "29_blow_away", alias: "mc_10_blow_away", pack: "masterclass", counter: "MC-10/26", name: "blow away",
      sfx: ["whoosh.wav"], layers: ["L0", "L2", "L3"],
      titleVi: "Thổi Bay Hạt Bụi", titleEn: "Particle Blow Away",
      descVi: "Chủ thể tách nền L2 tan rã quét chéo thành hàng nghìn hạt bụi mang màu gốc bay tản ra biên.",
      descEn: "Rotoscoped subject disintegrates diagonally into thousands of RGB dust particles.",
      easing: "linear sweep + curl drift", fonts: ["Be Vietnam Pro"], peakProgress: 0.45,
      defaultProps: { vi: {}, en: {} },
    },
    {
      id: "30_voice_note", alias: "mc_11_voice_note", pack: "masterclass", counter: "MC-11/26", name: "voice note",
      sfx: ["switch.wav", "ding.wav"], layers: ["L0", "L2", "L3"],
      titleVi: "Thẻ Ghi Âm Sóng Nhạc", titleEn: "Voice Note Bubble",
      descVi: "Thẻ ghi âm 34 thanh sóng nhạc chạy qua kim vàng, avatar tròn & bong bóng thoại Đã gửi ✓.",
      descEn: "Animated 34-bar voice message pill with gold playhead, avatar, and Delivered ✓ transcript.",
      easing: "backOut(t)", fonts: ["Be Vietnam Pro", "JetBrains Mono"], peakProgress: 0.65,
      defaultProps: {
        vi: { transcript: "Tôi biết mình phải chia sẻ ngay.", delivered: "Đã gửi ✓", durationSec: 2 },
        en: { transcript: "I knew I had to share it.", delivered: "Delivered ✓", durationSec: 2 },
      },
    },
    {
      id: "31_layer_explode", alias: "mc_12_layer_explode", pack: "masterclass", counter: "MC-12/26", name: "layer explode",
      sfx: ["whoosh.wav"], layers: ["L0", "L1", "L2", "L3", "L4"],
      titleVi: "Bung Tách Lớp 3D", titleEn: "3D Layer Explode",
      descVi: "Tách đồng thời 5 mặt phẳng phối cảnh isometric 3D (Phòng, Chữ, Chủ thể, Phụ đề, Âm thanh).",
      descEn: "Isometric 3D breakdown separating Room, Type, Subject, Captions, and Sound planes.",
      easing: "easeOutQuart(t)", fonts: ["JetBrains Mono", "Playfair Display"], peakProgress: 0.68,
      defaultProps: {
        vi: { planeNames: ["PHÒNG", "CHỮ", "CHỦ THỂ", "PHỤ ĐỀ", "ÂM THANH"], bgWord1: "từng", bgWord2: "lớp", bgWord3: "ảnh", captionText: "tách bạch từng lớp dữ liệu" },
        en: { planeNames: ["ROOM", "TYPE", "SUBJECT", "CAPTIONS", "SOUND"], bgWord1: "every", bgWord2: "single", bgWord3: "piece", captionText: "every single visual layer" },
      },
    },
    {
      id: "32_sketch_words", alias: "mc_13_sketch_words", pack: "masterclass", counter: "MC-13/26", name: "sketch words",
      sfx: ["page-turn.wav"], layers: ["L0", "L1", "L2"],
      titleVi: "Chữ Phác Thảo Bút Mực", titleEn: "Sketch Crosshatch Words",
      descVi: "Giấy kẻ ngang trượt sau đầu, chữ viết tay mở đầu & chữ serif lớn tô gạch chéo bút mực đỏ rượu.",
      descEn: "Ruled cream paper behind speaker with cursive kicker and burgundy crosshatched serif headline.",
      easing: "10fps boil sketch", fonts: ["Dancing Script", "Playfair Display"], peakProgress: 0.78,
      defaultProps: { vi: { kicker: "Với tôi, đó là", word: "ý tưởng" }, en: { kicker: "For me, that's", word: "ideas" } },
    },
    {
      id: "33_orbit_ring", alias: "mc_14_orbit_ring", pack: "masterclass", counter: "MC-14/26", name: "orbit ring",
      sfx: ["whoosh.wav"], layers: ["L0", "L1", "L2", "L3"],
      titleVi: "Vòng Chữ Quay 3D (v2)", titleEn: "3D Orbit Text Ring (v2)",
      descVi: "Chiếu hình trụ 3D quanh cổ áo & sau đầu: tự co bề ngang 2 mép, DoF blur cung sau L1, spotlight vàng cung trước L3.",
      descEn: "True 3D cylinder text ring orbiting the collar/head with foreshortening, L1 DoF blur, and L3 gold spotlight.",
      easing: "whip-spin + Z-sort", fonts: ["Playfair Display 700"], peakProgress: 0.56,
      defaultProps: {
        vi: { ringText: "QUAY PHIM • VIẾT LÁCH • ĐỨNG TRƯỚC ỐNG KÍNH • ", radius: 455, pitchDeg: 28, rollDeg: -4.5, centerY: 0.51, fontSize: 66, rotations: 0.78, tracking: 12 },
        en: { ringText: "FILMING • WRITING • BEING ON CAMERA • ", radius: 455, pitchDeg: 28, rollDeg: -4.5, centerY: 0.51, fontSize: 68, rotations: 0.78, tracking: 12 },
      },
    },
    {
      id: "34_incoming_call", alias: "mc_15_incoming_call", pack: "masterclass", counter: "MC-15/26", name: "incoming call",
      sfx: ["ding.wav", "mouse-click.wav"], layers: ["L0", "L2", "L3"],
      titleVi: "Thông Báo Cuộc Gọi Đến", titleEn: "Incoming Call Banner",
      descVi: "Banner cuộc gọi iOS tối mờ trên đỉnh màn hình, bấm từ chối & thu gọn thành pill trạng thái.",
      descEn: "Frosted iOS incoming-call banner at top that declines and morphs into a compact status pill.",
      easing: "backOut(t)", fonts: ["Be Vietnam Pro"], peakProgress: 0.55,
      defaultProps: {
        vi: { caller: "Biên tập viên video", sub: "Cuộc gọi đến", declined: "Đã từ chối cuộc gọi" },
        en: { caller: "Your Video Editor", sub: "Incoming call", declined: "Call declined" },
      },
    },
    {
      id: "35_clone_row", alias: "mc_16_clone_row", pack: "masterclass", counter: "MC-16/26", name: "clone row",
      sfx: ["whoosh.wav"], layers: ["L0", "L1", "L2"],
      titleVi: "Hàng Nhân Bản Chủ Thể", titleEn: "Subject Clone Row",
      descVi: "3 cặp bản sao chủ thể L2 thu nhỏ và tối dần trượt tỏa đối xứng 2 bên phía sau chủ thể chính.",
      descEn: "Three symmetrical pairs of progressively scaled & dimmed subject clones fanning out on L1.",
      easing: "easeOutQuart(t)", fonts: ["Be Vietnam Pro"], peakProgress: 0.58,
      defaultProps: { vi: { pairs: 3 }, en: { pairs: 3 } },
    },
    {
      id: "36_code_body", alias: "mc_17_code_body", pack: "masterclass", counter: "MC-17/26", name: "code body",
      sfx: ["tick.wav", "switch.wav"], layers: ["L0", "L1", "L2", "L3"],
      titleVi: "Dòng Mã Phủ Cơ Thể", titleEn: "Code Mosaic Body",
      descVi: "Chân dung chủ thể ghép từ hàng nghìn ký tự mã nguồn cuộn qua 3 mức phân giải mang màu RGB gốc.",
      descEn: "Scrolling monospace code mosaic tinted by live subject RGB pixels across 3 density steps.",
      easing: "3-step density ladder", fonts: ["JetBrains Mono 700"], peakProgress: 0.62,
      defaultProps: {
        vi: { snippet: "const hieuUng=renderFrame(t);const lop=['L0','L1','L2','L3','L4'];//XuatVideo30fps()" },
        en: { snippet: "const fx=renderFrame(t);const layers=['L0','L1','L2','L3','L4'];//Export30fps()" },
      },
    },
    {
      id: "37_comment_drop", alias: "mc_18_comment_drop", pack: "masterclass", counter: "MC-18/26", name: "comment drop",
      sfx: ["tick.wav", "mouse-click.wav"], layers: ["L0", "L2", "L3"],
      titleVi: "Thả Bình Luận Tương Tác", titleEn: "Comment Drop Reply",
      descVi: "Từ khóa cỡ lớn rơi lọt vào thanh bình luận, đăng thẻ, thả tim & nối đường cong tới phản hồi.",
      descEn: "Giant keyword drops into comment bar, posts with rose heart, and threads an auto-reply card.",
      easing: "easeInQuart + backOut", fonts: ["Be Vietnam Pro"], peakProgress: 0.72,
      defaultProps: {
        vi: { keyword: "MẪU", placeholder: "Thêm bình luận...", postBtn: "Đăng", userLabel: "bạn • vừa xong", replyHandle: "studio.demo • vừa xong", replyText: "Đang gửi bộ mẫu ngay cho bạn." },
        en: { keyword: "EDIT", placeholder: "Add a comment...", postBtn: "Post", userLabel: "you • now", replyHandle: "studio.demo • now", replyText: "Sending you the link right now." },
      },
    },
    {
      id: "38_follow_pill", alias: "mc_19_follow_pill", pack: "masterclass", counter: "MC-19/26", name: "follow pill",
      sfx: ["mouse-click.wav", "ding.wav"], layers: ["L0", "L2", "L3"],
      titleVi: "Nút Theo Dõi CTA", titleEn: "Follow Pill CTA",
      descVi: "Thanh pill CTA trắng nổi phía trên vùng phụ đề với nút Theo dõi bật nảy chuyển trạng thái.",
      descEn: "Floating white CTA pill positioned cleanly above captions with spring-bounce Follow toggle.",
      easing: "backOut + springOut", fonts: ["Be Vietnam Pro"], peakProgress: 0.65,
      defaultProps: {
        vi: { handle: "@studio.sangtao", sub: "Mẹo dựng phim mỗi ngày", btnOff: "Theo dõi", btnOn: "✓ Đang theo dõi" },
        en: { handle: "@studio.motion", sub: "Daily editing tips", btnOff: "Follow", btnOn: "✓ Following" },
      },
    },
    {
      id: "39_head_stack", alias: "mc_20_head_stack", pack: "masterclass", counter: "MC-20/26", name: "head stack",
      sfx: ["soft-impact.wav"], layers: ["L0", "L1", "L2"],
      titleVi: "Thẻ Rơi Xếp Chồng", titleEn: "Falling Head Stack",
      descVi: "5 thẻ tên hiệu ứng thả rơi theo trọng lực xếp chồng nghiêng phía sau đầu chủ thể trên lớp L1.",
      descEn: "Five gravity-dropped topic cards stacking tilted behind the speaker's head on L1.",
      easing: "springOut + easeInQuart", fonts: ["Be Vietnam Pro 700"], peakProgress: 0.56,
      defaultProps: {
        vi: { cards: ["Đồng hồ", "Tờ tiền cổ", "Vòng chữ 3D", "Chém khung", "Trang báo"] },
        en: { cards: ["Day dial", "Banknote", "Orbit ring", "Blade slice", "Press front"] },
      },
    },
    {
      id: "40_rack_focus", alias: "mc_21_rack_focus", pack: "masterclass", counter: "MC-21/26", name: "rack focus",
      sfx: ["whoosh.wav"], layers: ["L0", "L2"],
      titleVi: "Chuyển Nét Điện Ảnh", titleEn: "Cinematic Rack Focus",
      descVi: "Chuyển nét ống kính từ hậu cảnh sang chủ thể L2 (L0 mờ 18px, chủ thể nét căng) kèm lens breathe.",
      descEn: "Shallow DoF rack focus pulling sharpness from background L0 onto subject L2.",
      easing: "easeInOutQuint(t)", fonts: ["Be Vietnam Pro"], peakProgress: 0.65,
      defaultProps: { vi: { maxBgBlur: 18, maxSubjBlur: 11 }, en: { maxBgBlur: 18, maxSubjBlur: 11 } },
    },
    {
      id: "41_banknote", alias: "mc_22_banknote", pack: "masterclass", counter: "MC-22/26", name: "banknote",
      sfx: ["page-turn.wav", "ding.wav"], layers: ["L0", "L2", "L4"],
      titleVi: "Tờ Tiền Khắc Nét Cổ", titleEn: "Engraved Banknote",
      descVi: "Tờ tiền khắc vạch ngang chân dung chủ thể trong huy chương guilloche xám xanh & bộ đếm số lớn.",
      descEn: "Engraved guilloche banknote with horizontal-line portrait medallion and animated number counter.",
      easing: "easeOutQuart(t)", fonts: ["Playfair Display", "JetBrains Mono"], peakProgress: 0.68,
      defaultProps: {
        vi: { targetNumber: 174953, serial: "FX 17495335 VN", subtitle: "KHO HIỆU ỨNG REELS", sealLine1: "Bộ Thư Viện", sealLine2: "Độc Lập", sealRole: "CHUẨN 30FPS", noteText: "SỐ LIỆU MINH HỌA KỸ THUẬT." },
        en: { targetNumber: 174953, serial: "FX 17495335 EN", subtitle: "MOTION FX LIBRARY", sealLine1: "Local", sealLine2: "Edition", sealRole: "30FPS SPEC", noteText: "THIS NOTE IS NOT MONEY. DEMO SPEC." },
      },
    },
    {
      id: "42_impact_frame", alias: "mc_23_impact_frame", pack: "masterclass", counter: "MC-23/26", name: "impact frame",
      sfx: ["soft-impact.wav"], layers: ["L0", "L2", "L4"],
      titleVi: "Khung Chớp Manga", titleEn: "Anime Impact Frame",
      descVi: "Khung chớp manga tương phản 2 pha (âm bản đen -> nền kem mực đen) với tia tốc độ & chữ khối.",
      descEn: "Two-phase manga impact burst (dark inverted -> cream ink threshold) with speed lines & bold type.",
      easing: "12fps impact boil", fonts: ["Anton / Display 900"], peakProgress: 0.60,
      defaultProps: { vi: { impactWord: "BÙNG NỔ" }, en: { impactWord: "IMPACT" } },
    },
    {
      id: "43_dolly_zoom", alias: "mc_24_dolly_zoom", pack: "masterclass", counter: "MC-24/26", name: "dolly zoom",
      sfx: ["whoosh.wav"], layers: ["L0", "L2"],
      titleVi: "Thu Phóng Vertigo", titleEn: "Hitchcock Dolly Zoom",
      descVi: "Hậu cảnh L0 phóng đại 1.44× trong khi chủ thể L2 giữ nguyên/thu nhẹ tạo hiệu ứng tách chiều sâu.",
      descEn: "Hitchcock vertigo push-pull zooming L0 backdrop 1.44× while anchoring L2 subject.",
      easing: "easeInOutQuint(t)", fonts: ["Be Vietnam Pro"], peakProgress: 0.65,
      defaultProps: { vi: { maxBgZoom: 1.44, subjScale: 0.95 }, en: { maxBgZoom: 1.44, subjScale: 0.95 } },
    },
    {
      id: "44_highlight_captions", alias: "mc_25_highlight_captions", pack: "masterclass", counter: "MC-25/26", name: "highlight captions",
      sfx: ["tick.wav"], layers: ["L0", "L2", "L4"],
      titleVi: "Phụ Đề Nhấn Từ Khóa", titleEn: "Editorial Highlight Captions",
      descVi: "Thanh phụ đề chữ Serif đặt gọn trong vùng an toàn dưới với từ khóa nhấn màu & nghiêng.",
      descEn: "Clean editorial serif caption pill with progressive word highlight and **keyword** emphasis.",
      easing: "linear word sweep", fonts: ["Playfair Display 600"], peakProgress: 0.62,
      defaultProps: {
        vi: { text: "Chỉ một bộ **hiệu ứng** chuẩn xác đủ nâng tầm video.", variant: "forest-pill" },
        en: { text: "One clean **effects** system transforms your whole edit.", variant: "forest-pill" },
      },
    },
    {
      id: "45_checklist_hud", alias: "mc_26_checklist_hud", pack: "masterclass", counter: "MC-26/26", name: "checklist hud",
      sfx: ["switch.wav", "tick.wav"], layers: ["L0", "L2", "L3"],
      titleVi: "Bảng Danh Sách Tiến Độ", titleEn: "Checklist Tracker HUD",
      descVi: "Bảng HUD kính mờ góc phải trên tự nhảy thanh sáng theo từng mục & gắn badge tổng kết vàng.",
      descEn: "Top-right frosted glass tracker HUD stepping active highlight pills down a live checklist.",
      easing: "easeOutCubic(t)", fonts: ["Be Vietnam Pro", "JetBrains Mono"], peakProgress: 0.60,
      defaultProps: {
        vi: { header: "TRONG VIDEO NÀY", badge: "+ 26 hiệu ứng cục bộ", items: ["Con trỏ chọn khung", "Nhân bản chủ thể", "Đồng hồ thời gian", "Bàn phím gợi ý", "Vòng chữ 3D", "Dòng mã cơ thể", "Bức tường dữ liệu", "Lao xuyên mặt chữ", "Bung tách lớp 3D", "Phác thảo bút mực", "Lưỡi dao chém khung", "Tờ tiền khắc nét"] },
        en: { header: "IN THIS VIDEO", badge: "+ 26 local effects", items: ["Live cursor", "Clone row", "Day dial", "Predict keys", "Orbit ring", "Code body", "Post wall", "Letter dive", "Layer explode", "Sketch words", "Blade slice", "Banknote"] },
      },
    },
  ];

  const ALIASES = {};
  CATALOG.forEach((c) => {
    ALIASES[c.id] = c.id;
    if (c.alias) ALIASES[c.alias] = c.id;
    // Also map short masterclass IDs like 01_press_front -> 20_press_front
    if (c.alias && c.alias.startsWith("mc_")) {
      ALIASES[c.alias.slice(3)] = c.id;
    }
  });

  function drawPlateDefault(ctx0, bgImg, layers, opts = {}) {
    if (!layers.L0 || !bgImg) return;
    const scale = opts.bgScale || 1;
    const blurPx = opts.bgBlur || 0;
    const bright = opts.bgBrightness !== undefined ? opts.bgBrightness : 1;
    ctx0.save();
    const flt = [];
    if (blurPx > 0) flt.push(`blur(${blurPx.toFixed(1)}px)`);
    if (bright !== 1) flt.push(`brightness(${bright.toFixed(2)})`);
    ctx0.filter = flt.length ? flt.join(" ") : "none";
    ctx0.translate(W / 2, H * 0.42);
    ctx0.scale(scale, scale);
    ctx0.translate(-W / 2, -H * 0.42);
    ctx0.drawImage(bgImg, 0, 0, W, H);
    ctx0.restore();
  }

  function drawSubjectDefault(ctx2, subjCanvas, layers, opts = {}) {
    if (!layers.L2 || !subjCanvas) return;
    const scale = opts.subjScale || 1;
    const blurPx = opts.subjBlur || 0;
    const op = opts.subjOpacity !== undefined ? opts.subjOpacity : 1;
    ctx2.save();
    ctx2.globalAlpha = op;
    ctx2.filter = blurPx > 0 ? `blur(${blurPx.toFixed(1)}px)` : "none";
    ctx2.translate(W / 2 + (opts.tx || 0), H * 0.55 + (opts.ty || 0));
    ctx2.scale(scale, scale);
    ctx2.translate(-W / 2, -H * 0.55);
    ctx2.drawImage(subjCanvas, 0, 0, W, H);
    ctx2.restore();
  }

  function render(ctxObj, state, meta, ds, layers, subjectCanvas, props) {
    const { cL0, cL2, domL1, domL3, domL4 } = ctxObj;
    const ctx0 = cL0.getContext("2d");
    const ctx2 = cL2.getContext("2d");
    const bgImg = state.bgImage;
    const p = clamp01(state.progress ?? meta.peakProgress ?? 0.6);
    const lang = state.lang === "en" ? "en" : "vi";
    const { tokens, fonts } = resolveTokensAndFonts(ds);

    const eid = meta.id;

    // 20_press_front
    if (eid === "20_press_front") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      if (layers.L4 && bgImg) {
        const ht = ensureHalftone(bgImg);
        const c = makeCanvas();
        const cctx = c.getContext("2d");
        const enter = easeOutCubic(subP(p, 0, 0.14));
        cctx.save();
        cctx.translate(W / 2, H / 2);
        cctx.scale(lerp(1.06, 1.0, enter), lerp(1.06, 1.0, enter));
        cctx.translate(-W / 2, -H / 2);
        drawNewspaperPage(cctx, p, props, tokens, fonts, ht);
        cctx.restore();
        domL4.appendChild(c);
      }
    }

    // 21_paper_tear
    else if (eid === "21_paper_tear") {
      const enter = easeOutCubic(p);
      drawPlateDefault(ctx0, bgImg, layers, { bgScale: lerp(1.03, 1.0, enter) });
      drawSubjectDefault(ctx2, subjectCanvas, layers, { subjScale: lerp(1.03, 1.0, enter) });
      if (layers.L4 && bgImg) {
        const ht = ensureHalftone(bgImg);
        const pressCopy = CATALOG[0].defaultProps[lang] || CATALOG[0].defaultProps.vi;
        const pageC = document.createElement("canvas");
        pageC.width = W; pageC.height = H;
        drawNewspaperPage(pageC.getContext("2d"), 1.0, pressCopy, tokens, fonts, ht);

        const tearT = easeInQuart(subP(p, 0.12, 0.92));
        const splitOffset = tearT * (W * 0.62);
        const outC = makeCanvas();
        const octx = outC.getContext("2d");
        const rng = mulberry32(991);
        const seamPts = [];
        for (let y = 0; y <= H; y += 28) seamPts.push([W * 0.5 + (rng() - 0.5) * 44, y]);

        const drawHalf = (isRight) => {
          octx.save();
          const dx = isRight ? splitOffset : -splitOffset;
          const rot = (isRight ? 1 : -1) * tearT * 0.06;
          octx.translate(W / 2 + dx, H / 2); octx.rotate(rot); octx.translate(-W / 2, -H / 2);
          octx.shadowColor = "rgba(0,0,0,0.65)"; octx.shadowBlur = 24; octx.shadowOffsetX = isRight ? -8 : 8;
          octx.beginPath();
          if (!isRight) {
            octx.moveTo(0, 0); seamPts.forEach(([sx, sy]) => octx.lineTo(sx + 10, sy)); octx.lineTo(0, H);
          } else {
            octx.moveTo(W, 0); seamPts.forEach(([sx, sy]) => octx.lineTo(sx - 10, sy)); octx.lineTo(W, H);
          }
          octx.closePath(); octx.fillStyle = "#FAF6EE"; octx.fill();
          octx.shadowColor = "transparent";
          octx.beginPath();
          if (!isRight) {
            octx.moveTo(0, 0); seamPts.forEach(([sx, sy]) => octx.lineTo(sx - 3, sy)); octx.lineTo(0, H);
          } else {
            octx.moveTo(W, 0); seamPts.forEach(([sx, sy]) => octx.lineTo(sx + 3, sy)); octx.lineTo(W, H);
          }
          octx.closePath(); octx.clip(); octx.drawImage(pageC, 0, 0);
          octx.restore();
        };
        if (tearT < 0.99) { drawHalf(false); drawHalf(true); }
        domL4.appendChild(outC);
      }
    }

    // 22_blade_slice
    else if (eid === "22_blade_slice") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      if (layers.L4 && bgImg) {
        const splitEnv = p < 0.5 ? easeOutQuart(subP(p, 0.12, 0.5)) : 1 - easeInQuart(subP(p, 0.58, 0.94));
        const shift = splitEnv * (props.maxShiftPx || 92);
        const rad = ((props.angleDeg || -19) * Math.PI) / 180;
        const dx = Math.cos(rad) * shift, dy = Math.sin(rad) * shift;
        const c = makeCanvas(); const cctx = c.getContext("2d");
        const yLeft = H * 0.495, yRight = yLeft + Math.tan(rad) * W;
        if (splitEnv > 0.02) {
          cctx.fillStyle = "#080A09"; cctx.fillRect(0, 0, W, H);
          cctx.save();
          cctx.beginPath(); cctx.moveTo(0, 0); cctx.lineTo(W, 0); cctx.lineTo(W, yRight - 7 * splitEnv); cctx.lineTo(0, yLeft - 7 * splitEnv); cctx.closePath(); cctx.clip();
          cctx.translate(dx, dy);
          if (layers.L0) cctx.drawImage(bgImg, 0, 0, W, H);
          if (layers.L2) cctx.drawImage(subjectCanvas, 0, 0, W, H);
          cctx.restore();

          cctx.save();
          cctx.beginPath(); cctx.moveTo(0, yLeft + 7 * splitEnv); cctx.lineTo(W, yRight + 7 * splitEnv); cctx.lineTo(W, H); cctx.lineTo(0, H); cctx.closePath(); cctx.clip();
          cctx.translate(-dx * 0.7, -dy * 0.7);
          if (layers.L0) cctx.drawImage(bgImg, 0, 0, W, H);
          if (layers.L2) cctx.drawImage(subjectCanvas, 0, 0, W, H);
          cctx.restore();

          const glint = Math.max(0, 1 - Math.abs(p - 0.35) * 4);
          if (glint > 0) {
            cctx.strokeStyle = `rgba(244,241,234,${glint * 0.75})`; cctx.lineWidth = 3;
            cctx.beginPath(); cctx.moveTo(0, yLeft); cctx.lineTo(W, yRight); cctx.stroke();
          }
        }
        domL4.appendChild(c);
      }
    }

    // 23_editorial_flash
    else if (eid === "23_editorial_flash") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      if (layers.L4) {
        const words = props.words || [];
        const item = words[Math.min(words.length - 1, Math.floor(p * words.length))] || { text: "", italic: false };
        const font = item.italic ? `italic 600 104px ${fonts.serif}` : `700 92px ${fonts.body}`;
        domL4.innerHTML = `<div style="position:absolute;inset:0;background:${tokens.primary};display:flex;align-items:center;justify-content:center;padding:80px;"><div style="color:${tokens.paper};font:${font};letter-spacing:-0.02em;text-align:center;">${esc(item.text)}</div></div>`;
      }
    }

    // 24_post_wall
    else if (eid === "24_post_wall") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      if (layers.L1) {
        const fillP = easeOutCubic(subP(p, 0.06, 0.88));
        const cols = 24, rows = 10, total = cols * rows, filled = Math.floor(fillP * total);
        const dayVal = String(Math.max(1, Math.round(fillP * (props.targetDays || 564)))).padStart(3, "0");
        const postVal = Math.round(fillP * (props.targetCount || 1711)).toLocaleString("en-US");
        const palette = [tokens.paper, tokens.gold, "#68786F", tokens.primary, "#A3AB9E"];
        const rng = mulberry32(2026);
        const c = makeCanvas(); const cctx = c.getContext("2d");
        const leftX = 56, rightX = W - 56, topY = 250;
        cctx.fillStyle = tokens.textPrimary; cctx.font = `500 22px ${fonts.mono}`; cctx.textAlign = "left";
        cctx.fillText(`${props.dayLabel}  ${dayVal}`, leftX + 68, topY + 20);
        cctx.strokeStyle = "rgba(244,241,234,0.28)"; cctx.strokeRect(leftX, topY + 2, 22, 22);
        cctx.fillStyle = fillP > 0.8 ? tokens.gold : "rgba(244,241,234,0.18)"; cctx.fillRect(leftX + 28, topY + 2, 22, 22);
        cctx.textAlign = "right";
        cctx.fillStyle = fillP > 0.94 ? tokens.gold : tokens.textPrimary;
        cctx.font = `700 62px ${fonts.mono}`; cctx.fillText(postVal, rightX - 132, topY + 24);
        cctx.fillStyle = tokens.textMuted; cctx.font = `500 20px ${fonts.mono}`; cctx.fillText(props.unitLabel, rightX, topY + 20);

        const gridW = W - 112, gap = 7, tile = (gridW - gap * (cols - 1)) / cols, startY = 296;
        for (let r = 0; r < rows; r++) {
          for (let col = 0; col < cols; col++) {
            const idx = r * cols + col, x = leftX + col * (tile + gap), y = startY + r * (tile + gap);
            const roll = rng();
            if (idx < filled && roll > 0.08) {
              cctx.fillStyle = palette[Math.floor(rng() * palette.length)];
              cctx.beginPath(); cctx.roundRect(x, y, tile, tile, 4); cctx.fill();
            } else {
              cctx.strokeStyle = "rgba(244,241,234,0.20)"; cctx.lineWidth = 1.5;
              cctx.beginPath(); cctx.roundRect(x, y, tile, tile, 4); cctx.stroke();
            }
          }
        }
        const legY = startY + rows * (tile + gap) + 34;
        cctx.strokeStyle = "rgba(244,241,234,0.35)"; cctx.strokeRect(leftX, legY - 16, 18, 18);
        cctx.fillStyle = tokens.textMuted; cctx.textAlign = "left"; cctx.font = `500 18px ${fonts.mono}`;
        cctx.fillText(props.emptyLabel, leftX + 28, legY);
        domL1.appendChild(c);
      }
    }

    // 25_predict_keys
    else if (eid === "25_predict_keys") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      if (layers.L3) {
        const slide = backOut(subP(p, 0, 0.22)), ty = lerp(420, 0, slide);
        const fullText = (props.prefix || "") + (props.highlightWord || "");
        const typeP = subP(p, 0.14, 0.85), charCount = Math.round(fullText.length * typeP);
        const typedPrefix = fullText.slice(0, Math.min(charCount, (props.prefix || "").length));
        const typedHi = charCount > (props.prefix || "").length ? fullText.slice((props.prefix || "").length, charCount) : "";
        const rows = [["q","w","e","r","t","y","u","i","o","p"],["a","s","d","f","g","h","j","k","l"],["⇧","z","x","c","v","b","n","m","⌫"]];
        const activeChar = rows[0][Math.floor(typeP * 18) % 10] || "y";
        const rKeys = (row) => row.map((k) => {
          const isAct = k === "⇧" || k === "⌫";
          const isOn = typeP > 0.05 && typeP < 0.88 && k === activeChar;
          const bg = isAct ? tokens.primaryDeep : tokens.paper, fg = isAct ? tokens.textPrimary : tokens.textInk;
          const pop = isOn ? `<div style="position:absolute;bottom:0;left:-8px;right:-8px;height:132px;background:#FAF6EE;color:${tokens.textInk};border-radius:18px;display:flex;align-items:flex-start;justify-content:center;padding-top:16px;font:700 44px ${fonts.body};box-shadow:0 12px 24px rgba(0,0,0,0.45);z-index:10;">${k.toUpperCase()}</div>` : "";
          return `<div style="position:relative;flex:${isAct ? 1.4 : 1};height:78px;background:${bg};color:${fg};border-radius:14px;display:flex;align-items:center;justify-content:center;font:600 32px ${fonts.body};box-shadow:0 3px 0 rgba(0,0,0,0.28);">${esc(k)}${pop}</div>`;
        }).join("");
        domL3.innerHTML = `<div style="position:absolute;left:42px;right:42px;top:860px;transform:translateY(${ty.toFixed(1)}px);font-family:${fonts.body};">
          <div style="background:${tokens.primaryDeep};border:1px solid rgba(244,241,234,0.18);border-radius:28px;padding:24px 28px;display:flex;align-items:center;justify-content:space-between;gap:20px;box-shadow:0 18px 40px rgba(0,0,0,0.45);">
            <div style="font:500 34px/1.3 ${fonts.body};color:${tokens.textPrimary};flex:1;">${esc(typedPrefix)}<span style="color:${tokens.gold};font-weight:700;">${esc(typedHi)}</span><span style="display:inline-block;width:4px;height:36px;background:${tokens.gold};vertical-align:middle;margin-left:4px;"></span></div>
            <div style="width:58px;height:58px;border-radius:50%;background:${tokens.textPrimary};color:${tokens.primaryDeep};display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:900;flex-shrink:0;">↑</div>
          </div>
          <div style="margin-top:14px;background:rgba(74,85,78,0.88);backdrop-filter:blur(12px);border-radius:26px;padding:16px;box-shadow:0 24px 48px rgba(0,0,0,0.5);">
            <div style="display:flex;gap:12px;margin-bottom:14px;">${(props.suggestions || []).map((s, i) => `<div style="flex:1;height:58px;border-radius:14px;background:${i === 1 && typeP > 0.78 ? tokens.primary : tokens.paper};color:${i === 1 && typeP > 0.78 ? tokens.gold : tokens.textInk};display:flex;align-items:center;justify-content:center;font:600 28px ${fonts.body};">${esc(s)}</div>`).join("")}</div>
            <div style="display:flex;flex-direction:column;gap:12px;">
              <div style="display:flex;gap:9px;">${rKeys(rows[0])}</div>
              <div style="display:flex;gap:9px;padding:0 36px;">${rKeys(rows[1])}</div>
              <div style="display:flex;gap:9px;">${rKeys(rows[2])}</div>
              <div style="display:flex;gap:9px;">
                <div style="flex:1.4;height:78px;background:${tokens.primaryDeep};color:${tokens.textPrimary};border-radius:14px;display:flex;align-items:center;justify-content:center;font:600 26px ${fonts.body};">123</div>
                <div style="flex:0.8;height:78px;background:${tokens.paper};color:${tokens.textInk};border-radius:14px;display:flex;align-items:center;justify-content:center;font:600 32px ${fonts.body};">,</div>
                <div style="flex:4.8;height:78px;background:#CEC5B6;color:${tokens.textInk};border-radius:14px;display:flex;align-items:center;justify-content:center;font:500 26px ${fonts.body};">space</div>
                <div style="flex:0.8;height:78px;background:${tokens.paper};color:${tokens.textInk};border-radius:14px;display:flex;align-items:center;justify-content:center;font:600 32px ${fonts.body};">.</div>
                <div style="flex:1.7;height:78px;background:${tokens.primaryDeep};color:${tokens.textPrimary};border-radius:14px;display:flex;align-items:center;justify-content:center;font:600 26px ${fonts.body};">return</div>
              </div>
            </div>
          </div>
        </div>`;
      }
    }

    // 26_day_dial
    else if (eid === "26_day_dial") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      if (layers.L1) {
        const sweep = easeOutCubic(subP(p, 0.04, 0.94));
        const endAngle = -Math.PI / 2 + sweep * Math.PI * 2;
        const cx = W * 0.50, cy = H * 0.43, R = 480;
        const c = makeCanvas(); const cctx = c.getContext("2d");
        cctx.save();
        cctx.beginPath(); cctx.moveTo(cx, cy); cctx.arc(cx, cy, H, -Math.PI / 2, endAngle, false); cctx.closePath(); cctx.clip();
        cctx.fillStyle = tokens.paper; cctx.fillRect(0, 0, W, H);
        cctx.strokeStyle = tokens.textInk; cctx.lineWidth = 2; cctx.beginPath(); cctx.arc(cx, cy, R, 0, Math.PI * 2); cctx.stroke();
        cctx.lineWidth = 1; cctx.beginPath(); cctx.arc(cx, cy, R - 108, 0, Math.PI * 2); cctx.stroke();
        for (let h = 0; h < 12; h++) {
          const ang = -Math.PI / 2 + (h / 12) * Math.PI * 2;
          cctx.strokeStyle = "rgba(20,23,21,0.22)";
          cctx.beginPath(); cctx.moveTo(cx + Math.cos(ang) * (R - 280), cy + Math.sin(ang) * (R - 280)); cctx.lineTo(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R); cctx.stroke();
          cctx.fillStyle = tokens.textInk; cctx.font = `400 54px ${fonts.serif}`; cctx.textAlign = "center"; cctx.textBaseline = "middle";
          cctx.fillText(h === 0 ? "12" : String(h), cx + Math.cos(ang) * (R - 54), cy + Math.sin(ang) * (R - 54));
          const wa = ang + Math.PI / 12, wr = R - 165;
          cctx.save(); cctx.translate(cx + Math.cos(wa) * wr, cy + Math.sin(wa) * wr); cctx.rotate(wa + Math.PI / 2);
          cctx.font = `italic 600 32px ${fonts.serif}`; cctx.fillText(props.ringWord, 0, 0); cctx.restore();
        }
        cctx.restore();
        if (sweep < 0.96) {
          cctx.save();
          cctx.beginPath(); cctx.moveTo(cx, cy); cctx.arc(cx, cy, H, endAngle, endAngle + 0.24, false); cctx.closePath();
          cctx.fillStyle = "#060706"; cctx.fill();
          const mid = endAngle + 0.12;
          cctx.translate(cx + Math.cos(mid) * (R - 140), cy + Math.sin(mid) * (R - 140)); cctx.rotate(mid + Math.PI);
          cctx.fillStyle = tokens.textPrimary; cctx.font = `italic 600 44px ${fonts.serif}`; cctx.textAlign = "center"; cctx.textBaseline = "middle";
          cctx.fillText(props.trailWord, 0, 0); cctx.restore();
        }
        cctx.strokeStyle = tokens.gold; cctx.lineWidth = 3; cctx.beginPath(); cctx.moveTo(cx, 0); cctx.lineTo(cx, cy - R + 110); cctx.stroke();
        domL1.appendChild(c);
      }
    }

    // 27_letter_dive
    else if (eid === "27_letter_dive") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      if (layers.L4) {
        const wipeP = easeOutCubic(subP(p, 0, 0.24));
        const diveP = easeInQuart(subP(p, 0.36, 0.96));
        const scale = lerp(1.0, 18.0, diveP);
        const c = makeCanvas(); const cctx = c.getContext("2d");
        if (diveP < 0.98) {
          cctx.save();
          cctx.fillStyle = tokens.paper;
          if (wipeP < 1) {
            cctx.fillRect(0, 0, W, H * 0.52 * wipeP);
            cctx.fillRect(0, H * (1 - 0.52 * wipeP), W, H * 0.52 * wipeP);
          } else cctx.fillRect(0, 0, W, H);
          cctx.globalCompositeOperation = "destination-out";
          cctx.translate(W / 2, H * 0.48); cctx.scale(scale, scale);
          cctx.textAlign = "center"; cctx.textBaseline = "middle";
          const word = props.word || "đột phá.";
          cctx.font = `700 ${word.length > 8 ? 185 : 230}px ${fonts.serif}`;
          cctx.fillStyle = "#000"; cctx.fillText(word, 0, 0);
          cctx.restore();
        }
        domL4.appendChild(c);
      }
    }

    // 28_live_cursor
    else if (eid === "28_live_cursor") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      if (layers.L3) {
        const { subjUrl } = getMediaSources(bgImg, subjectCanvas, state);
        const drag = easeOutQuart(subP(p, 0.08, 0.56)), pipIn = backOut(subP(p, 0.58, 0.88));
        const bx = lerp(520, 42, drag), by = lerp(580, 430, drag), bw = lerp(120, 740, drag), bh = lerp(140, 860, drag);
        const cx = bx + bw - 28, cy = by + bh - 24;
        const handles = [[0,0],[0.5,0],[1,0],[0,0.5],[1,0.5],[0,1],[0.5,1],[1,1]].map(([hx,hy]) =>
          `<div style="position:absolute;left:${hx*100}%;top:${hy*100}%;width:16px;height:16px;margin:-8px 0 0 -8px;background:#fff;border:2px solid ${tokens.gold};"></div>`
        ).join("");
        const pipHtml = pipIn > 0.02
          ? `<div style="position:absolute;right:${lerp(-420, 44, pipIn).toFixed(1)}px;top:370px;width:360px;height:660px;background:${tokens.primary};border:3px solid ${tokens.gold};box-shadow:0 24px 56px rgba(0,0,0,0.65);overflow:hidden;">
              <div style="padding:34px 20px 10px;text-align:center;color:${tokens.paper};font:italic 700 44px ${fonts.serif};">${esc(props.pipTitle)}</div>
              <img src="${subjUrl}" alt="" style="position:absolute;bottom:0;left:0;width:100%;height:78%;object-fit:cover;">
              <div style="position:absolute;bottom:-42px;left:0;right:0;text-align:center;color:${tokens.textPrimary};font:500 22px ${fonts.mono};">${esc(props.pipLabel)}</div>
            </div>` : "";
        domL3.innerHTML = `
          <div style="position:absolute;left:${bx + bw * 0.42}px;top:0;bottom:0;width:2px;background:rgba(217,107,107,0.65);opacity:${drag};"></div>
          <div style="position:absolute;left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px;border:3px solid ${tokens.gold};opacity:${Math.min(1, drag * 2)};">
            <div style="position:absolute;top:-52px;left:50%;transform:translateX(-50%);background:${tokens.gold};color:${tokens.textInk};padding:6px 18px;border-radius:10px;font:700 24px ${fonts.mono};white-space:nowrap;">${Math.round(bw * 1.33)} × ${Math.round(bh * 1.05)}</div>
            ${handles}
          </div>
          ${pipHtml}
          <div style="position:absolute;left:${cx}px;top:${cy}px;">
            <svg width="46" height="54" viewBox="0 0 24 28" style="filter:drop-shadow(0 6px 10px rgba(0,0,0,0.6));"><path d="M2 2 L2 23 L8 17 L13 26 L17 24 L12 15 L20 15 Z" fill="#FFFFFF" stroke="#141715" stroke-width="1.5"/></svg>
            <div style="position:absolute;left:32px;top:40px;background:${tokens.primaryDeep};border:2px solid rgba(244,241,234,0.45);color:${tokens.textPrimary};padding:7px 20px;border-radius:999px;font:600 24px ${fonts.body};white-space:nowrap;box-shadow:0 8px 20px rgba(0,0,0,0.45);">${esc(props.cursorTag)}</div>
          </div>`;
      }
    }

    // 29_blow_away
    else if (eid === "29_blow_away") {
      // Synthesize clean darkened blurred background plate on L0
      drawPlateDefault(ctx0, bgImg, layers, { bgBlur: 26, bgBrightness: 0.72, bgScale: 1.04 });
      const disP = subP(p, 0.08, 0.94);
      if (layers.L2 && subjectCanvas) {
        ctx2.save();
        ctx2.drawImage(subjectCanvas, 0, 0, W, H);
        if (disP > 0) {
          ctx2.globalCompositeOperation = "destination-out";
          const grad = ctx2.createLinearGradient(0, 0, W, H);
          const edge = clamp01(disP * 1.15);
          grad.addColorStop(0, "rgba(0,0,0,1)");
          grad.addColorStop(Math.max(0, edge - 0.14), "rgba(0,0,0,1)");
          grad.addColorStop(Math.min(1, edge + 0.04), "rgba(0,0,0,0)");
          grad.addColorStop(1, "rgba(0,0,0,0)");
          ctx2.fillStyle = grad;
          ctx2.fillRect(0, 0, W, H);
        }
        ctx2.restore();
      }
      if (layers.L3 && subjectCanvas) {
        const samples = ensureDustSamples(subjectCanvas, bgImg, state);
        const pC = makeCanvas(); const pctx = pC.getContext("2d");
        for (let i = 0; i < samples.length; i++) {
          const pt = samples[i];
          const local = disP * 1.18 - pt.threshold;
          if (local > 0 && local < 0.85) {
            const alpha = Math.max(0, 1 - local / 0.85) * 0.92;
            pctx.fillStyle = `rgba(${pt.r},${pt.g},${pt.b},${alpha.toFixed(2)})`;
            pctx.fillRect(pt.x + pt.vx * local, pt.y + pt.vy * local - Math.sin(local * 5) * 18, pt.size, pt.size);
          }
        }
        domL3.appendChild(pC);
      }
    }

    // 30_voice_note
    else if (eid === "30_voice_note") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      if (layers.L3) {
        const { bgUrl } = getMediaSources(bgImg, subjectCanvas, state);
        const enter = backOut(subP(p, 0, 0.22)), exit = easeInQuart(subP(p, 0.84, 1.0));
        const tx = lerp(0, 620, exit), ty = lerp(-240, 0, enter), waveP = subP(p, 0.14, 0.84);
        const secStr = `0:${String(Math.floor(waveP * (props.durationSec || 2))).padStart(2, "0")}`;
        const bars = Array.from({ length: 34 }, (_, i) => {
          const amp = 14 + Math.abs(Math.sin(i * 0.72) * 34 + Math.cos(i * 1.3) * 16);
          return `<div style="width:6px;height:${Math.round(amp)}px;border-radius:4px;background:${i / 34 <= waveP ? tokens.textPrimary : "rgba(244,241,234,0.38)"};"></div>`;
        }).join("");
        domL3.innerHTML = `<div style="position:absolute;left:54px;right:54px;top:270px;transform:translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px);display:flex;flex-direction:column;align-items:flex-end;gap:16px;font-family:${fonts.body};">
          <div style="display:flex;align-items:center;gap:18px;width:100%;justify-content:flex-end;">
            <div style="background:${tokens.primaryDeep};border:1px solid rgba(244,241,234,0.2);border-radius:999px;padding:18px 24px;display:flex;align-items:center;gap:18px;box-shadow:0 18px 36px rgba(0,0,0,0.45);flex:1;max-width:840px;">
              <div style="width:64px;height:64px;border-radius:50%;background:${tokens.textPrimary};color:${tokens.primaryDeep};display:flex;align-items:center;justify-content:center;font-size:28px;flex-shrink:0;">▶</div>
              <div style="position:relative;flex:1;height:64px;display:flex;align-items:center;justify-content:space-between;gap:4px;">${bars}<div style="position:absolute;left:${waveP * 100}%;top:-4px;bottom:-4px;width:3px;background:${tokens.gold};"></div></div>
              <div style="font:600 24px ${fonts.mono};color:${tokens.textPrimary};min-width:64px;text-align:right;">${secStr}</div>
              <div style="width:58px;height:58px;border-radius:50%;background:${tokens.gold};color:${tokens.textInk};display:flex;align-items:center;justify-content:center;font:900 28px ${fonts.body};flex-shrink:0;">↑</div>
            </div>
            <img src="${bgUrl}" alt="" style="width:76px;height:76px;border-radius:50%;object-fit:cover;object-position:50% 25%;border:3px solid ${tokens.primaryDeep};box-shadow:0 8px 20px rgba(0,0,0,0.5);">
          </div>
          ${p > 0.72 ? `<div style="background:${tokens.primaryDeep};color:${tokens.textPrimary};padding:8px 20px;border-radius:999px;font:600 22px ${fonts.body};margin-right:92px;">${esc(props.delivered)}</div>` : ""}
          <div style="background:${tokens.captionPill};border:1px solid rgba(244,241,234,0.18);color:${tokens.textPrimary};padding:14px 28px;border-radius:999px;font:600 30px ${fonts.body};margin-right:92px;">${esc(props.transcript)}</div>
        </div>`;
      }
    }

    // 31_layer_explode
    else if (eid === "31_layer_explode") {
      const { bgUrl, subjUrl } = getMediaSources(bgImg, subjectCanvas, state);
      const exp = easeOutQuart(subP(p, 0.06, 0.72));
      if (layers.L0) {
        ctx0.fillStyle = tokens.bgVoid;
        ctx0.fillRect(0, 0, W, H);
      }
      const pStyle = (depthIdx, extra = "") => {
        const z = (depthIdx - 2) * (exp * 88), tx = (depthIdx - 2) * (exp * -54);
        return `position:absolute;left:185px;top:290px;width:710px;height:1320px;border:2px solid rgba(244,241,234,${lerp(0.15, 0.72, exp).toFixed(2)});transform-origin:50% 50%;transform:perspective(1500px) translate3d(${tx.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${(exp * -26).toFixed(1)}deg) rotateX(${(exp * 5).toFixed(1)}deg);${extra}`;
      };
      const names = props.planeNames || ["PHÒNG", "CHỮ", "CHỦ THỂ", "PHỤ ĐỀ", "ÂM THANH"];
      if (layers.L1) {
        domL1.innerHTML = `
          <div style="${pStyle(0, "overflow:hidden;")}">
            <div style="position:absolute;top:-34px;left:8px;color:${tokens.textPrimary};font:600 20px ${fonts.mono};">${esc(names[0])}</div>
            <img src="${bgUrl}" alt="" style="width:100%;height:100%;object-fit:cover;opacity:0.86;filter:blur(6px);">
          </div>
          <div style="${pStyle(1)}">
            <div style="position:absolute;top:-34px;left:8px;color:${tokens.textPrimary};font:600 20px ${fonts.mono};">${esc(names[1])}</div>
            <div style="position:absolute;right:34px;top:120px;text-align:right;color:${tokens.textPrimary};font:700 108px/0.92 ${fonts.serif};">${esc(props.bgWord1)}<br>${esc(props.bgWord2)}<br>${esc(props.bgWord3)}</div>
          </div>`;
      }
      // Isometric L2 plane rendered cleanly in domL3 behind caption plane, or directly in ctx2? Draw plane into domL1/domL3? Put subject plane in domL1? Wait: if L2 is toggled off, hide subject plane!
      if (layers.L2) {
        // Use ctx2? No, CSS 3D plane needs DOM transform! Render subject plane inside domL1 top only if L2 is visible? Better: render inside domL3 below caption plane!
      }
      if (layers.L3) {
        const subjPlane = layers.L2
          ? `<div style="${pStyle(2)}"><div style="position:absolute;top:-34px;left:8px;color:${tokens.textPrimary};font:600 20px ${fonts.mono};">${esc(names[2])}</div><img src="${subjUrl}" alt="" style="width:100%;height:100%;object-fit:cover;"></div>`
          : "";
        domL3.innerHTML = `${subjPlane}<div style="${pStyle(3)}">
          <div style="position:absolute;top:-34px;left:8px;color:${tokens.textPrimary};font:600 20px ${fonts.mono};">${esc(names[3])}</div>
          <div style="position:absolute;left:50%;bottom:320px;transform:translateX(-50%);background:${tokens.captionPill};color:${tokens.textPrimary};padding:12px 28px;border-radius:10px;font:600 32px ${fonts.serif};white-space:nowrap;">${esc(props.captionText)}</div>
        </div>`;
      }
      if (layers.L4) {
        const bars = Array.from({ length: 48 }, (_, i) => {
          const h = 16 + Math.abs(Math.sin(i * 0.55 + p * 6) * 90 + Math.cos(i * 1.4) * 35);
          return `<div style="width:5px;height:${Math.round(h)}px;border-radius:3px;background:${i / 48 > 0.42 ? tokens.coral : tokens.textPrimary};"></div>`;
        }).join("");
        domL4.innerHTML = `<div style="${pStyle(4)}"><div style="position:absolute;top:-34px;left:8px;color:${tokens.textPrimary};font:600 20px ${fonts.mono};">${esc(names[4])}</div><div style="position:absolute;left:28px;right:28px;bottom:140px;height:140px;display:flex;align-items:center;justify-content:space-between;">${bars}</div></div>`;
      }
    }

    // 32_sketch_words
    else if (eid === "32_sketch_words") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      if (layers.L1) {
        const qP = quantize(p, 1600, 10), wipe = easeOutCubic(subP(p, 0, 0.18));
        const drawP = subP(qP, 0.15, 0.88), hatchP = subP(qP, 0.38, 0.96);
        const c = makeCanvas(); const cctx = c.getContext("2d");
        cctx.save(); cctx.beginPath(); cctx.rect(0, 0, W * wipe, H); cctx.clip();
        cctx.fillStyle = tokens.paper; cctx.fillRect(0, 0, W, H);
        const baseY = 530;
        cctx.strokeStyle = "rgba(20,23,21,0.16)"; cctx.lineWidth = 1.5;
        [baseY - 210, baseY - 125, baseY + 5].forEach((ly) => { cctx.beginPath(); cctx.moveTo(40, ly); cctx.lineTo(W - 40, ly); cctx.stroke(); });
        const kicker = (props.kicker || "").slice(0, Math.round((props.kicker || "").length * subP(p, 0.06, 0.45)));
        cctx.fillStyle = tokens.textInk; cctx.font = `700 62px ${fonts.hand}`; cctx.textAlign = "center";
        cctx.fillText(kicker, W * 0.56, baseY - 245);

        const word = props.word || "ý tưởng";
        const fs = word.length > 6 ? 215 : 265;
        cctx.font = `700 ${fs}px ${fonts.serif}`; cctx.textAlign = "center";
        cctx.save(); cctx.beginPath(); cctx.rect(0, 0, W * drawP, H); cctx.clip();
        const tC = document.createElement("canvas"); tC.width = W; tC.height = 420;
        const tctx = tC.getContext("2d"); tctx.font = cctx.font; tctx.textAlign = "center";
        tctx.fillStyle = "#000"; tctx.fillText(word, W / 2, 290);
        tctx.globalCompositeOperation = "source-in"; tctx.strokeStyle = tokens.burgundy; tctx.lineWidth = 4.4;
        const maxL = Math.floor(170 * hatchP);
        for (let i = 0; i < maxL; i++) { const sx = i * 8 - 240; tctx.beginPath(); tctx.moveTo(sx, 410); tctx.lineTo(sx + 340, 10); tctx.stroke(); }
        cctx.drawImage(tC, 0, baseY - 290);
        cctx.strokeStyle = tokens.textInk; cctx.lineWidth = 2.6; cctx.strokeText(word, W / 2, baseY);
        cctx.restore(); cctx.restore();
        domL1.appendChild(c);
      }
    }

    // 33_orbit_ring (v2 — True 3D Cylinder Projection)
    else if (eid === "33_orbit_ring") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      const cBack = makeCanvas(), bctx = cBack.getContext("2d");
      const cFront = makeCanvas(), fctx = cFront.getContext("2d");
      const cx = W * 0.5, cy = H * (props.centerY || 0.51), radius = props.radius || 455;
      const pitch = ((props.pitchDeg !== undefined ? props.pitchDeg : 28) * Math.PI) / 180;
      const roll = ((props.rollDeg !== undefined ? props.rollDeg : -4.5) * Math.PI) / 180;
      const cosP = Math.cos(pitch), sinP = Math.sin(pitch), cosR = Math.cos(roll), sinR = Math.sin(roll), F = 1550;

      const parseHex = (h) => {
        const s = String(h || "#F4F1EA").replace("#", "");
        return s.length === 6 ? [parseInt(s.slice(0,2),16), parseInt(s.slice(2,4),16), parseInt(s.slice(4,6),16)] : [244,241,234];
      };
      const rgbP = parseHex(tokens.textPrimary), rgbA = parseHex(tokens.gold);
      const lerpCol = (t) => `${Math.round(lerp(rgbP[0],rgbA[0],t))},${Math.round(lerp(rgbP[1],rgbA[1],t))},${Math.round(lerp(rgbP[2],rgbA[2],t))}`;
      const project3D = (X, Y, Z) => {
        const y1 = Y * cosP + Z * sinP, z1 = -Y * sinP + Z * cosP;
        const x2 = X * cosR - y1 * sinR, y2 = X * sinR + y1 * cosR, k = F / (F - z1);
        return { x: cx + x2 * k, y: cy + y2 * k, z: z1, k };
      };

      const chars = Array.from(props.ringText || "");
      let fontSize = props.fontSize || 66;
      const tracking = props.tracking !== undefined ? props.tracking : 12;
      fctx.font = `700 ${fontSize}px ${fonts.serif}`;
      let widths = chars.map((ch) => Math.max(14, fctx.measureText(ch).width + tracking));
      let totalW = widths.reduce((a, b) => a + b, 0);
      const maxCirc = Math.PI * 2 * radius * 0.94;
      if (totalW > maxCirc && totalW > 0) {
        const fit = maxCirc / totalW;
        fontSize = Math.max(36, Math.round(fontSize * fit));
        fctx.font = `700 ${fontSize}px ${fonts.serif}`;
        widths = chars.map((ch) => Math.max(10, fctx.measureText(ch).width + tracking * fit));
        totalW = widths.reduce((a, b) => a + b, 0);
      }
      const thetaBase = [];
      let acc = 0;
      for (let i = 0; i < chars.length; i++) { thetaBase.push(((acc + widths[i] * 0.5) / Math.max(1, totalW)) * Math.PI * 2); acc += widths[i]; }

      const enter = easeOutCubic(subP(p, 0, 0.22)), exit = easeInQuart(subP(p, 0.9, 1.0));
      const spinBoost = (1 - easeOutQuart(subP(p, 0, 0.28))) * 0.65;
      const curR = radius * lerp(1.16, 1.0, enter) * lerp(1.0, 0.94, exit);
      const rotAngle = -p * Math.PI * 2 * (props.rotations || 0.78) - spinBoost * Math.PI * 1.4 - 0.55;
      const blurAmt = clamp01(1 - p / 0.26), gAlpha = enter * (1 - exit);

      const buildPasses = (angOff, passAlpha) => {
        const back = [], front = [];
        for (let i = 0; i < chars.length; i++) {
          const ch = chars[i]; if (ch === " ") continue;
          const th = thetaBase[i] + rotAngle + angOff, sT = Math.sin(th), cT = Math.cos(th);
          const Px = curR * sT, Pz = curR * cT;
          const p0 = project3D(Px, 0, Pz), pu = project3D(Px + cT, 0, Pz - sT), pv = project3D(Px, 1, Pz);
          const item = { ch, cosT: cT, p0, ux: pu.x - p0.x, uy: pu.y - p0.y, vx: pv.x - p0.x, vy: pv.y - p0.y, passAlpha };
          if (p0.z < 0) back.push(item); else front.push(item);
        }
        back.sort((a, b) => a.p0.z - b.p0.z);
        front.sort((a, b) => a.p0.z - b.p0.z);
        return { back, front };
      };
      const drawGlyph = (tctx, it, isFront, isGhost) => {
        tctx.save(); tctx.setTransform(it.ux, it.uy, it.vx, it.vy, it.p0.x, it.p0.y);
        tctx.font = `700 ${fontSize}px ${fonts.serif}`; tctx.textAlign = "center"; tctx.textBaseline = "middle";
        const dn = clamp01((it.p0.z + curR) / (2 * curR));
        if (!isFront) {
          tctx.fillStyle = `rgba(200,206,201,${(gAlpha * it.passAlpha * lerp(0.24, 0.56, dn * 2)).toFixed(3)})`;
        } else {
          const spot = Math.pow(Math.max(0, it.cosT), 2.6);
          if (!isGhost) { tctx.shadowColor = spot > 0.35 ? `rgba(${rgbA.join(",")},0.48)` : "rgba(0,0,0,0.68)"; tctx.shadowBlur = spot > 0.35 ? 20 : 12; }
          tctx.fillStyle = `rgba(${lerpCol(spot)},${(gAlpha * it.passAlpha * lerp(0.76, 1.0, dn)).toFixed(3)})`;
        }
        tctx.fillText(it.ch, 0, 0); tctx.restore();
      };
      if (blurAmt > 0.05) {
        for (const g of [0.12, 0.06]) {
          const gh = buildPasses(g * blurAmt, 0.24 * blurAmt);
          if (layers.L1) gh.back.forEach((it) => drawGlyph(bctx, it, false, true));
          if (layers.L3) gh.front.forEach((it) => drawGlyph(fctx, it, true, true));
        }
      }
      const main = buildPasses(0, 1.0);
      if (layers.L1) {
        bctx.save(); bctx.filter = "blur(1.8px)"; main.back.forEach((it) => drawGlyph(bctx, it, false, false)); bctx.restore();
        domL1.appendChild(cBack);
      }
      if (layers.L3) {
        main.front.forEach((it) => drawGlyph(fctx, it, true, false));
        domL3.appendChild(cFront);
      }
    }

    // 34_incoming_call
    else if (eid === "34_incoming_call") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      if (layers.L3) {
        const enter = backOut(subP(p, 0, 0.2)), declined = p > 0.72, pulse = 1 + 0.045 * Math.sin(p * Math.PI * 10);
        if (!declined) {
          domL3.innerHTML = `<div style="position:absolute;left:56px;right:56px;top:${lerp(-200, 240, enter).toFixed(1)}px;background:rgba(23,51,40,0.92);backdrop-filter:blur(14px);border:1px solid rgba(244,241,234,0.18);border-radius:42px;padding:24px 32px;display:flex;align-items:center;justify-content:space-between;box-shadow:0 22px 50px rgba(0,0,0,0.55);font-family:${fonts.body};">
            <div style="display:flex;align-items:center;gap:22px;">
              <div style="width:94px;height:94px;border-radius:50%;background:${tokens.paper};color:${tokens.primaryDeep};display:flex;align-items:center;justify-content:center;font-size:48px;">👤</div>
              <div><div style="font:700 36px ${fonts.body};color:${tokens.textPrimary};">${esc(props.caller)}</div><div style="font:500 26px ${fonts.body};color:${tokens.textMuted};margin-top:4px;">${esc(props.sub)}</div></div>
            </div>
            <div style="display:flex;align-items:center;gap:18px;">
              <div style="width:86px;height:86px;border-radius:50%;background:${tokens.red};color:#fff;display:flex;align-items:center;justify-content:center;font-size:34px;transform:scale(${(p > 0.64 ? 0.88 : pulse).toFixed(3)});">✕</div>
              <div style="width:86px;height:86px;border-radius:50%;background:${tokens.green};color:#fff;display:flex;align-items:center;justify-content:center;font-size:34px;">📞</div>
            </div>
          </div>`;
        } else {
          const morph = backOut(subP(p, 0.72, 0.88));
          domL3.innerHTML = `<div style="position:absolute;left:50%;top:270px;transform:translateX(-50%) scale(${lerp(0.85, 1, morph).toFixed(3)});background:${tokens.primaryDeep};border:1px solid rgba(244,241,234,0.22);border-radius:999px;padding:16px 34px;display:flex;align-items:center;gap:16px;box-shadow:0 16px 36px rgba(0,0,0,0.5);font-family:${fonts.body};">
            <span style="width:36px;height:36px;border-radius:50%;background:${tokens.red};color:#fff;display:flex;align-items:center;justify-content:center;font-size:18px;">✕</span>
            <span style="font:600 28px ${fonts.body};color:${tokens.textPrimary};">${esc(props.declined)}</span>
          </div>`;
        }
      }
    }

    // 35_clone_row
    else if (eid === "35_clone_row") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      if (layers.L1 && subjectCanvas) {
        const c = makeCanvas(); const cctx = c.getContext("2d");
        if (p < 0.15) {
          cctx.fillStyle = tokens.primary; cctx.fillRect(0, 0, W, H);
        } else {
          const spread = p < 0.65 ? easeOutQuart(subP(p, 0.15, 0.55)) : 1 - easeInQuart(subP(p, 0.72, 0.98));
          const specs = [{ dx: 185, scale: 0.84, bright: 0.72 }, { dx: 335, scale: 0.70, bright: 0.54 }, { dx: 455, scale: 0.58, bright: 0.38 }];
          for (let i = specs.length - 1; i >= 0; i--) {
            const sp = specs[i], off = sp.dx * spread, ty = (1 - sp.scale) * 260;
            [-off, off].forEach((tx) => {
              cctx.save();
              cctx.globalAlpha = Math.min(1, spread * 1.4);
              cctx.filter = `brightness(${sp.bright})`;
              cctx.translate(W * 0.5 + tx, H * 0.65 + ty);
              cctx.scale(sp.scale, sp.scale);
              cctx.translate(-W * 0.5, -H * 0.65);
              cctx.drawImage(subjectCanvas, 0, 0, W, H);
              cctx.restore();
            });
          }
        }
        domL1.appendChild(c);
      }
    }

    // 36_code_body
    else if (eid === "36_code_body") {
      drawPlateDefault(ctx0, bgImg, layers, { bgBrightness: 0.42 });
      drawSubjectDefault(ctx2, subjectCanvas, layers, { subjOpacity: subP(p, 0.72, 1.0) });
      if (layers.L3 && subjectCanvas) {
        const grid = ensureCodeGrid(subjectCanvas, bgImg, state);
        const cellPx = p < 0.34 ? 22 : p < 0.68 ? 14 : 9;
        const c = makeCanvas(); const cctx = c.getContext("2d");
        cctx.fillStyle = "rgba(11,17,14,0.84)"; cctx.fillRect(0, 0, W, H);
        const codeStr = props.snippet || "const fx=render();";
        let charIdx = Math.floor(p * 420);
        cctx.font = `700 ${cellPx}px ${fonts.mono}`; cctx.textBaseline = "top";
        const cols = Math.floor(W / (cellPx * 0.62)), rows = Math.floor(H / cellPx);
        for (let r = 0; r < rows; r++) {
          const gy = Math.min(grid.gh - 1, Math.floor((r / rows) * grid.gh));
          for (let col = 0; col < cols; col++) {
            const gx = Math.min(grid.gw - 1, Math.floor((col / cols) * grid.gw));
            const pi = (gy * grid.gw + gx) * 4;
            const ch = codeStr[charIdx % codeStr.length]; charIdx++;
            if (grid.sData[pi + 3] > 90) {
              cctx.fillStyle = `rgb(${Math.min(255, Math.round(grid.sData[pi]*1.25))},${Math.min(255, Math.round(grid.sData[pi+1]*1.25))},${Math.min(255, Math.round(grid.sData[pi+2]*1.25))})`;
            } else cctx.fillStyle = "rgba(42,74,56,0.34)";
            cctx.fillText(ch, col * cellPx * 0.62, r * cellPx);
          }
        }
        domL3.appendChild(c);
      }
    }

    // 37_comment_drop
    else if (eid === "37_comment_drop") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      if (layers.L3) {
        const { bgUrl } = getMediaSources(bgImg, subjectCanvas, state);
        const posted = p >= 0.45, replyIn = backOut(subP(p, 0.56, 0.85)), heartLit = p >= 0.78;
        if (!posted) {
          const dropY = lerp(-120, 72, easeInQuart(subP(p, 0.04, 0.40)));
          const typed = (props.keyword || "").slice(0, Math.round((props.keyword || "").length * subP(p, 0.14, 0.38)));
          domL3.innerHTML = `<div style="position:absolute;left:48px;right:48px;top:240px;font-family:${fonts.body};">
            <div style="text-align:center;font:900 132px ${fonts.display};color:${tokens.paper};transform:translateY(${dropY.toFixed(1)}px);opacity:${(1 - subP(p, 0.34, 0.45)).toFixed(2)};">${esc(props.keyword)}</div>
            <div style="position:relative;margin-top:-20px;background:#FAF7F2;border-radius:30px;padding:18px 22px;display:flex;align-items:center;gap:18px;box-shadow:0 18px 40px rgba(0,0,0,0.45);">
              <div style="width:68px;height:68px;border-radius:50%;background:${tokens.sage};color:#fff;display:flex;align-items:center;justify-content:center;font-size:34px;">👤</div>
              <div style="flex:1;font:600 32px ${fonts.body};color:${typed ? tokens.textInk : "#999"};">${typed ? esc(typed) : esc(props.placeholder)}</div>
              <div style="background:${typed ? tokens.primary : "#DFDCD6"};color:${typed ? "#fff" : "#888"};padding:14px 32px;border-radius:999px;font:700 28px ${fonts.body};">${esc(props.postBtn)}</div>
            </div>
          </div>`;
        } else {
          domL3.innerHTML = `<div style="position:absolute;left:48px;right:48px;top:245px;font-family:${fonts.body};">
            <div style="background:#FAF7F2;border-radius:26px;padding:22px 28px;display:flex;align-items:center;gap:20px;box-shadow:0 16px 36px rgba(0,0,0,0.42);">
              <div style="width:68px;height:68px;border-radius:50%;background:${tokens.sage};color:#fff;display:flex;align-items:center;justify-content:center;font-size:34px;">👤</div>
              <div style="flex:1;"><div style="font:500 24px ${fonts.body};color:#6A706C;">${esc(props.userLabel)}</div><div style="font:800 34px ${fonts.body};color:${tokens.textInk};margin-top:2px;">${esc(props.keyword)}</div></div>
              <div style="font-size:38px;color:${heartLit ? tokens.rose : "#8B908C"};transform:scale(${heartLit ? 1.18 : 1});">${heartLit ? "♥" : "♡"}</div>
            </div>
            <div style="position:relative;margin-top:18px;padding-left:92px;opacity:${replyIn.toFixed(3)};transform:translateY(${lerp(-24, 0, replyIn).toFixed(1)}px);">
              <svg width="64" height="72" style="position:absolute;left:32px;top:-22px;overflow:visible;"><path d="M 10 0 L 10 46 Q 10 62 28 62 L 54 62" fill="none" stroke="rgba(244,241,234,0.55)" stroke-width="3"/></svg>
              <div style="background:#FAF7F2;border-radius:26px;padding:20px 26px;display:flex;align-items:center;gap:18px;box-shadow:0 16px 36px rgba(0,0,0,0.42);">
                <img src="${bgUrl}" alt="" style="width:64px;height:64px;border-radius:50%;object-fit:cover;object-position:50% 25%;">
                <div><div style="font:600 22px ${fonts.body};color:#6A706C;">${esc(props.replyHandle)}</div><div style="font:700 29px ${fonts.body};color:${tokens.textInk};margin-top:3px;">${esc(props.replyText)}</div></div>
              </div>
            </div>
          </div>`;
        }
      }
    }

    // 38_follow_pill
    else if (eid === "38_follow_pill") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      if (layers.L3) {
        const { bgUrl } = getMediaSources(bgImg, subjectCanvas, state);
        const enter = backOut(subP(p, 0, 0.25)), followed = p >= 0.48, bounce = followed ? springOut(subP(p, 0.48, 0.72)) : 1;
        domL3.innerHTML = `<div style="position:absolute;left:50%;top:1140px;transform:translate(-50%, ${lerp(80, 0, enter).toFixed(1)}px) scale(${lerp(0.86, 1, enter).toFixed(3)});width:860px;background:#FAF7F2;border-radius:999px;padding:18px 24px;display:flex;align-items:center;justify-content:space-between;box-shadow:0 22px 54px rgba(0,0,0,0.55);font-family:${fonts.body};">
          <div style="display:flex;align-items:center;gap:20px;">
            <img src="${bgUrl}" alt="" style="width:94px;height:94px;border-radius:50%;object-fit:cover;object-position:50% 25%;border:3px solid ${tokens.primary};">
            <div><div style="font:800 34px ${fonts.body};color:${tokens.textInk};">${esc(props.handle)}</div>${followed ? `<div style="font:500 24px ${fonts.body};color:#5E6662;margin-top:2px;">${esc(props.sub)}</div>` : ""}</div>
          </div>
          <div style="transform:scale(${lerp(0.92, 1.0, bounce).toFixed(3)});padding:18px 38px;border-radius:999px;font:700 30px ${fonts.body};${followed ? `background:${tokens.paper};color:${tokens.textInk};border:2px solid ${tokens.textInk};` : `background:${tokens.primaryDeep};color:${tokens.textPrimary};border:2px solid ${tokens.primaryDeep};`}">${esc(followed ? props.btnOn : props.btnOff)}</div>
        </div>`;
      }
    }

    // 39_head_stack
    else if (eid === "39_head_stack") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      if (layers.L1) {
        const exit = easeInQuart(subP(p, 0.72, 1.0)), stackBaseY = 720;
        domL1.innerHTML = (props.cards || []).map((label, idx) => {
          const dropStart = idx * 0.11, dropT = springOut(subP(p, dropStart, dropStart + 0.28));
          const y = lerp(-180, stackBaseY - idx * 96, dropT) + exit * 420;
          const x = 440 + Math.sin(idx * 2.1) * 42 - exit * (520 + idx * 90);
          const rot = (idx % 2 === 0 ? -4 : 3.5) - exit * 18;
          const blurPx = (dropT < 0.85 || exit > 0.1) ? 1.5 : 0;
          return `<div style="position:absolute;left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;transform:translate(-50%,-50%) rotate(${rot}deg);background:${tokens.paper};color:${tokens.textInk};padding:18px 42px;border-radius:18px;font:700 44px ${fonts.body};box-shadow:0 14px 28px rgba(0,0,0,0.48);white-space:nowrap;filter:blur(${blurPx}px);opacity:${p < dropStart ? 0 : (1 - exit).toFixed(2)};">${esc(label)}</div>`;
        }).join("");
      }
    }

    // 40_rack_focus
    else if (eid === "40_rack_focus") {
      const rack = easeInOutQuint(subP(p, 0.1, 0.78));
      drawPlateDefault(ctx0, bgImg, layers, { bgBlur: lerp(0, props.maxBgBlur || 18, rack), bgScale: lerp(1.0, 1.035, rack) });
      drawSubjectDefault(ctx2, subjectCanvas, layers, { subjBlur: lerp(props.maxSubjBlur || 11, 0, rack), subjScale: lerp(1.0, 1.015, rack) });
    }

    // 41_banknote
    else if (eid === "41_banknote") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      if (layers.L4 && bgImg) {
        const eng = ensureEngraved(bgImg);
        const roll = easeOutQuart(subP(p, 0.08, 0.72));
        const valFmt = Math.max(17, Math.round(lerp(17, props.targetNumber || 174953, roll))).toLocaleString("en-US") + (roll > 0.9 ? "." : "");
        const c = makeCanvas(); const cctx = c.getContext("2d");
        const ink = tokens.primaryDeep;
        cctx.fillStyle = tokens.sage; cctx.fillRect(0, 0, W, H);
        cctx.fillStyle = tokens.sageInner; cctx.fillRect(36, 48, W - 72, H - 96);
        cctx.strokeStyle = ink; cctx.lineWidth = 2.5; cctx.strokeRect(46, 58, W - 92, H - 116);
        cctx.strokeStyle = "rgba(23,51,40,0.45)"; cctx.lineWidth = 1.2;
        for (let i = 0; i < 6; i++) cctx.strokeRect(54 + i * 5, 66 + i * 5, W - 108 - i * 10, H - 132 - i * 10);

        cctx.fillStyle = ink; cctx.textAlign = "left"; cctx.font = `600 40px ${fonts.serif}`; cctx.fillText(valFmt, 88, 128);
        cctx.textAlign = "right"; cctx.fillText(valFmt, W - 88, 128);
        cctx.textAlign = "center"; cctx.fillStyle = tokens.burgundy; cctx.font = `700 22px ${fonts.mono}`; cctx.fillText(props.serial, W / 2, 122);

        const cx = W / 2, cy = 620, r = 340;
        for (let k = 0; k < 28; k++) { const a = (k / 28) * Math.PI * 2; cctx.strokeStyle = "rgba(23,51,40,0.38)"; cctx.beginPath(); cctx.arc(cx + Math.cos(a) * 42, cy + Math.sin(a) * 42, r - 36, 0, Math.PI * 2); cctx.stroke(); }
        cctx.save(); cctx.beginPath(); cctx.arc(cx, cy, r - 56, 0, Math.PI * 2); cctx.clip();
        if (eng) cctx.drawImage(eng, cx - r + 56, cy - r + 56, (r - 56) * 2, (r - 56) * 2);
        cctx.restore();
        cctx.strokeStyle = ink; cctx.lineWidth = 4; cctx.beginPath(); cctx.arc(cx, cy, r - 56, 0, Math.PI * 2); cctx.stroke();

        cctx.fillStyle = tokens.sageInner; cctx.strokeStyle = ink; cctx.lineWidth = 2.5;
        cctx.beginPath(); cctx.roundRect(94, 1080, W - 188, 250, 14); cctx.fill(); cctx.stroke();
        cctx.fillStyle = ink; cctx.textAlign = "center"; cctx.font = `700 142px ${fonts.serif}`; cctx.fillText(valFmt, W / 2, 1225);
        cctx.font = `600 32px ${fonts.serif}`; cctx.fillText(props.subtitle, W / 2, 1295);

        const sy = 1540; cctx.strokeStyle = "rgba(23,51,40,0.55)"; cctx.lineWidth = 1.5;
        for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2; cctx.beginPath(); cctx.arc(cx + Math.cos(a) * 18, sy + Math.sin(a) * 18, 96, 0, Math.PI * 2); cctx.stroke(); }
        cctx.fillStyle = tokens.sageInner; cctx.beginPath(); cctx.arc(cx, sy, 68, 0, Math.PI * 2); cctx.fill(); cctx.stroke();
        cctx.fillStyle = ink; cctx.font = `italic 700 22px ${fonts.serif}`; cctx.fillText(props.sealLine1, cx, sy - 10); cctx.fillText(props.sealLine2, cx, sy + 18);
        cctx.font = `600 14px ${fonts.mono}`; cctx.fillText(props.sealRole, cx, sy + 44);
        cctx.textAlign = "left"; cctx.font = `600 40px ${fonts.serif}`; cctx.fillText(valFmt, 88, 1815);
        cctx.textAlign = "right"; cctx.fillText(valFmt, W - 88, 1815);
        cctx.textAlign = "center"; cctx.font = `600 16px ${fonts.mono}`; cctx.fillText(props.noteText, W / 2, 1808);
        domL4.appendChild(c);
      }
    }

    // 42_impact_frame
    else if (eid === "42_impact_frame") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      if (layers.L4 && subjectCanvas) {
        const { light, dark } = ensureImpact(subjectCanvas, bgImg, state);
        const qP = quantize(p, 1100, 12), inverted = qP < 0.34;
        const bg = inverted ? "#0B0C0B" : tokens.paper, fg = inverted ? tokens.paper : "#0B0C0B";
        const c = makeCanvas(); const cctx = c.getContext("2d");
        cctx.fillStyle = bg; cctx.fillRect(0, 0, W, H);
        const ox = W * 0.5, oy = H * 0.44, rng = mulberry32(Math.floor(qP * 24) + 77);
        cctx.strokeStyle = fg;
        for (let i = 0; i < 150; i++) {
          const ang = (i / 150) * Math.PI * 2 + (rng() - 0.5) * 0.02, rIn = 180 + rng() * 220;
          cctx.lineWidth = 1 + rng() * 4.2;
          cctx.beginPath(); cctx.moveTo(ox + Math.cos(ang) * rIn, oy + Math.sin(ang) * rIn); cctx.lineTo(ox + Math.cos(ang) * 1600, oy + Math.sin(ang) * 1600); cctx.stroke();
        }
        cctx.drawImage(inverted ? dark : light, 0, 0, W, H);
        if (!inverted) {
          cctx.fillStyle = "#0B0C0B"; cctx.fillRect(0, 1240, W, 680);
          cctx.strokeStyle = tokens.paper;
          for (let i = 0; i < 64; i++) { const sx = (i / 64) * W; cctx.lineWidth = 1.5 + rng() * 2.5; cctx.beginPath(); cctx.moveTo(ox + (sx - ox) * 0.5, 1460); cctx.lineTo(sx + (sx - ox) * 0.9, H); cctx.stroke(); }
          cctx.fillStyle = tokens.paper; cctx.textAlign = "center";
          const iw = props.impactWord || "BÙNG NỔ";
          cctx.font = `900 ${iw.length > 6 ? 165 : 210}px ${fonts.display}`;
          cctx.fillText(iw, W / 2, 1435, W - 80);
        }
        domL4.appendChild(c);
      }
    }

    // 43_dolly_zoom
    else if (eid === "43_dolly_zoom") {
      const z = easeInOutQuint(subP(p, 0.05, 0.85));
      drawPlateDefault(ctx0, bgImg, layers, { bgScale: lerp(1.0, props.maxBgZoom || 1.44, z) });
      drawSubjectDefault(ctx2, subjectCanvas, layers, { subjScale: lerp(1.0, props.subjScale || 0.95, z) });
    }

    // 44_highlight_captions
    else if (eid === "44_highlight_captions") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      if (layers.L4) {
        const rawWords = String(props.text || "").split(/\s+/);
        const activeCount = Math.max(1, Math.round(rawWords.length * clamp01(p * 1.15)));
        const isWhite = props.variant === "white-card";
        const renderedWords = rawWords.map((w, idx) => {
          const isKw = w.startsWith("**") && w.includes("**"), clean = w.replace(/\*\*/g, ""), act = idx < activeCount;
          if (isWhite) return `<span style="color:${act ? tokens.textInk : "#909591"};${isKw ? "font-weight:800;" : ""}">${esc(clean)}</span>`;
          return `<span style="color:${act ? (isKw ? tokens.gold : tokens.textPrimary) : tokens.textMuted};${isKw ? "font-style:italic;font-weight:700;" : ""}">${esc(clean)}</span>`;
        }).join(" ");
        domL4.innerHTML = `<div style="position:absolute;left:80px;right:80px;top:1318px;display:flex;justify-content:center;"><div style="background:${isWhite ? "#FAF7F2" : tokens.captionPill};padding:14px 30px;border-radius:${isWhite ? "18px" : "10px"};box-shadow:0 12px 32px rgba(0,0,0,0.52);font:600 46px/1.25 ${fonts.serif};letter-spacing:-0.01em;text-align:center;max-width:860px;">${renderedWords}</div></div>`;
      }
    }

    // 45_checklist_hud
    else if (eid === "45_checklist_hud") {
      drawPlateDefault(ctx0, bgImg, layers);
      drawSubjectDefault(ctx2, subjectCanvas, layers);
      if (layers.L3) {
        const items = props.items || [], enter = easeOutCubic(subP(p, 0, 0.16));
        const activeIdx = Math.min(items.length - 1, Math.floor(p * items.length));
        const countLbl = `${String(activeIdx + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
        const rowsHtml = items.map((lbl, idx) => {
          const isAct = idx === activeIdx;
          return `<div style="display:flex;align-items:center;gap:12px;padding:7px 14px;border-radius:10px;${isAct ? `background:#FAF7F2;color:${tokens.textInk};font-weight:700;` : `color:${idx < activeIdx ? tokens.textMuted : tokens.textPrimary};font-weight:500;`}font-size:24px;line-height:1.25;"><span style="font:600 17px ${fonts.mono};opacity:${isAct ? 0.65 : 0.45};min-width:26px;">${String(idx + 1).padStart(2, "0")}</span><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(lbl)}</span></div>`;
        }).join("");
        domL3.innerHTML = `<div style="position:absolute;right:${lerp(-360, 40, enter).toFixed(1)}px;top:240px;width:348px;background:rgba(23,51,40,0.90);backdrop-filter:blur(12px);border:1px solid rgba(244,241,234,0.18);border-radius:22px;padding:20px 16px;box-shadow:0 24px 52px rgba(0,0,0,0.55);font-family:${fonts.body};">
          <div style="display:flex;align-items:center;justify-content:space-between;padding:0 10px 14px;border-bottom:1px solid rgba(244,241,234,0.14);margin-bottom:10px;font:600 18px ${fonts.mono};color:${tokens.textMuted};"><span>${esc(props.header)}</span><span>${countLbl}</span></div>
          <div style="display:flex;flex-direction:column;gap:4px;">${rowsHtml}</div>
          <div style="margin-top:14px;background:${tokens.gold};color:${tokens.textInk};border-radius:12px;padding:10px 14px;text-align:center;font:700 24px ${fonts.body};">${esc(props.badge)}</div>
        </div>`;
      }
    }

    // Update cache references after frame finishes
    PIXEL_CACHE.bgRef = bgImg || PIXEL_CACHE.bgRef;
    PIXEL_CACHE.subjRef = state.subjectRgbaCanvasOrImg || bgImg || PIXEL_CACHE.subjRef;
  }

  global.MasterclassFXPack = { CATALOG, ALIASES, render };
})(typeof window !== "undefined" ? window : globalThis);
