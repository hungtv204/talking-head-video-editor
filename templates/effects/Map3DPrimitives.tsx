import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  FONT_CONDENSED_OSWALD,
  FONT_SANS_PRO,
  FONT_SERIF_PLAYFAIR,
} from "./loadLuxuryFonts";

/**
 * M-Map-1: Animated GeoJSON administrative boundary polygon with glowing stroke,
 * progressive dash-draw reveal, and subtle breathing fill pulse.
 */
export const GlowingBoundaryPolygon: React.FC<{
  svgPath: string;
  fillColor?: string;
  strokeColor?: string;
  glowColor?: string;
  strokeWidth?: number;
  pathLengthApprox?: number;
  delay?: number;
  drawDuration?: number;
  pulseIntensity?: number;
  label?: string;
  labelX?: number;
  labelY?: number;
}> = ({
  svgPath,
  fillColor = "rgba(220, 38, 38, 0.34)",
  strokeColor = "#EF4444",
  glowColor = "rgba(239, 68, 68, 0.75)",
  strokeWidth = 3.5,
  pathLengthApprox = 2400,
  delay = 0,
  drawDuration = 24,
  pulseIntensity = 0.14,
  label,
  labelX,
  labelY,
}) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - delay);

  const drawProgress = interpolate(local, [0, drawDuration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const fillBaseOpacity = interpolate(
    local,
    [Math.max(4, drawDuration * 0.55), drawDuration + 10],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const pulse =
    1 + Math.sin(local * 0.12) * Math.max(0, Math.min(0.45, pulseIntensity));

  return (
    <g>
      <path
        d={svgPath}
        fill={fillColor}
        fillOpacity={fillBaseOpacity * pulse}
        stroke="none"
      />
      <path
        d={svgPath}
        fill="none"
        stroke={glowColor}
        strokeWidth={strokeWidth * 2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity={0.45 * drawProgress}
        strokeDasharray={pathLengthApprox}
        strokeDashoffset={pathLengthApprox * (1 - drawProgress)}
      />
      <path
        d={svgPath}
        fill="none"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={pathLengthApprox}
        strokeDashoffset={pathLengthApprox * (1 - drawProgress)}
      />
      {label && labelX !== undefined && labelY !== undefined && (
        <text
          x={labelX}
          y={labelY}
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily={FONT_SANS_PRO}
          fontSize={26}
          fontWeight={800}
          opacity={fillBaseOpacity}
          style={{
            textShadow: "0 2px 10px rgba(0,0,0,0.85)",
          }}
        >
          {label}
        </text>
      )}
    </g>
  );
};

/**
 * M-Map-2: Concentric expanding radar waves emanating from a project center.
 */
export const MapRadarPulse: React.FC<{
  cx: number;
  cy: number;
  color?: string;
  maxRadius?: number;
  waveCount?: number;
  speed?: number;
  delay?: number;
}> = ({
  cx,
  cy,
  color = "#F59E0B",
  maxRadius = 65,
  waveCount = 3,
  speed = 0.022,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const local = frame - delay;
  if (local < 0) return null;

  return (
    <g>
      {Array.from({ length: waveCount }).map((_, idx) => {
        const phase = (local * speed + idx / waveCount) % 1;
        const r = 8 + phase * (maxRadius - 8);
        const opacity = (1 - phase) * 0.78;
        return (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={2.2}
            strokeOpacity={opacity}
          />
        );
      })}
      <circle cx={cx} cy={cy} r={6} fill={color} />
      <circle cx={cx} cy={cy} r={2.5} fill="#FFFFFF" />
    </g>
  );
};

/**
 * M-Map-3: Billboard POI pin with vertical lollipop stem, glowing anchor dot,
 * and spring-animated label card.
 */
export const MapLollipopPin: React.FC<{
  x: number;
  y: number;
  label: string;
  sublabel?: string;
  accentColor?: string;
  delay?: number;
  stickHeight?: number;
  align?: "center" | "left" | "right";
}> = ({
  x,
  y,
  label,
  sublabel,
  accentColor = "#FBBF24",
  delay = 0,
  stickHeight = 48,
  align = "center",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - delay);
  const s = spring({
    frame: local,
    fps,
    config: { damping: 14, stiffness: 185 },
  });

  if (frame < delay) return null;

  const translateX =
    align === "left" ? "-15%" : align === "right" ? "-85%" : "-50%";

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(${translateX}, -100%) scale(${interpolate(s, [0, 1], [0.6, 1])})`,
        transformOrigin: "50% 100%",
        opacity: s,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        pointerEvents: "none",
        fontFamily: FONT_SANS_PRO,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(9, 16, 22, 0.88)",
          border: `1.5px solid ${accentColor}`,
          borderRadius: 10,
          padding: "5px 11px",
          boxShadow: `0 6px 18px rgba(0,0,0,0.55), 0 0 12px ${accentColor}33`,
          textAlign: "center",
          whiteSpace: "nowrap",
        }}
      >
        <div
          style={{
            fontSize: 16,
            fontWeight: 800,
            color: "#FFFFFF",
            letterSpacing: 0.3,
            lineHeight: 1.15,
          }}
        >
          {label}
        </div>
        {sublabel && (
          <div
            style={{
              fontFamily: FONT_CONDENSED_OSWALD,
              fontSize: 13,
              fontWeight: 600,
              color: accentColor,
              letterSpacing: 0.8,
              marginTop: 1,
            }}
          >
            {sublabel}
          </div>
        )}
      </div>

      <div
        style={{
          width: 2,
          height: stickHeight * s,
          background: `linear-gradient(to bottom, ${accentColor}, rgba(255,255,255,0.85))`,
        }}
      />

      <div
        style={{
          width: 11,
          height: 11,
          borderRadius: "50%",
          backgroundColor: accentColor,
          border: "2px solid #FFFFFF",
          boxShadow: `0 0 10px ${accentColor}`,
        }}
      />
    </div>
  );
};

/**
 * M-Map-4: Floating rounded photo card anchored to a map coordinate with
 * connecting vertical stem and spring settle.
 */
export const MapPhotoCardPin: React.FC<{
  x: number;
  y: number;
  imageSrc: string;
  title: string;
  subtitle?: string;
  accentColor?: string;
  delay?: number;
  width?: number;
  height?: number;
  stemHeight?: number;
}> = ({
  x,
  y,
  imageSrc,
  title,
  subtitle,
  accentColor = "#F59E0B",
  delay = 0,
  width = 180,
  height = 120,
  stemHeight = 36,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - delay);
  const s = spring({
    frame: local,
    fps,
    config: { damping: 14, stiffness: 165 },
  });

  if (frame < delay) return null;

  const rotDeg = interpolate(s, [0, 1], [-4, 0]);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -100%) scale(${interpolate(s, [0, 1], [0.7, 1])}) rotate(${rotDeg.toFixed(2)}deg)`,
        transformOrigin: "50% 100%",
        opacity: s,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        pointerEvents: "none",
        fontFamily: FONT_SANS_PRO,
      }}
    >
      <div
        style={{
          width,
          height,
          borderRadius: 14,
          overflow: "hidden",
          position: "relative",
          border: `2px solid ${accentColor}`,
          boxShadow: `0 14px 32px rgba(0,0,0,0.62), 0 0 20px ${accentColor}44`,
          backgroundColor: "#0B1318",
        }}
      >
        <Img
          src={imageSrc}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(7,12,16,0.92) 0%, rgba(7,12,16,0.2) 55%, transparent 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 10,
            right: 10,
            bottom: 8,
          }}
        >
          <div
            style={{
              fontSize: 15,
              fontWeight: 800,
              color: "#FFFFFF",
              lineHeight: 1.15,
            }}
          >
            {title}
          </div>
          {subtitle && (
            <div
              style={{
                fontFamily: FONT_SERIF_PLAYFAIR,
                fontStyle: "italic",
                fontSize: 12,
                fontWeight: 700,
                color: accentColor,
                marginTop: 1,
              }}
            >
              {subtitle}
            </div>
          )}
        </div>
      </div>

      <div
        style={{
          width: 2.5,
          height: stemHeight * s,
          backgroundColor: accentColor,
        }}
      />
      <div
        style={{
          width: 12,
          height: 12,
          borderRadius: "50%",
          backgroundColor: "#FFFFFF",
          border: `3px solid ${accentColor}`,
          boxShadow: `0 0 12px ${accentColor}`,
        }}
      />
    </div>
  );
};

/**
 * M-Map-5: Darkened base map with a single administrative province/ward
 * spotlighted via SVG clipPath and glowing border.
 */
export const ProvinceSpotlightMap: React.FC<{
  provincePathD: string;
  bgMapSrc: string;
  mapWidth?: number;
  mapHeight?: number;
  spotlightColor?: string;
  delay?: number;
  children?: React.ReactNode;
}> = ({
  provincePathD,
  bgMapSrc,
  mapWidth = 1080,
  mapHeight = 1920,
  spotlightColor = "#51D6BA",
  delay = 0,
  children,
}) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - delay);
  const reveal = interpolate(local, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const clipId = "province-spotlight-clip";

  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0F12", overflow: "hidden" }}>
      {/* Dimmed background map */}
      <Img
        src={bgMapSrc}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "grayscale(80%) brightness(0.32) contrast(1.1)",
        }}
      />

      {/* Spotlighted province cutout */}
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${mapWidth} ${mapHeight}`}
        preserveAspectRatio="xMidYMid slice"
        style={{
          position: "absolute",
          inset: 0,
          opacity: reveal,
          filter: `drop-shadow(0 14px 28px rgba(0,0,0,0.75))`,
        }}
      >
        <defs>
          <clipPath id={clipId}>
            <path d={provincePathD} />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          <image
            href={bgMapSrc}
            x={0}
            y={0}
            width={mapWidth}
            height={mapHeight}
            preserveAspectRatio="xMidYMid slice"
          />
          <rect
            x={0}
            y={0}
            width={mapWidth}
            height={mapHeight}
            fill={spotlightColor}
            fillOpacity={0.14}
          />
        </g>

        <path
          d={provincePathD}
          fill="none"
          stroke={spotlightColor}
          strokeWidth={3.5}
          strokeOpacity={0.92}
        />
      </svg>

      {children && (
        <AbsoluteFill style={{ zIndex: 2 }}>{children}</AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/**
 * M-Map-6: Miniature lens Tilt-Shift depth-of-field wrapper applying gradient-masked
 * blur strips at top & bottom plus subtle edge vignette.
 */
export const TiltShiftScene: React.FC<{
  children: React.ReactNode;
  blurAmount?: number;
  topBlurStart?: number;
  bottomBlurStart?: number;
  vignetteOpacity?: number;
}> = ({
  children,
  blurAmount = 6,
  topBlurStart = 25,
  bottomBlurStart = 75,
  vignetteOpacity = 0.3,
}) => {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {children}

      {/* Top miniature blur strip */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: `${topBlurStart + 10}%`,
          backdropFilter: `blur(${blurAmount}px)`,
          WebkitBackdropFilter: `blur(${blurAmount}px)`,
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 45%, rgba(0,0,0,0) 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 45%, rgba(0,0,0,0) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Bottom miniature blur strip */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: `${100 - bottomBlurStart + 10}%`,
          backdropFilter: `blur(${blurAmount}px)`,
          WebkitBackdropFilter: `blur(${blurAmount}px)`,
          maskImage:
            "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 45%, rgba(0,0,0,0) 100%)",
          WebkitMaskImage:
            "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 45%, rgba(0,0,0,0) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Subtle edge vignette */}
      {vignetteOpacity > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 50%, transparent 52%, rgba(0,0,0,${vignetteOpacity}) 100%)`,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
