import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  FONT_CONDENSED_OSWALD,
  FONT_DISPLAY_ANTON,
  FONT_SANS_PRO,
  FONT_SERIF_CORMORANT,
  FONT_SERIF_PLAYFAIR,
} from "./loadLuxuryFonts";

export const SANS_VN = FONT_SANS_PRO;
export const SERIF_VN = FONT_SERIF_PLAYFAIR;
export const SERIF_POETIC = FONT_SERIF_CORMORANT;
export const DISPLAY_VN = FONT_DISPLAY_ANTON;
export const CONDENSED_VN = FONT_CONDENSED_OSWALD;

/**
 * M1: Frame-driven blur + upward settle reveal (zero CSS transitions).
 */
export const BlurReveal: React.FC<{
  delay?: number;
  duration?: number;
  distance?: number;
  maxBlur?: number;
  fadeOutAt?: number;
  fadeOutDuration?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  delay = 0,
  duration = 10,
  distance = 14,
  maxBlur = 8,
  fadeOutAt,
  fadeOutDuration = 7,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - delay);
  const progress = interpolate(local, [0, duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  let exitOpacity = 1;
  let exitBlur = 0;
  if (fadeOutAt !== undefined) {
    const outProgress = interpolate(
      frame,
      [fadeOutAt, fadeOutAt + fadeOutDuration],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    exitOpacity = 1 - outProgress;
    exitBlur = outProgress * 5;
  }

  const blurPx = (1 - progress) * maxBlur + exitBlur;
  const translateY = (1 - progress) * distance;
  const opacity = progress * exitOpacity;

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${translateY.toFixed(2)}px)`,
        filter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : "none",
        willChange: "transform, opacity, filter",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * M1 + M2: Luxury editorial typography hierarchy pairing Playfair Display /
 * Cormorant Garamond with Be Vietnam Pro and selective keyword glow.
 */
export const TwoTierHeadline: React.FC<{
  leadText?: string;
  keywordText: string;
  subLabel?: string;
  outlineGhost?: string;
  accentColor?: string;
  accentGlowRgba?: string;
  leadColor?: string;
  serifKeyword?: boolean;
  poeticSubLabel?: boolean;
  align?: "center" | "left";
  leadSize?: number;
  keywordSize?: number;
  delay?: number;
}> = ({
  leadText,
  keywordText,
  subLabel,
  outlineGhost,
  accentColor = "#F59E0B",
  accentGlowRgba = "rgba(245, 158, 11, 0.42)",
  leadColor = "#F8FAFC",
  serifKeyword = false,
  poeticSubLabel = true,
  align = "center",
  leadSize = 34,
  keywordSize = 70,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - delay);

  const keywordScale = spring({
    frame: Math.max(0, local - 3),
    fps,
    config: { damping: 16, stiffness: 190 },
  });

  return (
    <div
      style={{
        position: "relative",
        textAlign: align,
        fontFamily: SANS_VN,
        display: "flex",
        flexDirection: "column",
        alignItems: align === "center" ? "center" : "flex-start",
      }}
    >
      {outlineGhost && (
        <BlurReveal
          delay={delay + 4}
          duration={12}
          distance={6}
          maxBlur={4}
          style={{
            position: "absolute",
            top: -32,
            left: align === "center" ? "50%" : 0,
            transform:
              align === "center" ? "translateX(-50%)" : undefined,
            whiteSpace: "nowrap",
            fontFamily: CONDENSED_VN,
            fontSize: Math.round(keywordSize * 1.55),
            fontWeight: 700,
            letterSpacing: 8,
            color: "transparent",
            WebkitTextStroke: "1.5px rgba(255, 255, 255, 0.17)",
            pointerEvents: "none",
            userSelect: "none",
          }}
        >
          {outlineGhost}
        </BlurReveal>
      )}

      {leadText && (
        <BlurReveal delay={delay} duration={8} distance={10} maxBlur={6}>
          <div
            style={{
              fontFamily: SANS_VN,
              fontSize: leadSize,
              fontWeight: 500,
              color: leadColor,
              lineHeight: 1.24,
              letterSpacing: 1.2,
              textShadow: "0 2px 12px rgba(0,0,0,0.65)",
            }}
          >
            {leadText}
          </div>
        </BlurReveal>
      )}

      <BlurReveal delay={delay + 3} duration={10} distance={14} maxBlur={8}>
        <div
          style={{
            marginTop: leadText ? 4 : 0,
            fontFamily: serifKeyword ? SERIF_VN : SERIF_VN,
            fontStyle: serifKeyword ? "italic" : "normal",
            fontSize: keywordSize,
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: serifKeyword ? 0.4 : 1.0,
            color: accentColor,
            transform: `scale(${interpolate(keywordScale, [0, 1], [0.95, 1])})`,
            textShadow: `0 0 14px ${accentGlowRgba}, 0 0 32px ${accentGlowRgba}, 0 5px 22px rgba(0,0,0,0.85)`,
          }}
        >
          {keywordText}
        </div>
      </BlurReveal>

      {subLabel && (
        <BlurReveal delay={delay + 7} duration={9} distance={8} maxBlur={5}>
          <div
            style={{
              marginTop: 10,
              fontFamily: poeticSubLabel ? SERIF_POETIC : SANS_VN,
              fontStyle: poeticSubLabel ? "italic" : "normal",
              fontSize: poeticSubLabel ? 28 : 21,
              fontWeight: poeticSubLabel ? 600 : 500,
              color: "rgba(248, 250, 252, 0.88)",
              letterSpacing: poeticSubLabel ? 0.5 : 0.4,
              textShadow: "0 2px 10px rgba(0,0,0,0.8)",
            }}
          >
            {subLabel}
          </div>
        </BlurReveal>
      )}
    </div>
  );
};

/**
 * M3: Astrolabe / Luxury Editorial Halo Ring + Giant Backdrop Display Word
 * placed cleanly BEHIND the segmented foreground speaker.
 */
export const BehindSubjectRing: React.FC<{
  backdropWord?: string;
  wordLetterSpacing?: number;
  curvedRingText?: string;
  accentColor?: string;
  secondaryColor?: string;
  centerX?: number;
  centerY?: number;
  radius?: number;
  showSatellites?: boolean;
  delay?: number;
  durationInFrames?: number;
  parallaxScale?: number;
}> = ({
  backdropWord,
  wordLetterSpacing = 14,
  curvedRingText = "HẠ TẦNG · TÁI CẤU TRÚC · HÀ NỘI 2028 · ",
  accentColor = "#F59E0B",
  secondaryColor = "#51D6BA",
  centerX = 480,
  centerY = 820,
  radius = 350,
  showSatellites = false,
  delay = 0,
  durationInFrames = 120,
  parallaxScale = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - delay);

  const enter = spring({
    frame: local,
    fps,
    config: { damping: 18, stiffness: 120 },
  });
  const exit = interpolate(
    local,
    [Math.max(10, durationInFrames - 12), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const overallOpacity = enter * exit;

  const rotOuter = local * 0.35;
  const rotInner = -local * 0.55;
  const rotText = -local * 0.22;
  const arcDraw = interpolate(local, [0, 22], [1800, 420], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const pathId = `ring-txt-${centerX}-${centerY}`;
  const rText = radius + 24;

  return (
    <AbsoluteFill
      style={{
        opacity: overallOpacity,
        transform: `scale(${parallaxScale.toFixed(4)})`,
        pointerEvents: "none",
      }}
    >
      {/* Warm / Teal Depth Glow Behind Shoulders & Head */}
      <div
        style={{
          position: "absolute",
          left: centerX - radius * 1.25,
          top: centerY - radius * 1.25,
          width: radius * 2.5,
          height: radius * 2.5,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${secondaryColor}33 0%, ${accentColor}1A 42%, transparent 72%)`,
          filter: "blur(8px)",
        }}
      />

      {/* Giant Luxury Backdrop Typography occluded naturally by the speaker */}
      {backdropWord && (
        <div
          style={{
            position: "absolute",
            top: centerY - 190,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: DISPLAY_VN,
            fontSize: 225,
            letterSpacing: wordLetterSpacing,
            lineHeight: 0.95,
            color: "rgba(255, 250, 240, 0.86)",
            textShadow: `0 0 40px ${secondaryColor}44`,
            transform: `scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
          }}
        >
          {backdropWord}
        </div>
      )}

      {/* Concentric Rotating Rings + Curved Orbital Typography */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <path
            id={pathId}
            d={`M ${centerX - rText}, ${centerY} a ${rText},${rText} 0 1,1 ${rText * 2},0 a ${rText},${rText} 0 1,1 -${rText * 2},0`}
          />
        </defs>

        {/* Outer Dotted Orbital Ring */}
        <g transform={`rotate(${rotOuter} ${centerX} ${centerY})`}>
          <circle
            cx={centerX}
            cy={centerY}
            r={radius}
            fill="none"
            stroke={secondaryColor}
            strokeWidth="2.5"
            strokeOpacity="0.62"
            strokeDasharray="6 14"
          />
          <circle
            cx={centerX}
            cy={centerY}
            r={radius + 54}
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1.2"
            strokeDasharray="2 18"
          />
        </g>

        {/* Inner Architectural Glow Arc */}
        <g transform={`rotate(${rotInner} ${centerX} ${centerY})`}>
          <circle
            cx={centerX}
            cy={centerY}
            r={radius - 32}
            fill="none"
            stroke={accentColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeOpacity="0.82"
            strokeDasharray="1800"
            strokeDashoffset={arcDraw}
            style={{ filter: `drop-shadow(0 0 12px ${accentColor})` }}
          />
          <circle
            cx={centerX}
            cy={centerY}
            r={radius - 52}
            fill="none"
            stroke="rgba(255,255,255,0.25)"
            strokeWidth="1"
          />
        </g>

        {/* Curved Ring Text */}
        {curvedRingText && (
          <g transform={`rotate(${rotText} ${centerX} ${centerY})`}>
            <text
              fill="rgba(255, 250, 240, 0.72)"
              fontFamily={CONDENSED_VN}
              fontSize="21"
              fontWeight="600"
              letterSpacing="5.5"
            >
              <textPath href={`#${pathId}`} startOffset="0%">
                {curvedRingText}
              </textPath>
            </text>
          </g>
        )}

        {/* Optional Orbiting Satellite Nodes */}
        {showSatellites &&
          [0, 120, 240].map((deg, idx) => {
            const rad = ((deg + rotOuter * 1.4) * Math.PI) / 180;
            const rSat = radius + 54;
            const sx = centerX + Math.cos(rad) * rSat;
            const sy = centerY + Math.sin(rad) * rSat;
            return (
              <g key={idx}>
                <circle cx={sx} cy={sy} r="14" fill={accentColor} fillOpacity="0.24" />
                <circle cx={sx} cy={sy} r="5.5" fill={accentColor} />
              </g>
            );
          })}
      </svg>
    </AbsoluteFill>
  );
};

/**
 * M4: Subtle topographic contour wave + fine grid + radial spotlight backdrop.
 */
export const TopoGridBackdrop: React.FC<{
  bgColor?: string;
  lineColor?: string;
  glowPrimary?: string;
  glowSecondary?: string;
  showGrid?: boolean;
}> = ({
  bgColor = "#071114",
  lineColor = "rgba(81, 214, 186, 0.13)",
  glowPrimary = "rgba(81, 214, 186, 0.16)",
  glowSecondary = "rgba(245, 158, 11, 0.11)",
  showGrid = true,
}) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 45) * 14;
  const driftY = Math.cos(frame / 55) * 10;

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor, overflow: "hidden" }}>
      {showGrid && (
        <AbsoluteFill
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.032) 1px, transparent 1px)",
            backgroundSize: "54px 54px",
          }}
        />
      )}

      <div
        style={{
          position: "absolute",
          top: -120 + driftY,
          left: -100 + drift,
          width: 780,
          height: 780,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${glowPrimary} 0%, transparent 68%)`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -140 - driftY,
          right: -120 - drift,
          width: 760,
          height: 760,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${glowSecondary} 0%, transparent 68%)`,
          pointerEvents: "none",
        }}
      />

      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.95,
          transform: `translateY(${(drift * 0.4).toFixed(2)}px)`,
        }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const baseY = 120 + i * 235;
          const amp = 75 + (i % 3) * 25;
          return (
            <path
              key={i}
              d={`M -60 ${baseY} C 260 ${baseY - amp}, 480 ${baseY + amp}, 820 ${baseY - amp * 0.6} S 1140 ${baseY + amp * 0.5}, 1160 ${baseY}`}
              fill="none"
              stroke={lineColor}
              strokeWidth={i % 2 === 0 ? 1.8 : 1.1}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/**
 * M5: Radial Dot Matrix stat badge.
 */
export const RadialDotStat: React.FC<{
  value: string;
  label: string;
  sublabel?: string;
  accentColor?: string;
  size?: number;
  delay?: number;
}> = ({
  value,
  label,
  sublabel,
  accentColor = "#F59E0B",
  size = 180,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - delay);
  const s = spring({ frame: local, fps, config: { damping: 15, stiffness: 170 } });

  const outerCount = 24;
  const innerCount = 16;
  const cx = size / 2;
  const cy = size / 2;
  const sweepAngle = (local * 7) % 360;

  const angleDiff = (a: number, b: number) => {
    return Math.abs(((a - b + 540) % 360) - 180);
  };

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity: s,
        transform: `scale(${interpolate(s, [0, 1], [0.88, 1])})`,
        fontFamily: SANS_VN,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <radialGradient id="rds-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.22" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r={size * 0.46} fill="url(#rds-glow)" />

        {Array.from({ length: outerCount }).map((_, idx) => {
          const deg = (idx / outerCount) * 360;
          const rad = (deg * Math.PI) / 180;
          const r = size * 0.44;
          const dist = angleDiff(deg, sweepAngle);
          const hot = Math.max(0, 1 - dist / 95);
          return (
            <circle
              key={`o-${idx}`}
              cx={cx + Math.cos(rad) * r}
              cy={cy + Math.sin(rad) * r}
              r={2.8 + hot * 1.9}
              fill={accentColor}
              fillOpacity={0.22 + hot * 0.72}
            />
          );
        })}

        {Array.from({ length: innerCount }).map((_, idx) => {
          const deg = (idx / innerCount) * 360 + 11;
          const rad = (deg * Math.PI) / 180;
          const r = size * 0.35;
          const dist = angleDiff(deg, (sweepAngle + 180) % 360);
          const hot = Math.max(0, 1 - dist / 110);
          return (
            <circle
              key={`i-${idx}`}
              cx={cx + Math.cos(rad) * r}
              cy={cy + Math.sin(rad) * r}
              r={2.1 + hot * 1.5}
              fill="#FFFFFF"
              fillOpacity={0.14 + hot * 0.45}
            />
          );
        })}
      </svg>

      <div
        style={{
          position: "relative",
          zIndex: 1,
          textAlign: "center",
          padding: "0 14px",
        }}
      >
        <div
          style={{
            fontFamily: CONDENSED_VN,
            fontSize: 14,
            fontWeight: 600,
            letterSpacing: 1.8,
            color: "rgba(255,255,255,0.78)",
            textTransform: "uppercase",
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontFamily: SERIF_VN,
            fontSize: 38,
            fontWeight: 900,
            color: accentColor,
            lineHeight: 1.04,
            marginTop: 1,
            textShadow: `0 0 18px ${accentColor}66`,
          }}
        >
          {value}
        </div>
        {sublabel && (
          <div
            style={{
              fontFamily: SANS_VN,
              fontSize: 11.5,
              fontWeight: 700,
              color: "#E2E8F0",
              marginTop: 4,
              letterSpacing: 0.3,
            }}
          >
            {sublabel}
          </div>
        )}
      </div>
    </div>
  );
};

export interface ChecklistItem {
  label: string;
  detail?: string;
  checkAtFrame: number;
}

/**
 * M6: Interactive glassmorphic checklist.
 */
export const AnimatedChecklist: React.FC<{
  header: string;
  items: ChecklistItem[];
  accentColor?: string;
  bgColor?: string;
  borderColor?: string;
  width?: number | string;
}> = ({
  header,
  items,
  accentColor = "#51D6BA",
  bgColor = "rgba(10, 22, 26, 0.80)",
  borderColor = "rgba(81, 214, 186, 0.34)",
  width = 760,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardSpring = spring({ frame, fps, config: { damping: 16, stiffness: 165 } });

  return (
    <div
      style={{
        width,
        backgroundColor: bgColor,
        backdropFilter: "blur(14px)",
        border: `1.5px solid ${borderColor}`,
        borderRadius: 22,
        padding: "20px 24px",
        boxShadow: "0 18px 42px rgba(0, 0, 0, 0.48)",
        opacity: cardSpring,
        transform: `translateY(${interpolate(cardSpring, [0, 1], [16, 0])}px)`,
        fontFamily: SANS_VN,
      }}
    >
      <div
        style={{
          fontFamily: CONDENSED_VN,
          fontSize: 20,
          fontWeight: 700,
          letterSpacing: 2.2,
          color: accentColor,
          marginBottom: 12,
          textTransform: "uppercase",
        }}
      >
        {header}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
        {items.map((item, idx) => {
          const rowIn = spring({
            frame: Math.max(0, frame - idx * 5),
            fps,
            config: { damping: 16, stiffness: 180 },
          });
          const checkedProgress = interpolate(
            frame,
            [item.checkAtFrame, item.checkAtFrame + 9],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          );
          const isChecked = checkedProgress > 0.05;
          const isFresh =
            frame >= item.checkAtFrame && frame < item.checkAtFrame + 45;

          return (
            <div
              key={item.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "10px 14px",
                borderRadius: 14,
                backgroundColor: isFresh
                  ? "rgba(81, 214, 186, 0.14)"
                  : "rgba(255, 255, 255, 0.04)",
                border: isFresh
                  ? `1px solid ${accentColor}88`
                  : "1px solid rgba(255, 255, 255, 0.08)",
                opacity: rowIn,
                transform: `translateX(${interpolate(rowIn, [0, 1], [-14, 0])}px)`,
              }}
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  flexShrink: 0,
                  backgroundColor: isChecked
                    ? accentColor
                    : "rgba(255,255,255,0.08)",
                  border: isChecked
                    ? "none"
                    : "2px solid rgba(255,255,255,0.35)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {isChecked && (
                  <svg width="18" height="18" viewBox="0 0 20 20">
                    <path
                      d="M 4.5 10.5 L 8.5 14.5 L 15.5 6.5"
                      fill="none"
                      stroke="#071114"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="24"
                      strokeDashoffset={24 * (1 - checkedProgress)}
                    />
                  </svg>
                )}
              </div>

              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontFamily: SANS_VN,
                    fontSize: 23,
                    fontWeight: 700,
                    color: isChecked ? "#FFFFFF" : "rgba(255,255,255,0.72)",
                  }}
                >
                  {item.label}
                </div>
                {item.detail && (
                  <div
                    style={{
                      fontFamily: SERIF_POETIC,
                      fontStyle: "italic",
                      fontSize: 22,
                      fontWeight: 600,
                      color: isFresh
                        ? accentColor
                        : "rgba(255,255,255,0.68)",
                      marginTop: 1,
                    }}
                  >
                    {item.detail}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * M7: Minimalist line-art animated icon (strokeDashoffset drawn frame-by-frame).
 */
export const AnimatedLineIcon: React.FC<{
  variant: "blueprint" | "transit" | "heritage" | "growth";
  color?: string;
  size?: number;
  delay?: number;
}> = ({ variant, color = "#51D6BA", size = 56, delay = 0 }) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame - delay, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const dash = 180;
  const offset = dash * (1 - draw);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      style={{ filter: `drop-shadow(0 0 10px ${color}66)` }}
    >
      {variant === "blueprint" && (
        <>
          <rect
            x="8"
            y="8"
            width="32"
            height="32"
            rx="6"
            stroke={color}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray={dash}
            strokeDashoffset={offset}
          />
          <path
            d="M 15 31 L 24 16 L 33 31 M 18.5 26 H 29.5"
            stroke={color}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={dash}
            strokeDashoffset={offset}
          />
        </>
      )}

      {variant === "transit" && (
        <>
          <rect
            x="11"
            y="7"
            width="26"
            height="28"
            rx="6"
            stroke={color}
            strokeWidth="2.6"
            strokeDasharray={dash}
            strokeDashoffset={offset}
          />
          <path
            d="M 11 22 H 37 M 18 35 L 13 42 M 30 35 L 35 42"
            stroke={color}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray={dash}
            strokeDashoffset={offset}
          />
          <circle cx="17.5" cy="28.5" r="2.2" fill={color} opacity={draw} />
          <circle cx="30.5" cy="28.5" r="2.2" fill={color} opacity={draw} />
        </>
      )}

      {variant === "heritage" && (
        <>
          <path
            d="M 8 20 L 24 9 L 40 20 Z"
            stroke={color}
            strokeWidth="2.6"
            strokeLinejoin="round"
            strokeDasharray={dash}
            strokeDashoffset={offset}
          />
          <path
            d="M 14 20 V 35 M 24 20 V 35 M 34 20 V 35 M 8 36 H 40"
            stroke={color}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray={dash}
            strokeDashoffset={offset}
          />
        </>
      )}

      {variant === "growth" && (
        <>
          <path
            d="M 8 34 L 18 24 L 26 28 L 40 13"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={dash}
            strokeDashoffset={offset}
          />
          <path
            d="M 31 13 H 40 V 22"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={dash}
            strokeDashoffset={offset}
          />
        </>
      )}
    </svg>
  );
};

/**
 * M5 helper: interpolates (x, y) position along an array of polyline points.
 */
export function interpolatePolylinePoint(
  points: ReadonlyArray<{ x: number; y: number }>,
  progress: number,
): { x: number; y: number } {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1 || progress <= 0) return points[0];
  if (progress >= 1) return points[points.length - 1];

  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    const seg = Math.hypot(dx, dy);
    lengths.push(seg);
    total += seg;
  }

  let target = progress * total;
  for (let i = 0; i < lengths.length; i++) {
    if (target <= lengths[i] || i === lengths.length - 1) {
      const t = lengths[i] > 0 ? target / lengths[i] : 0;
      return {
        x: points[i].x + (points[i + 1].x - points[i].x) * t,
        y: points[i].y + (points[i + 1].y - points[i].y) * t,
      };
    }
    target -= lengths[i];
  }
  return points[points.length - 1];
}

/**
 * M6: Interactive CTA Vote Pill with animated cursor & clean non-overlapping state switch.
 */
export const InteractivePollPill: React.FC<{
  idleText: string;
  activeText: string;
  triggerFrame: number;
  accentColor?: string;
  showCursor?: boolean;
}> = ({
  idleText,
  activeText,
  triggerFrame,
  accentColor = "#51D6BA",
  showCursor = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isDone = frame >= triggerFrame;
  const cursorMove = interpolate(
    frame,
    [Math.max(0, triggerFrame - 16), triggerFrame],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );
  const clickPulse =
    frame >= triggerFrame && frame < triggerFrame + 8
      ? interpolate(frame, [triggerFrame, triggerFrame + 4, triggerFrame + 8], [1, 0.94, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const swapSpring = isDone
    ? spring({
        frame: frame - triggerFrame,
        fps,
        config: { damping: 16, stiffness: 220 },
      })
    : 0;

  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "14px 44px",
        borderRadius: 999,
        backgroundColor: isDone ? accentColor : "rgba(255,255,255,0.08)",
        border: `2px solid ${accentColor}`,
        transform: `scale(${clickPulse})`,
        overflow: "hidden",
        minWidth: 400,
        height: 60,
        fontFamily: SANS_VN,
        boxShadow: isDone ? `0 8px 28px ${accentColor}55` : "none",
      }}
    >
      {!isDone ? (
        <span
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: "#FFFFFF",
          }}
        >
          {idleText}
        </span>
      ) : (
        <span
          style={{
            fontSize: 21,
            fontWeight: 800,
            color: "#071114",
            transform: `translateY(${interpolate(swapSpring, [0, 1], [14, 0])}px)`,
            opacity: swapSpring,
          }}
        >
          {activeText}
        </span>
      )}

      {showCursor && (
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          style={{
            position: "absolute",
            right: interpolate(cursorMove, [0, 1], [-24, 10]),
            bottom: interpolate(cursorMove, [0, 1], [-18, 4]),
            opacity: interpolate(
              frame,
              [Math.max(0, triggerFrame - 16), triggerFrame - 10, triggerFrame + 18, triggerFrame + 24],
              [0, 1, 1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            ),
            filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.65))",
          }}
        >
          <path
            d="M4 3 L19 11 L12 13 L9 20 Z"
            fill="#FFFFFF"
            stroke="#071114"
            strokeWidth="1.5"
          />
        </svg>
      )}
    </div>
  );
};
