import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  FONT_DISPLAY_ANTON,
  FONT_SANS_PRO,
  FONT_SERIF_PLAYFAIR,
} from "./loadLuxuryFonts";

function tween(
  frame: number,
  from: number,
  to: number,
  easing = Easing.out(Easing.cubic),
): number {
  return interpolate(frame, [from, Math.max(from + 1, to)], [0, 1], {
    easing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/**
 * 01/17 — OrbitCards: 3D orbiting media cards passing behind (z=0) and in front
 * (z=2) of a segmented foreground subject (z=1).
 */
export const OrbitCards: React.FC<{
  backdrop: React.ReactNode;
  foreground: React.ReactNode;
  cardImages: string[];
  intensity?: number;
  anchorY?: number;
  durationInFrames?: number;
}> = ({
  backdrop,
  foreground,
  cardImages,
  intensity = 1,
  anchorY = 0.37,
  durationInFrames = 75,
}) => {
  const frame = useCurrentFrame();
  const visible = tween(frame, 1, 8);
  const spread = 0.84 + 0.16 * intensity;
  const drop = Math.max(0, anchorY - 0.37) * 1480;
  const count = Math.max(1, cardImages.length);

  const cards = cardImages.map((src, i) => {
    const phase =
      (i * Math.PI * 2) / count +
      (frame / Math.max(1, durationInFrames)) * Math.PI * 1.12 -
      0.5;
    const depth = Math.sin(phase);
    const scale = 0.79 + (0.26 * (depth + 1)) / 2;
    const left = Math.min(720, Math.max(48, 410 + Math.cos(phase) * 335 * spread));
    const top = 995 + drop + depth * 95;

    const node = (
      <div
        key={`${src}-${i}`}
        style={{
          position: "absolute",
          left,
          top,
          width: 170,
          height: 290,
          borderRadius: 20,
          backgroundColor: "#F1EDE0",
          border: "2px solid #777971",
          boxShadow: "0 20px 46px rgba(7, 9, 6, 0.52)",
          padding: 7,
          overflow: "hidden",
          opacity: visible,
          zIndex: Math.round((depth + 1) * 20),
          transform: `scale(${scale.toFixed(3)}) perspective(920px) rotateY(${(
            Math.cos(phase) * 22
          ).toFixed(2)}deg)`,
        }}
      >
        <div
          style={{
            width: "100%",
            height: 246,
            borderRadius: 10,
            overflow: "hidden",
          }}
        >
          <Img
            src={src}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
        <div
          style={{
            margin: "9px 22px",
            height: 7,
            borderRadius: 6,
            backgroundColor: "#969C8B",
          }}
        />
      </div>
    );
    return { depth, node };
  });

  return (
    <AbsoluteFill>
      {backdrop}
      <AbsoluteFill style={{ zIndex: 0 }}>
        {cards.filter((c) => c.depth < 0).map((c) => c.node)}
      </AbsoluteFill>
      <AbsoluteFill style={{ zIndex: 1, pointerEvents: "none" }}>
        {foreground}
      </AbsoluteFill>
      <AbsoluteFill style={{ zIndex: 2, pointerEvents: "none" }}>
        {cards.filter((c) => c.depth >= 0).map((c) => c.node)}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * 03/17 — UIWorldBackdrop: Light editorial prompt workspace behind a segmented subject.
 */
export const UIWorldBackdrop: React.FC<{
  backdrop: React.ReactNode;
  foreground: React.ReactNode;
  workspaceTitle?: string;
  promptText?: string;
  lowerOffsetPx?: number;
}> = ({
  backdrop,
  foreground,
  workspaceTitle = "Editing workspace",
  promptText = "Dựng video BĐS theo phong cách Mar2B",
  lowerOffsetPx = 140,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = tween(frame, 1, 8);
  const chars = [...promptText];
  const typedLen = Math.floor(
    tween(frame, 8, Math.max(14, durationInFrames - 5), Easing.linear) *
      chars.length,
  );
  const typed = chars.slice(0, typedLen).join("");

  return (
    <AbsoluteFill>
      {backdrop}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1080,
          height: 1100,
          opacity: p,
          background: "linear-gradient(#D9DCCD, #F7F6ED 44%, #E8E7D8)",
          color: "#161C16",
          fontFamily: FONT_SANS_PRO,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 52,
            right: 180,
            top: 270,
            textAlign: "center",
            fontFamily: FONT_SERIF_PLAYFAIR,
            fontSize: 46,
            fontWeight: 800,
          }}
        >
          {workspaceTitle}
        </div>
        <div
          style={{
            position: "absolute",
            left: 52,
            right: 180,
            top: 410,
            height: 175,
            backgroundColor: "#FFFEF7",
            borderRadius: 24,
            padding: 24,
            boxShadow: "0 9px 22px rgba(75, 85, 68, 0.17)",
            boxSizing: "border-box",
          }}
        >
          <div style={{ fontSize: 30, fontWeight: 700, color: "#161C16" }}>
            {typed}
            {frame % 12 < 7 && <span style={{ opacity: 0.6 }}>|</span>}
          </div>
          <div
            style={{
              position: "absolute",
              right: 22,
              bottom: 20,
              width: 48,
              height: 46,
              borderRadius: 12,
              backgroundColor: "#252A23",
              color: "#FFFFFF",
              textAlign: "center",
              lineHeight: "46px",
              fontSize: 28,
            }}
          >
            ↑
          </div>
        </div>
      </div>
      <AbsoluteFill
        style={{
          zIndex: 1,
          transform: lowerOffsetPx ? `translateY(${lowerOffsetPx}px)` : undefined,
          pointerEvents: "none",
        }}
      >
        {foreground}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * 04/17 — FrameBreakCard: Shrinks scene into a floating rounded card over a
 * blurred & darkened copy of itself.
 */
export const FrameBreakCard: React.FC<{
  children: React.ReactNode;
  durationFrames?: number;
}> = ({ children, durationFrames = 32 }) => {
  const frame = useCurrentFrame();
  const p =
    tween(frame, 3, 13) *
    (1 - tween(frame, Math.max(14, durationFrames - 6), durationFrames - 1));
  const scale = 1 - p * 0.44;

  return (
    <AbsoluteFill>
      {children}
      <AbsoluteFill
        style={{
          backdropFilter: `blur(${(p * 22).toFixed(1)}px)`,
          backgroundColor: `rgba(8, 13, 10, ${(p * 0.66).toFixed(3)})`,
        }}
      />
      <AbsoluteFill
        style={{
          overflow: "hidden",
          borderRadius: p * 35,
          transform: `scale(${scale.toFixed(4)})`,
          boxShadow: "0 22px 95px rgba(4, 7, 5, 0.63)",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * 06/17 — PhoneMockupCard: Tilted 3D smartphone card sliding in within Organic
 * Safe Zone (right >= 180px).
 */
export const PhoneMockupCard: React.FC<{
  title?: string;
  description?: string;
  items?: string[];
  ctaText?: string;
  accentColor?: string;
}> = ({
  title = "Tối ưu điểm chạm",
  description = "Kiểm tra bố cục và nhịp chuyển cảnh.",
  items = ["✓ Đã chuẩn khung 9:16", "✓ Đã khóa Safe Zone"],
  ctaText = "Xem trước",
  accentColor = "#F5E67B",
}) => {
  const frame = useCurrentFrame();
  const p = tween(frame, 1, 9);
  const state = tween(frame, 17, 27);

  return (
    <div
      style={{
        position: "absolute",
        left: 608,
        top: 380,
        width: 288,
        height: 620,
        borderRadius: 48,
        backgroundColor: "#171A17",
        color: "#FAFAF0",
        border: "6px solid #414941",
        boxShadow: "0 20px 46px rgba(7, 9, 6, 0.55)",
        overflow: "hidden",
        opacity: p,
        padding: "44px 22px",
        boxSizing: "border-box",
        fontFamily: FONT_SANS_PRO,
        transform: `translateX(${((1 - p) * 140).toFixed(1)}px) perspective(1050px) rotateY(-17deg) rotate(-4deg)`,
      }}
    >
      <div
        style={{
          margin: "0 auto",
          width: 82,
          height: 14,
          backgroundColor: "#080D0B",
          borderRadius: 12,
        }}
      />
      <div style={{ fontSize: 24, fontWeight: 800, marginTop: 32 }}>{title}</div>
      <p style={{ fontSize: 19, color: "#CCD4BB", lineHeight: 1.35 }}>
        {description}
      </p>
      <div
        style={{
          height: 44,
          backgroundColor: "#292D27",
          borderRadius: 16,
          marginTop: 22,
        }}
      />
      <div
        style={{
          marginTop: 24,
          opacity: state,
          color: "#E4E8D4",
          fontSize: 19,
          lineHeight: 1.5,
        }}
      >
        {items.map((it) => (
          <div key={it}>{it}</div>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: 22,
          right: 22,
          bottom: 30,
          borderRadius: 24,
          fontSize: 23,
          fontWeight: 800,
          padding: "12px 0",
          textAlign: "center",
          backgroundColor: state > 0.5 ? accentColor : "#ECECE3",
          color: "#161C16",
        }}
      >
        {ctaText}
      </div>
    </div>
  );
};

/**
 * 08/17 — HeadlineWall: Tilted editorial paper cards popping around the frame
 * while respecting Organic Safe Zone (x: 48..900, y >= 270).
 */
export const HeadlineWall: React.FC<{
  cards: Array<{ x: number; y: number; w: number; angle: number; caption: string }>;
  bgColor?: string;
  textColor?: string;
}> = ({ cards, bgColor = "#F4F1DF", textColor = "#161C16" }) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {cards.map(({ x, y, w, angle, caption }, i) => {
        const p = tween(frame, i * 3, i * 3 + 8);
        const clampedX = Math.max(48, Math.min(900 - w, x));
        const clampedY = Math.max(270, y);
        return (
          <div
            key={caption}
            style={{
              position: "absolute",
              left: clampedX,
              top: clampedY + 28 * (1 - p),
              width: w,
              minHeight: 110,
              opacity: p,
              transform: `rotate(${angle}deg) scale(${(0.88 + p * 0.12).toFixed(3)})`,
              backgroundColor: bgColor,
              color: textColor,
              boxShadow: "0 10px 23px rgba(11, 18, 13, 0.48)",
              padding: "16px 18px",
              boxSizing: "border-box",
              fontFamily: FONT_SERIF_PLAYFAIR,
              fontWeight: 900,
              fontSize: 27,
              lineHeight: 1.22,
              borderRadius: i % 2 ? 16 : 4,
            }}
          >
            {caption}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * 09/17 — ZoomThroughCut: Accelerating zoom + blur + radial vignette into a cut.
 */
export const ZoomThroughCut: React.FC<{
  children: React.ReactNode;
  anchor?: [number, number];
  intensity?: number;
  durationFrames?: number;
}> = ({
  children,
  anchor = [0.51, 0.37],
  intensity = 1,
  durationFrames = 40,
}) => {
  const frame = useCurrentFrame();
  const center = Math.max(12, durationFrames - 4);
  const p = tween(frame, center - 11, center + 2, Easing.in(Easing.cubic));
  const blur = p * 32;
  const factor = 1 + p * 2.5 * intensity;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0C110D", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${factor.toFixed(4)})`,
          transformOrigin: `${anchor[0] * 100}% ${anchor[1] * 100}%`,
          filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 52% 42%, transparent, #070B07)",
          opacity: p * 0.65,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * 11/17 — PullBackReveal: Shrinks the full composition into a sleek editor
 * window with a timeline bar and sliding summary card.
 */
export const PullBackReveal: React.FC<{
  children: React.ReactNode;
  windowTitle?: string;
  cardTitle?: string;
  statusItems?: string[];
}> = ({
  children,
  windowTitle = "● ● ●  Edit preview",
  cardTitle = "Cảnh đã chỉnh",
  statusItems = ["✓ Đã tách chủ thể", "✓ Đã đặt điểm cắt", "Đang xem trước"],
}) => {
  const frame = useCurrentFrame();
  const p = tween(frame, 2, 13, Easing.inOut(Easing.cubic));
  const card = tween(frame, 13, 22);

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at 55% 45%, #FAF9ED, #9B9E8B)",
        fontFamily: FONT_SANS_PRO,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: p * 225,
          top: p * 310,
          width: 1080,
          height: 1920,
          transform: `scale(${(1 - p * 0.452).toFixed(4)})`,
          transformOrigin: "top left",
          borderRadius: p * 19,
          overflow: "hidden",
          boxShadow: "0 21px 58px rgba(49, 58, 50, 0.4)",
        }}
      >
        {children}
      </div>
      <div
        style={{
          position: "absolute",
          left: 225,
          top: 272,
          width: 592,
          height: 42,
          backgroundColor: "#E8E9DE",
          opacity: p,
          borderRadius: "12px 12px 0 0",
          color: "#161C16",
          fontSize: 20,
          padding: "8px 20px",
          boxSizing: "border-box",
        }}
      >
        {windowTitle}
      </div>
      <div
        style={{
          position: "absolute",
          left: 225,
          top: 1185,
          width: 592,
          height: 110,
          backgroundColor: "#EDEEE6",
          opacity: p,
          padding: "19px 25px",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            height: 17,
            backgroundColor: "#B9C1B5",
            marginBottom: 11,
          }}
        />
        <div
          style={{
            height: 25,
            width: card * 287,
            backgroundColor: "#476AAB",
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 52 - (1 - card) * 60,
          top: 620,
          width: 310,
          minHeight: 270,
          backgroundColor: "#FFFEF6",
          opacity: card,
          borderRadius: 12,
          boxShadow: "0 12px 31px rgba(51, 51, 56, 0.52)",
          padding: 20,
          boxSizing: "border-box",
          color: "#161C16",
          fontSize: 24,
        }}
      >
        <strong>{cardTitle}</strong>
        {statusItems.map((line) => (
          <p key={line} style={{ margin: "10px 0 0 0" }}>
            {line}
          </p>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/**
 * 13/17 — PaperCutMatte: Torn kraft-paper collage with comic cutout letters
 * and crisp white sticker outline around the segmented foreground subject.
 */
export const PaperCutMatte: React.FC<{
  foreground: React.ReactNode;
  letters?: string;
}> = ({ foreground, letters = "PAPERCUT" }) => {
  const frame = useCurrentFrame();
  const letterColors = [
    "#24398F",
    "#F6F2DF",
    "#262322",
    "#9D1342",
    "#F3EEE6",
    "#24251F",
    "#F6E543",
    "#282920",
  ];
  const chars = [...letters].slice(0, 8);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#E8E3D5",
        backgroundImage:
          "repeating-linear-gradient(0deg,transparent 0 37px,#8c8b8030 38px 39px),repeating-linear-gradient(90deg,transparent 0 37px,#8c8b8030 38px 39px)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: -45,
          top: 470,
          width: 1180,
          height: 969,
          backgroundColor: "#DACF68",
          clipPath:
            "polygon(0 15%,17% 13%,28% 18%,46% 12%,51% 15%,68% 9%,87% 11%,100% 1%,100% 86%,78% 89%,64% 86%,45% 95%,28% 89%,13% 100%,0 94%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -38,
          top: 1050,
          width: 746,
          height: 918,
          backgroundColor: "#A78762",
          clipPath:
            "polygon(0 2%,19% 8%,34% 15%,48% 11%,64% 20%,74% 16%,96% 30%,89% 46%,100% 63%,86% 74%,93% 100%,0 100%)",
        }}
      />
      {chars.map((letter, i) => {
        const p = tween(frame, i * 2, i * 2 + 6);
        return (
          <span
            key={`${letter}-${i}`}
            style={{
              position: "absolute",
              left: 72 + (i < 5 ? i : i - 3) * 144,
              top: i < 5 ? 280 : 445,
              width: 124,
              height: 150,
              lineHeight: "150px",
              backgroundColor: letterColors[i % letterColors.length],
              color: i % 3 === 1 ? "#191914" : "#FFFEF5",
              fontFamily: FONT_DISPLAY_ANTON,
              fontSize: 112,
              textAlign: "center",
              opacity: p,
              transform: `rotate(${(i % 4 - 2) * 7}deg) scale(${(
                0.65 +
                p * 0.35
              ).toFixed(3)})`,
              boxShadow: "0 9px 11px rgba(33, 32, 22, 0.25)",
            }}
          >
            {letter}
          </span>
        );
      })}
      <AbsoluteFill
        style={{
          transform: "translate(-81px, 220px) scale(0.95)",
          filter:
            "drop-shadow(8px 0 0 #f8f7ef) drop-shadow(-8px 0 0 #f8f7ef) drop-shadow(0 9px 0 #f8f7ef) drop-shadow(0 -8px 0 #f8f7ef) drop-shadow(11px 16px 13px #352b2577)",
          pointerEvents: "none",
        }}
      >
        {foreground}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * 14/17 — DoodleBoilAccent: Hand-drawn frame-boiling outline + twinkling stars
 * and heart accents updating seed every 3 frames.
 */
export const DoodleBoilAccent: React.FC<{
  backdrop: React.ReactNode;
  foreground: React.ReactNode;
  accentColor?: string;
}> = ({ backdrop, foreground, accentColor = "#F6ED8A" }) => {
  const frame = useCurrentFrame();
  const phase = Math.floor(frame / 3) % 4;
  const p = tween(frame, 3, 11);
  const heart = tween(frame, 9, 15);

  return (
    <AbsoluteFill>
      {backdrop}
      <AbsoluteFill
        style={{
          filter:
            "url(#reel17-boil) drop-shadow(3px 0px 0 #f9f6e3) drop-shadow(-3px 0px 0 #f9f6e3) drop-shadow(0 3px 0 #f9f6e3) drop-shadow(0 -3px 0 #f9f6e3)",
          pointerEvents: "none",
        }}
      >
        {foreground}
      </AbsoluteFill>
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", pointerEvents: "none" }}
      >
        <defs>
          <filter id="reel17-boil" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.029"
              numOctaves={2}
              seed={phase + 2}
              result="turb"
            />
            <feDisplacementMap in="SourceGraphic" in2="turb" scale={4} />
          </filter>
        </defs>
        <g
          stroke={accentColor}
          fill="none"
          strokeWidth={9}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={p}
          transform={`translate(${phase * 3}, 0)`}
        >
          <path d="M740 432l13 53 45 15-45 13-14 57-11-55-47-15 47-12z" />
          <path d="M824 438v44m-20-22h42" />
        </g>
        <path
          d="M310 521c-58-21-69-73-37-81 18-5 30 8 37 23 10-27 32-36 51-19 21 24-10 58-51 77z"
          fill={phase > 1 ? "#da879078" : "none"}
          stroke="#F9F7E7"
          strokeWidth={9}
          opacity={heart}
        />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * 15/17 — VertigoDollyZoom: Counter-zooming dolly effect where static backdrop
 * scales up while segmented foreground scales down slightly.
 */
export const VertigoDollyZoom: React.FC<{
  backdrop: React.ReactNode;
  foreground: React.ReactNode;
  intensity?: number;
  anchor?: [number, number];
  durationInFrames?: number;
}> = ({
  backdrop,
  foreground,
  intensity = 1,
  anchor = [0.52, 0.37],
  durationInFrames = 30,
}) => {
  const frame = useCurrentFrame();
  const p = tween(
    frame,
    1,
    Math.max(4, durationInFrames - 4),
    Easing.inOut(Easing.cubic),
  );
  const origin = `${anchor[0] * 100}% ${anchor[1] * 100}%`;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${(1 + p * 0.31 * intensity).toFixed(4)})`,
          transformOrigin: origin,
        }}
      >
        {backdrop}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: `scale(${(1 - p * 0.055 * intensity).toFixed(4)})`,
          transformOrigin: origin,
          pointerEvents: "none",
        }}
      >
        {foreground}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * 17/17 — GlassTypeOverlay: Translucent refracted glass typography behind the
 * foreground subject with blurred backdrop clip-path and sweeping light sheen.
 */
export const GlassTypeOverlay: React.FC<{
  backdrop: React.ReactNode;
  foreground: React.ReactNode;
  text?: string;
  y?: number;
  fontSize?: number;
}> = ({
  backdrop,
  foreground,
  text = "GLASS",
  y = 540,
  fontSize = 195,
}) => {
  const frame = useCurrentFrame();
  const p = tween(frame, 3, 20);
  const clipId = "reel17-glass-aperture";
  const gradId = "reel17-glass-color";

  return (
    <AbsoluteFill>
      {backdrop}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", opacity: p, overflow: "visible" }}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#F7F9DC" stopOpacity="0.31" />
            <stop offset="0.4" stopColor="#DCE9E3" stopOpacity="0.04" />
            <stop offset="0.66" stopColor="#12231C" stopOpacity="0.16" />
            <stop offset="1" stopColor="#F8F6DD" stopOpacity="0.39" />
          </linearGradient>
          <clipPath id={clipId}>
            <text
              x="540"
              y={y}
              textAnchor="middle"
              fontSize={fontSize}
              fontWeight="900"
              fontFamily={FONT_DISPLAY_ANTON}
            >
              {text}
            </text>
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <foreignObject
            x="0"
            y="0"
            width="1080"
            height="1920"
            style={{
              filter: "blur(2px)",
              transform: "translate(7px, -5px) scale(1.014)",
              transformOrigin: "center top",
            }}
          >
            {backdrop}
          </foreignObject>
        </g>
        <text
          x="540"
          y={y + 3}
          textAnchor="middle"
          fontSize={fontSize}
          fontWeight="900"
          fontFamily={FONT_DISPLAY_ANTON}
          fill="none"
          stroke="#14271E"
          strokeOpacity="0.48"
          strokeWidth="8"
        >
          {text}
        </text>
        <text
          x="540"
          y={y}
          textAnchor="middle"
          fontSize={fontSize}
          fontWeight="900"
          fontFamily={FONT_DISPLAY_ANTON}
          fill={`url(#${gradId})`}
          stroke="#F6F7E0"
          strokeOpacity="0.53"
          strokeWidth="3"
        >
          {text}
        </text>
        <rect
          x={95 + p * 846}
          y={y - fontSize * 0.8}
          width="28"
          height={fontSize * 0.92}
          fill="#FFFCE4"
          opacity="0.53"
          clipPath={`url(#${clipId})`}
          transform="skewX(-9)"
        />
      </svg>
      <AbsoluteFill style={{ zIndex: 1, pointerEvents: "none" }}>
        {foreground}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
