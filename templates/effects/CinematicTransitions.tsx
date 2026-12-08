import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT_DISPLAY_ANTON, FONT_SANS_PRO } from "./loadLuxuryFonts";

/**
 * T1: Optical Light-Beam Wipe — sweeps a glowing vertical beam horizontally
 * while clipping/revealing the incoming scene behind it. Pair with `whoosh.wav`.
 * Reference: Vinhomes King Park at 13.3s & 50.0s.
 */
export const OpticalBeamWipe: React.FC<{
  durationFrames?: number;
  beamColor?: string;
  beamWidth?: number;
  direction?: "left" | "right";
  glowIntensity?: number;
  children: React.ReactNode;
}> = ({
  durationFrames = 15,
  beamColor = "#FFFFFF",
  beamWidth = 120,
  direction = "left",
  glowIntensity = 0.8,
  children,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const beamCenter =
    direction === "left"
      ? interpolate(progress, [0, 1], [-beamWidth, 1080 + beamWidth])
      : interpolate(progress, [0, 1], [1080 + beamWidth, -beamWidth]);

  const clipPct = Math.max(0, Math.min(100, (beamCenter / 1080) * 100));
  const clipPath =
    direction === "left"
      ? `inset(0 ${(100 - clipPct).toFixed(2)}% 0 0)`
      : `inset(0 0 0 ${clipPct.toFixed(2)}%)`;

  const showBeam = frame >= 0 && frame <= durationFrames;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: showBeam ? clipPath : undefined }}>
        {children}
      </AbsoluteFill>

      {showBeam && (
        <div
          style={{
            position: "absolute",
            top: -40,
            bottom: -40,
            left: beamCenter - beamWidth / 2,
            width: beamWidth,
            background: `linear-gradient(90deg, transparent 0%, ${beamColor}88 35%, ${beamColor} 50%, ${beamColor}88 65%, transparent 100%)`,
            boxShadow: `0 0 ${Math.round(50 * glowIntensity)}px ${beamColor}, 0 0 ${Math.round(95 * glowIntensity)}px ${beamColor}`,
            opacity: Math.min(1, glowIntensity + 0.2),
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * T4: 3D Frosted Glass Card Stack — fans cards in 3D perspective and rotates
 * between active cards over a subtle blurred backdrop word.
 * Reference: Vinhomes King Park at 42.0–44.2s.
 */
export const GlassCardStack3D: React.FC<{
  cards: Array<{ imageSrc: string; label?: string }>;
  activeIndex: number;
  cardWidth?: number;
  cardHeight?: number;
  spreadAngle?: number;
  stackDepth?: number;
  accentColor?: string;
  backdropText?: string;
}> = ({
  cards,
  activeIndex,
  cardWidth = 580,
  cardHeight = 380,
  spreadAngle = 12,
  stackDepth = 50,
  accentColor = "#F59E0B",
  backdropText,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 135 },
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0A0F14",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
        fontFamily: FONT_SANS_PRO,
      }}
    >
      {backdropText && (
        <div
          style={{
            position: "absolute",
            fontFamily: FONT_DISPLAY_ANTON,
            fontSize: 190,
            letterSpacing: 12,
            color: "rgba(255,255,255,0.06)",
            filter: "blur(3px)",
            whiteSpace: "nowrap",
            userSelect: "none",
            pointerEvents: "none",
          }}
        >
          {backdropText}
        </div>
      )}

      <div
        style={{
          position: "relative",
          width: cardWidth,
          height: cardHeight,
          perspective: 1200,
          transformStyle: "preserve-3d",
        }}
      >
        {cards.map((card, idx) => {
          const offset = idx - activeIndex;
          const absOffset = Math.abs(offset);
          const rotateY = offset * spreadAngle * enter;
          const translateZ = -absOffset * stackDepth;
          const translateX = offset * 165 * enter;
          const cardScale = Math.max(0.76, 1 - absOffset * 0.14);
          const opacity = Math.max(0.42, 1 - absOffset * 0.32);
          const isFront = absOffset < 0.45;
          const labelOpacity = interpolate(absOffset, [0, 0.35, 0.5], [1, 0.4, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          return (
            <div
              key={`${card.imageSrc}-${idx}`}
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 24,
                overflow: "hidden",
                border: isFront
                  ? `2.5px solid ${accentColor}`
                  : "1.5px solid rgba(255,255,255,0.22)",
                backgroundColor: "#0B131A",
                boxShadow: isFront
                  ? `0 28px 60px rgba(0,0,0,0.75), 0 0 28px ${accentColor}33`
                  : "0 18px 40px rgba(0,0,0,0.55)",
                transform: `translateX(${translateX.toFixed(1)}px) translateZ(${translateZ.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${cardScale.toFixed(3)})`,
                zIndex: cards.length * 10 - Math.round(absOffset * 10),
                opacity,
              }}
            >
              <Img
                src={card.imageSrc}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                  filter: isFront ? "none" : "brightness(0.65)",
                }}
              />
              {card.label && labelOpacity > 0.02 && (
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    padding: "28px 22px 16px 22px",
                    background:
                      "linear-gradient(to top, rgba(7,11,15,0.95) 0%, rgba(7,11,15,0.6) 60%, transparent 100%)",
                    color: "#FFFFFF",
                    fontSize: 24,
                    fontWeight: 800,
                    letterSpacing: 0.6,
                    opacity: labelOpacity,
                  }}
                >
                  {card.label}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/**
 * T5a: Multi-layer Radial Zoom-Blur Whip — layers echo copies scaling and
 * blurring to simulate a rapid radial optical warp.
 * Reference: Vinhomes King Park at 56.7–58.3s.
 */
export const RadialZoomWhip: React.FC<{
  durationFrames?: number;
  layers?: number;
  maxBlur?: number;
  maxScale?: number;
  direction?: "in" | "out";
  children: React.ReactNode;
}> = ({
  durationFrames = 8,
  layers = 5,
  maxBlur = 18,
  maxScale = 1.15,
  direction = "in",
  children,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const strength = direction === "in" ? 1 - progress : progress;

  if (strength <= 0.01) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill>{children}</AbsoluteFill>
      {Array.from({ length: layers }).map((_, i) => {
        const ratio = (i + 1) / layers;
        const scale = 1 + (maxScale - 1) * ratio * strength;
        const blur = maxBlur * ratio * strength;
        const opacity = (0.45 / layers) * (layers - i + 1) * strength;
        return (
          <AbsoluteFill
            key={i}
            style={{
              transform: `scale(${scale.toFixed(4)})`,
              filter: `blur(${blur.toFixed(2)}px)`,
              opacity,
              pointerEvents: "none",
            }}
          >
            {children}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * T5b: Animated Mouse Cursor Click Cut — moves pointer to target, triggers
 * click bounce + ripple, and scales incoming scene from the click coordinate.
 * Reference: Vinhomes King Park at ~58s.
 */
export const CursorClickTransition: React.FC<{
  clickX?: number;
  clickY?: number;
  cursorDelay?: number;
  rippleColor?: string;
  children: React.ReactNode;
}> = ({
  clickX = 540,
  clickY = 960,
  cursorDelay = 10,
  rippleColor = "rgba(255,255,255,0.6)",
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const moveProgress = interpolate(frame, [0, cursorDelay], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const curX = interpolate(moveProgress, [0, 1], [clickX + 180, clickX]);
  const curY = interpolate(moveProgress, [0, 1], [clickY + 260, clickY]);

  const postClick = Math.max(0, frame - cursorDelay);
  const clickBounce = spring({
    frame: postClick,
    fps,
    config: { damping: 12, stiffness: 260 },
  });

  const revealScale =
    frame >= cursorDelay
      ? interpolate(clickBounce, [0, 1], [0.15, 1])
      : 0;
  const revealOpacity =
    frame >= cursorDelay ? Math.min(1, postClick / 4) : 0;

  const rippleRadius = interpolate(postClick, [0, 14], [10, 120], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rippleOpacity = interpolate(postClick, [0, 14], [0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cursorScale =
    frame >= cursorDelay && frame < cursorDelay + 5 ? 0.82 : 1;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {frame >= cursorDelay && (
        <AbsoluteFill
          style={{
            transform: `scale(${revealScale.toFixed(4)})`,
            transformOrigin: `${clickX}px ${clickY}px`,
            opacity: revealOpacity,
          }}
        >
          {children}
        </AbsoluteFill>
      )}

      {frame >= cursorDelay && rippleOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: clickX - rippleRadius,
            top: clickY - rippleRadius,
            width: rippleRadius * 2,
            height: rippleRadius * 2,
            borderRadius: "50%",
            border: `4px solid ${rippleColor}`,
            opacity: rippleOpacity,
            pointerEvents: "none",
          }}
        />
      )}

      {frame <= cursorDelay + 12 && (
        <div
          style={{
            position: "absolute",
            left: curX,
            top: curY,
            transform: `scale(${cursorScale})`,
            transformOrigin: "0 0",
            pointerEvents: "none",
            filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.45))",
          }}
        >
          <svg width="46" height="54" viewBox="0 0 46 54">
            <path
              d="M 4 4 L 4 42 L 14 33 L 22 49 L 29 45 L 21 29 L 36 29 Z"
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </AbsoluteFill>
  );
};

/**
 * T2: Hand Gesture Wipe Transition — overlays a pre-keyed alpha .webm hand
 * gesture video synced with directional clipPath reveal, or falls back to a
 * smooth gradient swipe when no gesture video is supplied.
 * Reference: Vinhomes King Park at 21.0–21.8s.
 */
export const GestureWipeTransition: React.FC<{
  gestureVideoSrc?: string;
  direction?: "up" | "left" | "right";
  durationFrames?: number;
  fallbackMode?: boolean;
  children: React.ReactNode;
}> = ({
  gestureVideoSrc,
  direction = "up",
  durationFrames = 18,
  fallbackMode = true,
  children,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const pct = (progress * 100).toFixed(2);
  let clipPath: string | undefined;
  if (frame < durationFrames) {
    if (direction === "up") {
      clipPath = `inset(${(100 - progress * 100).toFixed(2)}% 0 0 0)`;
    } else if (direction === "left") {
      clipPath = `inset(0 ${(100 - progress * 100).toFixed(2)}% 0 0)`;
    } else {
      clipPath = `inset(0 0 0 ${(100 - progress * 100).toFixed(2)}%)`;
    }
  }

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath }}>{children}</AbsoluteFill>

      {gestureVideoSrc && frame <= durationFrames + 4 && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <OffthreadVideo
            transparent
            src={gestureVideoSrc}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
            muted
          />
        </AbsoluteFill>
      )}

      {!gestureVideoSrc && fallbackMode && frame < durationFrames && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background:
              direction === "up"
                ? `linear-gradient(to top, transparent ${Math.max(0, Number(pct) - 6)}%, rgba(255,255,255,0.45) ${pct}%, transparent ${Math.min(100, Number(pct) + 6)}%)`
                : `linear-gradient(to right, transparent ${Math.max(0, Number(pct) - 6)}%, rgba(255,255,255,0.45) ${pct}%, transparent ${Math.min(100, Number(pct) + 6)}%)`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
