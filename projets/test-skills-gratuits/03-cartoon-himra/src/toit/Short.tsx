// Composition: one ThreeCanvas, the World posed per frame, post chain ink -> bloom -> NEUTRAL tone map -> grade,
// a white flash after the hook, and the subscribe button overlay at the end (HTML on top of the film).
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame, interpolate, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, FLASH_AT, shotAt, W, FPS } from "./story";

export const TOIT_FRAMES = TOTAL;

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass; const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.golden, GRADE_STRENGTH.golden),
  }), [camera, scene]);
  const s = shotAt(f);
  world.update(s.id, f, camera as THREE.PerspectiveCamera, scene);
  noInkFallback(world.root);
  gradeFor(fx.grade, s.light);
  return (
    <>
      <primitive object={world.root} dispose={null} />
      <EffectComposer multisampling={(getInputProps() as { post?: { msaa?: number } }).post?.msaa ?? 4}>
        <primitive object={fx.ink} dispose={null} />
        <primitive object={fx.bloom} dispose={null} />
        <primitive object={fx.tone} dispose={null} />
        <primitive object={fx.grade} dispose={null} />
      </EffectComposer>
    </>
  );
};

const dpr = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;

const Subscribe: React.FC<{ f: number }> = ({ f }) => {
  const a = Math.round((W(12, "abonne") - 0.1) * FPS), press = Math.round(W(12, "secondes") * FPS);
  if (f < a) return null;
  const pop = interpolate(f, [a, a + 10], [2.4, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const op = interpolate(f, [a, a + 4], [0, 1], { extrapolateRight: "clamp" });
  const done = f >= press + 2, squash = f >= press && f < press + 4 ? 0.9 : 1;
  const ck = interpolate(f, [press - 36, press - 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const cs = (3.2 - 2.2 * ck) * (f >= press && f < press + 5 ? 0.82 : 1);
  const bell = f > press + 8 ? Math.sin((f - press) * 0.9) * Math.exp(-(f - press - 8) / 14) * 22 : 0;
  const bellK = interpolate(f, [press + 8, press + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 330 }}>
      <div style={{ position: "relative", transform: `scale(${pop * squash})`, opacity: op }}>
        <div style={{ background: done ? "#2c2c33" : "#e62117", color: "#fff", font: "900 64px Arial Black, Arial, sans-serif", padding: "34px 70px", borderRadius: 90,
          border: "8px solid #241726", boxShadow: "0 14px 0 #241726" }}>{done ? "ABONNÉ ✓" : "S'ABONNER"}</div>
        <div style={{ position: "absolute", right: -150, top: 18, fontSize: 96, transform: `scale(${bellK}) rotate(${bell}deg)` }}>🔔</div>
        <svg width="90" height="120" viewBox="0 0 52 82" style={{ position: "absolute", left: 300 + 500 * (1 - ck), top: 70 + 500 * (1 - ck), transform: `scale(${cs})`, transformOrigin: "0 0" }}>
          <path d="M0 0 L0 70 L18 54 L30 82 L42 76 L30 50 L52 50 Z" fill="#fff" stroke="#241726" strokeWidth="5" strokeLinejoin="round" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

export const ToitShort: React.FC = () => {
  const f = useCurrentFrame();
  const flash = f >= FLASH_AT && f < FLASH_AT + 4 ? [1, 0.75, 0.45, 0.2][f - FLASH_AT] : 0;
  return (
    <AbsoluteFill style={{ background: "#f0c090" }}>
      <ThreeCanvas width={1080} height={1920} {...(dpr() ? { dpr: dpr() } : {})} shadows gl={{ antialias: false, stencil: false, toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.2, far: 1500 }}>
        <Inner />
      </ThreeCanvas>
      {flash > 0 && <AbsoluteFill style={{ background: "#fff", opacity: flash }} />}
      <Subscribe f={f} />
    </AbsoluteFill>
  );
};
