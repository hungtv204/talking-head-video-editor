import React from "react";
import {
  Easing,
  OffthreadVideo,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CONDENSED_VN,
  FONT_SANS_PRO,
  FONT_SERIF_CORMORANT,
  FONT_SERIF_PLAYFAIR,
} from "./loadLuxuryFonts";
import { interpolatePolylinePoint } from "./ModernMotionPrimitives";

/**
 * Style 1 + Reference V2: Split screen on warm editorial cream backdrop (#F7F3EA)
 * where the transparent foreground speaker's head cleanly breaks above the rounded
 * bottom video card ("Head-Popout Card").
 */
export const HeadPopoutCard: React.FC<{
  sourceVideoSrc: string;
  alphaVideoSrc: string;
  startFromFrame?: number;
  eyebrow?: string;
  headline?: string;
  topPanel: React.ReactNode;
  accentColor?: string;
  paperBg?: string;
}> = ({
  sourceVideoSrc,
  alphaVideoSrc,
  startFromFrame = 0,
  eyebrow,
  headline,
  topPanel,
  accentColor = "#EA580C",
  paperBg = "#F7F3EA",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 16, stiffness: 150 } });

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: paperBg,
        backgroundImage:
          "linear-gradient(to right, rgba(24,24,27,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(24,24,27,0.045) 1px, transparent 1px)",
        backgroundSize: "52px 52px",
        fontFamily: FONT_SANS_PRO,
        overflow: "hidden",
      }}
    >
      {/* Top Editorial Visual Zone */}
      <div
        style={{
          position: "absolute",
          top: 90,
          left: 52,
          right: 52,
          height: 700,
          zIndex: 2,
          opacity: s,
          transform: `translateY(${interpolate(s, [0, 1], [14, 0])}px)`,
        }}
      >
        {topPanel}
      </div>

      {/* Middle Frosted Editorial Pill Banner */}
      {(eyebrow || headline) && (
        <div
          style={{
            position: "absolute",
            top: 820,
            left: 72,
            right: 72,
            zIndex: 4,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(255, 252, 245, 0.92)",
              border: "1.5px solid rgba(24, 24, 27, 0.14)",
              borderRadius: 18,
              padding: "12px 28px",
              boxShadow: "0 14px 32px rgba(24, 24, 27, 0.12)",
              textAlign: "center",
            }}
          >
            {eyebrow && (
              <div
                style={{
                  fontFamily: CONDENSED_VN,
                  fontSize: 18,
                  letterSpacing: 2.2,
                  color: accentColor,
                  fontWeight: 600,
                }}
              >
                {eyebrow}
              </div>
            )}
            {headline && (
              <div
                style={{
                  fontFamily: FONT_SERIF_PLAYFAIR,
                  fontStyle: "italic",
                  fontSize: 34,
                  fontWeight: 900,
                  color: "#18181B",
                }}
              >
                {headline}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom Rounded Speaker Box */}
      <div
        style={{
          position: "absolute",
          bottom: 185,
          left: 88,
          right: 88,
          height: 690,
          borderRadius: 28,
          overflow: "hidden",
          boxShadow: "0 24px 55px rgba(24, 24, 27, 0.22)",
          border: "2px solid rgba(24, 24, 27, 0.12)",
          zIndex: 1,
        }}
      >
        <OffthreadVideo
          src={sourceVideoSrc}
          startFrom={startFromFrame}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 42%",
          }}
          muted
        />
      </div>

      {/* Head-Popout Layer breaking cleanly ABOVE the rounded top edge */}
      <div
        style={{
          position: "absolute",
          bottom: 185,
          left: 88,
          right: 88,
          height: 830,
          borderRadius: "0 0 28px 28px",
          overflow: "hidden",
          zIndex: 3,
          pointerEvents: "none",
        }}
      >
        <OffthreadVideo
          transparent
          src={alphaVideoSrc}
          startFrom={startFromFrame}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 48%",
          }}
          muted
        />
      </div>
    </div>
  );
};

export interface ChartPoint {
  label: string;
  value: number;
  displayValue?: string;
}

/**
 * Reference V1 (10/17 Chart Grow) + Style 2/6: Animated SVG line chart
 * with glowing leading bead, translucent area gradient, and pop value badges.
 */
export const GlowLineChart: React.FC<{
  title: string;
  subtitle?: string;
  data: ChartPoint[];
  unit?: string;
  accentColor?: string;
  width?: number;
  height?: number;
  drawDuration?: number;
}> = ({
  title,
  subtitle,
  data,
  unit = "",
  accentColor = "#F59E0B",
  width = 920,
  height = 480,
  drawDuration = 42,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [6, 6 + drawDuration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const padL = 64;
  const padR = 54;
  const padT = 56;
  const padB = 64;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const vals = data.map((d) => d.value);
  const minV = Math.min(...vals);
  const maxV = Math.max(...vals);
  const span = Math.max(1e-6, maxV - minV);

  const pts = data.map((d, i) => ({
    x: padL + (data.length > 1 ? (i / (data.length - 1)) * plotW : plotW / 2),
    y: padT + plotH - ((d.value - minV) / span) * plotH * 0.82 - plotH * 0.08,
    ...d,
  }));

  const pathD = pts
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const areaD = `${pathD} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  const pathLen = 1400;
  const tip = interpolatePolylinePoint(pts, progress);

  return (
    <div
      style={{
        width,
        backgroundColor: "rgba(9, 20, 24, 0.86)",
        backdropFilter: "blur(14px)",
        border: "1.5px solid rgba(255,255,255,0.16)",
        borderRadius: 24,
        padding: "22px 24px 16px 24px",
        boxShadow: "0 20px 48px rgba(0,0,0,0.5)",
        fontFamily: FONT_SANS_PRO,
      }}
    >
      <div style={{ marginBottom: 8 }}>
        <div
          style={{
            fontFamily: CONDENSED_VN,
            fontSize: 19,
            letterSpacing: 2.2,
            color: accentColor,
            fontWeight: 600,
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div
            style={{
              fontFamily: FONT_SERIF_CORMORANT,
              fontStyle: "italic",
              fontSize: 25,
              color: "rgba(255,255,255,0.82)",
              fontWeight: 600,
            }}
          >
            {subtitle}
          </div>
        )}
      </div>

      <svg width="100%" viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient id="glc-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.32" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.0" />
          </linearGradient>
          <radialGradient id="glc-tip" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="35%" stopColor={accentColor} stopOpacity="0.9" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {[0.25, 0.5, 0.75, 1].map((r) => {
          const y = padT + plotH * r;
          return (
            <line
              key={r}
              x1={padL}
              y1={y}
              x2={width - padR}
              y2={y}
              stroke="rgba(255,255,255,0.08)"
              strokeDasharray="6 6"
            />
          );
        })}

        <path d={areaD} fill="url(#glc-area)" opacity={progress} />
        <path
          d={pathD}
          fill="none"
          stroke={accentColor}
          strokeOpacity="0.24"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={pathLen}
          strokeDashoffset={pathLen * (1 - progress)}
        />
        <path
          d={pathD}
          fill="none"
          stroke={accentColor}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={pathLen}
          strokeDashoffset={pathLen * (1 - progress)}
        />

        <circle cx={tip.x} cy={tip.y} r="24" fill="url(#glc-tip)" />
        <circle cx={tip.x} cy={tip.y} r="6" fill="#FFFFFF" />

        {pts.map((p, i) => {
          const thresh = pts.length > 1 ? i / (pts.length - 1) : 0;
          const op = interpolate(progress, [thresh - 0.08, thresh + 0.05], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <g key={p.label} opacity={op}>
              <circle cx={p.x} cy={p.y} r="7" fill={accentColor} stroke="#091418" strokeWidth="3" />
              <text
                x={p.x}
                y={p.y - 18}
                fill="#FFFFFF"
                fontSize="21"
                fontWeight="800"
                textAnchor="middle"
              >
                {p.displayValue ?? `${p.value}${unit}`}
              </text>
              <text
                x={p.x}
                y={padT + plotH + 34}
                fill="rgba(255,255,255,0.72)"
                fontSize="19"
                fontWeight="600"
                textAnchor="middle"
              >
                {p.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/**
 * Style 4 (Document Cutout / Báo chí): Warm tilted paper card with binder clip,
 * animated highlighter sweep, and spring stamp badge ("THỰC TẾ" / "CHÚ Ý").
 */
export const DocumentCutoutCard: React.FC<{
  sourceLabel: string;
  headline: string;
  highlightedFragment?: string;
  bodyText: string;
  stampText?: string;
  stampColor?: string;
  stampFrame?: number;
}> = ({
  sourceLabel,
  headline,
  highlightedFragment,
  bodyText,
  stampText = "THỰC TẾ",
  stampColor = "#DC2626",
  stampFrame = 18,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardSpring = spring({ frame, fps, config: { damping: 16, stiffness: 150 } });
  const highlightPct = interpolate(frame, [8, 28], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const stampSpring = spring({
    frame: Math.max(0, frame - stampFrame),
    fps,
    config: { damping: 12, stiffness: 220 },
  });

  return (
    <div
      style={{
        position: "relative",
        backgroundColor: "#EFECE6",
        color: "#18181B",
        borderRadius: 16,
        padding: "28px 30px",
        border: "1.5px solid rgba(24,24,27,0.18)",
        boxShadow: "0 20px 44px rgba(0, 0, 0, 0.25)",
        transform: `rotate(-1.2deg) translateY(${interpolate(cardSpring, [0, 1], [18, 0])}px)`,
        opacity: cardSpring,
        fontFamily: FONT_SANS_PRO,
      }}
    >
      <div
        style={{
          fontFamily: CONDENSED_VN,
          fontSize: 18,
          letterSpacing: 2.0,
          color: "#52525B",
          fontWeight: 600,
          marginBottom: 8,
        }}
      >
        {sourceLabel}
      </div>

      <div
        style={{
          fontFamily: FONT_SERIF_PLAYFAIR,
          fontSize: 36,
          fontWeight: 900,
          lineHeight: 1.22,
          color: "#18181B",
        }}
      >
        {headline}
      </div>

      {highlightedFragment && (
        <div
          style={{
            position: "relative",
            display: "inline-block",
            marginTop: 10,
            padding: "4px 10px",
            fontWeight: 800,
            fontSize: 25,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              width: `${highlightPct}%`,
              backgroundColor: "rgba(253, 224, 71, 0.78)",
              borderRadius: 6,
              zIndex: 0,
            }}
          />
          <span style={{ position: "relative", zIndex: 1 }}>{highlightedFragment}</span>
        </div>
      )}

      <div
        style={{
          marginTop: 12,
          fontFamily: FONT_SERIF_CORMORANT,
          fontSize: 24,
          fontWeight: 600,
          lineHeight: 1.38,
          color: "#3F3F46",
        }}
      >
        {bodyText}
      </div>

      {stampText && frame >= stampFrame && (
        <div
          style={{
            position: "absolute",
            right: 22,
            top: 20,
            border: `4px solid ${stampColor}`,
            borderRadius: 10,
            padding: "6px 14px",
            color: stampColor,
            fontFamily: CONDENSED_VN,
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: 2.5,
            transform: `rotate(10deg) scale(${interpolate(stampSpring, [0, 1], [1.65, 1])})`,
            opacity: stampSpring,
          }}
        >
          {stampText}
        </div>
      )}
    </div>
  );
};
