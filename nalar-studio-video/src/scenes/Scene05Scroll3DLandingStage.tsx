import React, { useEffect, useMemo, useState } from "react";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { BookmarkCheck, Camera, Scale, Search, Sparkles, Utensils } from "lucide-react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";
import { StudioBackdrop } from "../components/StudioBackdrop";
import { NALAR_COLORS, NALAR_FONT } from "../theme";

function useRemotionCanvasTexture(
  src: string,
  targetWidth: number,
  targetHeight: number,
  visibleFractionY = 1
) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const handle = delayRender(`Loading 3D texture ${src}`);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = async () => {
      try {
        await img.decode();
      } catch {
        // Already decoded
      }
      if (!active) {
        continueRender(handle);
        return;
      }
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth || targetWidth;
      canvas.height = img.naturalHeight || targetHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.repeat.set(1, visibleFractionY);
      tex.offset.set(0, Math.max(0, 1 - visibleFractionY));
      tex.needsUpdate = true;

      setTexture(tex);
      continueRender(handle);
    };
    img.onerror = () => {
      continueRender(handle);
    };
    img.src = src;

    return () => {
      active = false;
    };
  }, [src, targetWidth, targetHeight, visibleFractionY]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return texture;
}

function createRoundedRectShape(w: number, h: number, r: number) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

const ScrollableDevices3D: React.FC<{ isVertical: boolean }> = ({ isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { invalidate } = useThree();

  const landingRepeatY = 800 / 1539;
  const landingTex = useRemotionCanvasTexture(
    staticFile("assets/landing-1280.png"),
    1280,
    1539,
    landingRepeatY
  );
  const phoneLandingTex = useRemotionCanvasTexture(
    staticFile("assets/landing-390.png"),
    390,
    844,
    1
  );
  const phoneAppTex = useRemotionCanvasTexture(
    staticFile("assets/demo-hari-ini-390.png"),
    390,
    844,
    1
  );

  const scrollProgress = interpolate(frame, [14, 118], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.35, 0.05, 0.25, 1),
  });

  if (landingTex) {
    landingTex.offset.y = (1 - landingRepeatY) * (1 - scrollProgress);
    landingTex.needsUpdate = true;
  }

  useEffect(() => {
    invalidate();
  }, [frame, landingTex, phoneLandingTex, phoneAppTex, invalidate]);

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 155, mass: 0.9 },
  });

  const exitShrink = interpolate(frame, [134, 150], [1, 0.72], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  const browserRotY = interpolate(frame, [0, 42, 108, 146], [-0.36, -0.11, 0.12, 0.04], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });
  const browserRotX = interpolate(frame, [0, 50, 115], [0.14, 0.04, -0.03], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const phoneRotY = interpolate(frame, [0, 38, 95, 145], [0.78, -0.26, -0.14, 0.3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const phoneRotX = interpolate(frame, [0, 52, 120], [0.1, -0.03, 0.04], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const showMobileApp = frame >= 74;
  const activePhoneTex = showMobileApp ? phoneAppTex : phoneLandingTex;

  const browserChassisGeo = useMemo(() => {
    const shape = createRoundedRectShape(4.46, 2.86, 0.16);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 4,
    });
    geo.center();
    return geo;
  }, []);

  const phoneChassisGeo = useMemo(() => {
    const shape = createRoundedRectShape(1.38, 2.82, 0.2);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 5,
    });
    geo.center();
    return geo;
  }, []);

  const floatY = Math.sin(frame * 0.07) * 0.03;
  const masterScale = enter * exitShrink * (isVertical ? 0.56 : 0.88);

  return (
    <group scale={masterScale}>
      <ambientLight intensity={1.45} />
      <directionalLight position={[4, 6, 8]} intensity={1.55} color="#FFFFFF" />
      <directionalLight position={[-6, 3, 4]} intensity={0.95} color="#ECE7FF" />
      <pointLight position={[2, -3, 5]} intensity={0.65} color="#BBE95F" />

      {/* Hero 3D Scrolling Desktop Browser Slate */}
      <group
        position={[isVertical ? 0 : -0.58, (isVertical ? 0.92 : 0.0) + floatY, 0]}
        rotation={[browserRotX, browserRotY, 0]}
      >
        <mesh geometry={browserChassisGeo}>
          <meshStandardMaterial color="#D8DCF0" metalness={0.35} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[4.3, 2.7]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        {landingTex && (
          <mesh position={[0, 0, 0.066]}>
            <planeGeometry args={[4.24, 2.62]} />
            <meshBasicMaterial map={landingTex} toneMapped={false} />
          </mesh>
        )}
      </group>

      {/* Hero 3D Rotating Mobile Phone displaying real mobile landing -> dashboard */}
      <group
        position={[isVertical ? 1.15 : 1.78, (isVertical ? -1.45 : -0.14) - floatY * 1.1, 0.95]}
        rotation={[phoneRotX, phoneRotY, isVertical ? 0 : -0.035]}
        scale={interpolate(
          spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 15, stiffness: 180 } }),
          [0, 1],
          [0.2, 1]
        )}
      >
        <mesh geometry={phoneChassisGeo}>
          <meshStandardMaterial color="#232635" metalness={0.55} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0, 0.072]}>
          <planeGeometry args={[1.26, 2.68]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        {activePhoneTex && (
          <mesh position={[0, -0.06, 0.078]}>
            <planeGeometry args={[1.22, 2.52]} />
            <meshBasicMaterial map={activePhoneTex} toneMapped={false} />
          </mesh>
        )}
        {/* Sleek top bezel status bar + Dynamic Island above navbar */}
        <mesh position={[0, 1.255, 0.082]}>
          <planeGeometry args={[0.3, 0.065]} />
          <meshBasicMaterial color="#111319" />
        </mesh>
      </group>
    </group>
  );
};

// Positioned around perimeter outside the 3D Desktop + Phone silhouettes
const ORBITING_FEATURES = [
  { label: "5 Waktu Makan", sub: "Target 2.670 kkal", icon: Utensils, bg: "#EEFAE5", tint: "#2E6810", x: -755, y: -355, delay: 16 },
  { label: "Cari <100ms", sub: "Offline Menu Lokal", icon: Search, bg: "#E6F3FF", tint: "#2B84D8", x: 755, y: -355, delay: 26 },
  { label: "Foto Pintar AI", sub: "Cek Draf Sebelum Simpan", icon: Camera, bg: "#F1EDFF", tint: "#6351E2", x: -750, y: 345, delay: 36 },
  { label: "Timbang Pagi", sub: "Evaluasi +150 kkal", icon: Scale, bg: "#FDF5E2", tint: "#9A5208", x: 755, y: 345, delay: 46 },
  { label: "Demo 1-Klik", sub: "Gratis Tanpa Kode", icon: BookmarkCheck, bg: "#FFFFFF", tint: "#3F831B", x: -775, y: -5, delay: 56 },
];

export const Scene05Scroll3DLandingStage: React.FC<{ accentColor?: string }> = ({
  accentColor = NALAR_COLORS.violet,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const headlineSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 18, stiffness: 180 },
  });

  const collapseFactor = interpolate(frame, [120, 142], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <StudioBackdrop variant="lavender" />

      <div
        style={{
          position: "absolute",
          top: isVertical ? 84 : 30,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          zIndex: 15,
          opacity:
            headlineSpring *
            interpolate(frame, [130, 148], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          transform: `translateY(${interpolate(headlineSpring, [0, 1], [-18, 0])}px)`,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 18px",
            borderRadius: 9999,
            backgroundColor: "rgba(255,255,255,0.92)",
            border: `1.5px solid ${accentColor}33`,
            boxShadow: "0 10px 26px -14px rgba(99,81,226,0.28)",
          }}
        >
          <Sparkles size={18} color={accentColor} />
          <span
            style={{
              fontFamily: NALAR_FONT,
              fontSize: isVertical ? 22 : 18,
              fontWeight: 800,
              color: NALAR_COLORS.violetDeep,
            }}
          >
            Semua dimulai dari halaman yang jernih
          </span>
        </div>
      </div>

      <AbsoluteFill>
        <ThreeCanvas
          width={width}
          height={height}
          camera={{ fov: 37, position: [0, 0.05, 6.95] }}
          style={{ width: "100%", height: "100%" }}
        >
          <ScrollableDevices3D isVertical={isVertical} />
        </ThreeCanvas>
      </AbsoluteFill>

      {ORBITING_FEATURES.map((feat, idx) => {
        const pop = spring({
          frame: Math.max(0, frame - feat.delay),
          fps,
          config: { damping: 14, stiffness: 200, mass: 0.7 },
        });
        const Icon = feat.icon;
        const floatY = Math.sin((frame + idx * 11) * 0.07) * 7;
        const targetX = isVertical
          ? idx < 2
            ? idx === 0
              ? -225
              : 225
            : -245
          : feat.x;
        const targetY = isVertical
          ? idx < 2
            ? -620
            : 185 + (idx - 2) * 145
          : feat.y;

        return (
          <div
            key={feat.label}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: `translate(-50%, -50%) translate(${targetX * pop * collapseFactor}px, ${(targetY * pop + floatY) * collapseFactor}px) scale(${pop * collapseFactor})`,
              opacity: pop * collapseFactor,
              backgroundColor: "rgba(255,255,255,0.96)",
              border: `1.5px solid ${NALAR_COLORS.line}`,
              borderRadius: 22,
              padding: isVertical ? "14px 18px" : "12px 18px",
              display: "flex",
              alignItems: "center",
              gap: 12,
              boxShadow: "0 20px 44px -18px rgba(24,26,34,0.22)",
              zIndex: 20,
              whiteSpace: "nowrap",
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                backgroundColor: feat.bg,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: feat.tint,
              }}
            >
              <Icon size={22} strokeWidth={2.2} />
            </div>
            <div>
              <div
                style={{
                  fontFamily: NALAR_FONT,
                  fontSize: isVertical ? 22 : 18,
                  fontWeight: 800,
                  color: NALAR_COLORS.ink,
                  lineHeight: 1.15,
                }}
              >
                {feat.label}
              </div>
              <div
                style={{
                  fontFamily: NALAR_FONT,
                  fontSize: isVertical ? 16 : 13,
                  fontWeight: 600,
                  color: NALAR_COLORS.muted,
                  marginTop: 2,
                }}
              >
                {feat.sub}
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
