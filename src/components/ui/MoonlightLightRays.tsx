import { useEffect, useRef } from "react";

export interface MoonlightLightRaysProps {
  lightColor?: string;
  farColor?: string;
  intensity?: number;
  aimAngle?: number;
  spread?: number;
  reach?: number;
  leadShafts?: number;
  fillerShafts?: number;
  shaftDensity?: number;
  haze?: number;
  sourceGlow?: number;
  dust?: number;
  sway?: number;
  animationSpeed?: number;
  playing?: boolean;
  pointerResponse?: boolean;
  className?: string;
}

interface ShaftSpec {
  offsetNorm: number;
  widthFactor: number;
  reachFactor: number;
  isLead: boolean;
  phase: number;
  speed: number;
  baseWeight: number;
}

interface DustMote {
  angleNorm: number;
  distNorm: number;
  radius: number;
  driftX: number;
  driftY: number;
  phase: number;
  speed: number;
  alpha: number;
}

function parseHexRgb(hex: string, fallback: [number, number, number]): [number, number, number] {
  const clean = hex.trim().replace(/^#/, "");
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
      return [r, g, b];
    }
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
      return [r, g, b];
    }
  }
  return fallback;
}

function rgba(rgb: [number, number, number], a: number): string {
  const clamped = Math.max(0, Math.min(1, a));
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${clamped.toFixed(4)})`;
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  const k = Math.max(0, Math.min(1, t));
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k),
  ];
}

function seeded(index: number, salt: number): number {
  const x = Math.sin((index + 1) * 127.1 + salt * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function buildShafts(density: number): ShaftSpec[] {
  const count = Math.max(4, Math.min(48, Math.round(density)));
  const list: ShaftSpec[] = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
    const jitter = (seeded(i, 1) - 0.5) * (1.8 / count);
    const offsetNorm = Math.max(-1.1, Math.min(1.1, t + jitter));
    const isLead = i % 3 === 1 || seeded(i, 2) > 0.62;
    list.push({
      offsetNorm,
      widthFactor: isLead
        ? 0.085 + seeded(i, 3) * 0.07
        : 0.038 + seeded(i, 4) * 0.036,
      reachFactor: 0.72 + seeded(i, 5) * 0.4,
      isLead,
      phase: seeded(i, 6) * Math.PI * 2,
      speed: 0.35 + seeded(i, 7) * 0.55,
      baseWeight: 0.62 + seeded(i, 8) * 0.38,
    });
  }
  return list;
}

function buildDust(count = 34): DustMote[] {
  const motes: DustMote[] = [];
  for (let i = 0; i < count; i++) {
    motes.push({
      angleNorm: (seeded(i, 11) - 0.5) * 2.1,
      distNorm: 0.08 + seeded(i, 12) * 0.96,
      radius: 0.8 + seeded(i, 13) * 1.9,
      driftX: (seeded(i, 14) - 0.5) * 0.018,
      driftY: 0.02 + seeded(i, 15) * 0.035,
      phase: seeded(i, 16) * Math.PI * 2,
      speed: 0.6 + seeded(i, 17) * 1.4,
      alpha: 0.35 + seeded(i, 18) * 0.65,
    });
  }
  return motes;
}

export default function MoonlightLightRays({
  lightColor = "#dce6ff",
  farColor = "#9db2e6",
  intensity = 1,
  aimAngle = 27,
  spread = 0.36,
  reach = 1.2,
  leadShafts = 1.7,
  fillerShafts = 0.5,
  shaftDensity = 22,
  haze = 0.75,
  sourceGlow = 0.9,
  dust = 0.25,
  sway = 1.5,
  animationSpeed = 1,
  playing = true,
  pointerResponse = true,
  className = "",
}: MoonlightLightRaysProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const configRef = useRef({
    lightColor,
    farColor,
    intensity,
    aimAngle,
    spread,
    reach,
    leadShafts,
    fillerShafts,
    shaftDensity,
    haze,
    sourceGlow,
    dust,
    sway,
    animationSpeed,
    playing,
    pointerResponse,
  });

  configRef.current = {
    lightColor,
    farColor,
    intensity,
    aimAngle,
    spread,
    reach,
    leadShafts,
    fillerShafts,
    shaftDensity,
    haze,
    sourceGlow,
    dust,
    sway,
    animationSpeed,
    playing,
    pointerResponse,
  };

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 1;
    let height = 1;
    let dpr = 1;
    let rafId = 0;
    let inView = true;
    let lastTimestamp = performance.now();
    let elapsed = 0;
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    let cachedDensity = configRef.current.shaftDensity;
    let shafts = buildShafts(cachedDensity);
    const dustMotes = buildDust(34);

    const drawFrame = (dt: number) => {
      const cfg = configRef.current;
      if (cfg.shaftDensity !== cachedDensity) {
        cachedDensity = cfg.shaftDensity;
        shafts = buildShafts(cachedDensity);
      }

      const shouldAnimate = cfg.playing && !motionQuery.matches;
      if (shouldAnimate) {
        elapsed += dt * cfg.animationSpeed;
      }

      if (cfg.pointerResponse && !motionQuery.matches) {
        const k = 1 - Math.exp(-dt * 6.5);
        pointer.x += (pointer.targetX - pointer.x) * k;
        pointer.y += (pointer.targetY - pointer.y) * k;
      } else {
        pointer.x = 0;
        pointer.y = 0;
      }

      const t = motionQuery.matches ? 0 : elapsed;
      const lightRgb = parseHexRgb(cfg.lightColor, [220, 230, 255]);
      const farRgb = parseHexRgb(cfg.farColor, [157, 178, 230]);
      const midRgb = mixRgb(lightRgb, farRgb, 0.5);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (cfg.intensity <= 0) return;

      const scaleUnit = Math.max(height, Math.min(width * 0.52, height * 1.45));
      const reachPx = scaleUnit * Math.max(0.25, cfg.reach) * 1.15;

      // Origin just outside the upper-right frame edge so 27deg rays sweep down-left across the black canvas
      const ox = width * 0.78 + pointer.x * width * 0.06;
      const oy = -Math.max(36, height * 0.16) + pointer.y * height * 0.03;

      const swayDeg =
        cfg.sway *
        (0.68 * Math.sin(t * 0.52) + 0.32 * Math.sin(t * 0.23 + 1.4));
      const pointerTiltDeg = pointer.x * 3.4;
      const totalAngleRad = ((cfg.aimAngle + swayDeg + pointerTiltDeg) * Math.PI) / 180;
      // Rotate angle in canvas space (+Y is down; positive totalAngleRad tilts beam down-left)
      const beamRotation = totalAngleRad;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // 1. Source glow just outside the top edge
      if (cfg.sourceGlow > 0) {
        const glowRadius = reachPx * 0.62;
        const sourceGrad = ctx.createRadialGradient(ox, oy, 0, ox, oy, glowRadius);
        sourceGrad.addColorStop(
          0,
          rgba(lightRgb, 0.32 * cfg.sourceGlow * cfg.intensity),
        );
        sourceGrad.addColorStop(
          0.32,
          rgba(midRgb, 0.15 * cfg.sourceGlow * cfg.intensity),
        );
        sourceGrad.addColorStop(
          0.7,
          rgba(farRgb, 0.045 * cfg.sourceGlow * cfg.intensity),
        );
        sourceGrad.addColorStop(1, rgba(farRgb, 0));
        ctx.fillStyle = sourceGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Volumetric atmospheric haze cone
      if (cfg.haze > 0) {
        const hazeBreath = 0.92 + 0.08 * Math.sin(t * 0.38);
        const hazeWidth = reachPx * Math.tan(Math.max(0.12, cfg.spread) * 1.45);
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(beamRotation);
        ctx.scale(hazeWidth, reachPx);
        const hazeGrad = ctx.createRadialGradient(0, 0.36, 0.02, 0, 0.45, 0.58);
        hazeGrad.addColorStop(
          0,
          rgba(lightRgb, 0.24 * cfg.haze * cfg.intensity * hazeBreath),
        );
        hazeGrad.addColorStop(
          0.42,
          rgba(midRgb, 0.14 * cfg.haze * cfg.intensity * hazeBreath),
        );
        hazeGrad.addColorStop(
          0.78,
          rgba(farRgb, 0.05 * cfg.haze * cfg.intensity * hazeBreath),
        );
        hazeGrad.addColorStop(1, rgba(farRgb, 0));
        ctx.fillStyle = hazeGrad;
        ctx.beginPath();
        ctx.arc(0, 0.45, 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Lead & filler volumetric shafts
      const spreadRad = Math.max(0.06, cfg.spread);
      for (let i = 0; i < shafts.length; i++) {
        const s = shafts[i];
        const strength = s.isLead ? cfg.leadShafts : cfg.fillerShafts;
        if (strength <= 0) continue;

        const angularOffset = s.offsetNorm * spreadRad * 1.28;
        const coneWeight = Math.exp(-Math.pow(s.offsetNorm, 2) * 1.15);
        const pulse = 0.62 + 0.38 * Math.sin(t * s.speed + s.phase);
        const alphaScale =
          (s.isLead ? 0.095 : 0.055) *
          strength *
          s.baseWeight *
          coneWeight *
          pulse *
          cfg.intensity;

        if (alphaScale < 0.002) continue;

        const rayLen = reachPx * s.reachFactor;
        const rayHalfWidth = rayLen * s.widthFactor * (0.85 + cfg.spread);

        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(beamRotation + angularOffset);
        ctx.scale(rayHalfWidth, rayLen);

        const rayGrad = ctx.createRadialGradient(0, 0.28, 0.01, 0, 0.48, 0.54);
        rayGrad.addColorStop(0, rgba(lightRgb, alphaScale * 1.25));
        rayGrad.addColorStop(0.45, rgba(midRgb, alphaScale * 0.72));
        rayGrad.addColorStop(0.8, rgba(farRgb, alphaScale * 0.24));
        rayGrad.addColorStop(1, rgba(farRgb, 0));

        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.arc(0, 0.48, 0.54, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. Illuminated floating dust motes inside the cone
      if (cfg.dust > 0) {
        for (let i = 0; i < dustMotes.length; i++) {
          const m = dustMotes[i];
          const progress = (m.distNorm + t * m.driftY) % 1.05;
          const dist = Math.max(0.06, progress) * reachPx * 0.92;
          const angle =
            beamRotation +
            (m.angleNorm + Math.sin(t * 0.45 + m.phase) * 0.08) * spreadRad * 1.15;

          // Canvas rotation convention (+beamRotation tilts toward -X, +Y)
          const dx = ox - Math.sin(angle) * dist + t * m.driftX * width * 0.15;
          const dy = oy + Math.cos(angle) * dist;

          if (dx < -4 || dx > width + 4 || dy < -4 || dy > height + 4) continue;

          const coneMask = Math.exp(-Math.pow(m.angleNorm, 2) * 1.35);
          const distMask = Math.sin(Math.min(1, progress) * Math.PI);
          const twinkle = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * m.speed + m.phase));
          const moteAlpha =
            m.alpha * coneMask * distMask * twinkle * cfg.dust * cfg.intensity * 0.72;

          if (moteAlpha <= 0.01) continue;

          const moteColor = mixRgb(lightRgb, farRgb, progress * 0.7);
          const r = m.radius;
          const moteGrad = ctx.createRadialGradient(dx, dy, 0, dx, dy, r * 2.4);
          moteGrad.addColorStop(0, rgba(moteColor, moteAlpha));
          moteGrad.addColorStop(0.45, rgba(moteColor, moteAlpha * 0.35));
          moteGrad.addColorStop(1, rgba(moteColor, 0));
          ctx.fillStyle = moteGrad;
          ctx.beginPath();
          ctx.arc(dx, dy, r * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      drawFrame(0);
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
      lastTimestamp = now;
      drawFrame(dt);
      if (
        configRef.current.playing &&
        !motionQuery.matches &&
        inView &&
        !document.hidden
      ) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const syncLoop = () => {
      const shouldRun =
        configRef.current.playing &&
        !motionQuery.matches &&
        inView &&
        !document.hidden;
      if (shouldRun && !rafId) {
        lastTimestamp = performance.now();
        rafId = requestAnimationFrame(tick);
      } else if (!shouldRun && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        drawFrame(0);
      } else if (motionQuery.matches) {
        drawFrame(0);
      }
    };

    const interactionTarget = host.parentElement || host;
    const onPointerMove = (e: PointerEvent) => {
      if (!configRef.current.pointerResponse || motionQuery.matches) return;
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = 1 - ((e.clientY - rect.top) / rect.height) * 2;
      pointer.targetX = Math.max(-1, Math.min(1, nx));
      pointer.targetY = Math.max(-1, Math.min(1, ny));
    };

    const onPointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        syncLoop();
      },
      { threshold: 0.01 },
    );
    io.observe(host);

    interactionTarget.addEventListener("pointermove", onPointerMove, {
      passive: true,
    });
    interactionTarget.addEventListener("pointerleave", onPointerLeave, {
      passive: true,
    });
    document.addEventListener("visibilitychange", syncLoop);
    motionQuery.addEventListener("change", syncLoop);

    resize();
    syncLoop();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      interactionTarget.removeEventListener("pointermove", onPointerMove);
      interactionTarget.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", syncLoop);
      motionQuery.removeEventListener("change", syncLoop);
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className={`mlr-root ${className}`.trim()}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="mlr-canvas" />
    </div>
  );
}
