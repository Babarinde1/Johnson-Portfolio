import { type MutableRefObject, useEffect, useRef, useState } from "react";

export interface LensPointerState {
  active: boolean;
  /** Normalized horizontal coordinate [0..1] across lockup box */
  x: number;
  /** Normalized vertical coordinate [0..1] across lockup box */
  y: number;
}

interface LiquidLensLogoProps {
  pointerRef: MutableRefObject<LensPointerState>;
}

const SPECTRAL_BANDS: { offset: number; color: string; alpha: number }[] = [
  { offset: -2.2, color: "#ff2d2d", alpha: 0.34 },
  { offset: -1.1, color: "#ff7a3c", alpha: 0.22 },
  { offset: 0.9, color: "#5be7ff", alpha: 0.24 },
  { offset: 2.0, color: "#4d7cff", alpha: 0.3 },
];

function drawOrbitalMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
) {
  const s = size / 32;
  ctx.save();
  ctx.translate(cx - 16 * s, cy - 16 * s);
  ctx.scale(s, s);

  // Core dot
  ctx.fillStyle = "#111114";
  ctx.beginPath();
  ctx.arc(16, 16, 6, 0, Math.PI * 2);
  ctx.fill();

  // Tilted orbital ellipse
  ctx.save();
  ctx.translate(16, 16);
  ctx.rotate((-24 * Math.PI) / 180);
  ctx.strokeStyle = "#111114";
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Crimson accent satellite
  ctx.fillStyle = "#e62020";
  ctx.beginPath();
  ctx.arc(27.5, 10.5, 2.75, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSquaredLensPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  squareness: number,
) {
  const w = rx * 2;
  const h = ry * 2;
  const r = Math.max(4, Math.min(rx, ry) * (1 - squareness * 0.56));
  const x = cx - rx;
  const y = cy - ry;

  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

export default function LiquidLensLogo({ pointerRef }: LiquidLensLogoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setFallback(true);
      return;
    }

    const fullBuf = document.createElement("canvas");
    const fctx = fullBuf.getContext("2d");
    const symBuf = document.createElement("canvas");
    const sctx = symBuf.getContext("2d");
    const tintBuf = document.createElement("canvas");
    const tctx = tintBuf.getContext("2d");
    if (!fctx || !sctx || !tctx) {
      setFallback(true);
      return;
    }

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;

    let rafId = 0;
    let width = 204;
    let height = 44;
    let dpr = 1;
    const startTime = performance.now();
    let lastFrameTime = startTime;
    let hoverMix = 0;
    let smoothPx = 0.5;
    let smoothPy = 0.5;
    let lockupFontSize = 18;
    const padX = 10;
    const padY = 6;

    const paintMasterBuffers = () => {
      const parent = canvas.parentElement;
      const rect = parent?.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const innerW = rect ? Math.max(150, rect.width) : 184;
      const innerH = rect ? Math.max(28, rect.height) : 32;
      width = innerW + padX * 2;
      height = innerH + padY * 2;

      if (parent) {
        const cs = getComputedStyle(parent);
        lockupFontSize = parseFloat(cs.fontSize) || 18;
      }

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      fullBuf.width = canvas.width;
      fullBuf.height = canvas.height;
      symBuf.width = canvas.width;
      symBuf.height = canvas.height;
      tintBuf.width = canvas.width;
      tintBuf.height = canvas.height;

      const markSize = Math.round(lockupFontSize * 1.56);
      const markCenterX = padX + markSize / 2;
      const centerY = height / 2;
      const gap = 12;

      // Full lockup buffer (Mark + Syne "Johnson Pedia")
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fctx.clearRect(0, 0, width, height);
      drawOrbitalMark(fctx, markCenterX, centerY, markSize);

      fctx.fillStyle = "#111114";
      fctx.font = `800 ${lockupFontSize}px "Syne", "Plus Jakarta Sans", system-ui, sans-serif`;
      fctx.textBaseline = "middle";
      fctx.textAlign = "left";
      if ("letterSpacing" in fctx) {
        (fctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
          "-0.03em";
      }
      fctx.fillText("Johnson Pedia", padX + markSize + gap, centerY + 0.5);

      // Symbol-only centered buffer for Shot 1
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sctx.clearRect(0, 0, width, height);
      drawOrbitalMark(sctx, width / 2, centerY, markSize * 1.18);
    };

    const drawChromaticSource = (
      source: HTMLCanvasElement,
      cx: number,
      cy: number,
      rx: number,
      ry: number,
      squareness: number,
      bulge: number,
      chromaStrength: number,
      rippleAmp: number,
      t: number,
    ) => {
      ctx.save();
      drawSquaredLensPath(ctx, cx, cy, rx, ry, squareness);
      ctx.clip();

      // Refracted & magnified interior slices for curved lens distortion
      const sliceCount = 16;
      const left = Math.max(0, cx - rx);
      const sliceW = Math.min(width, cx + rx) - left;
      const step = sliceW / sliceCount;

      if (step > 0.5) {
        for (let i = 0; i < sliceCount; i++) {
          const sx = left + i * step;
          const normX = (sx + step * 0.5 - cx) / Math.max(1, rx);
          const dome = Math.sqrt(Math.max(0, 1 - normX * normX));
          const mag = 1 + bulge * dome * 0.34;
          const rimRipple =
            rippleAmp * Math.sin(normX * 7.5 - t * 13) * (1 - dome * 0.6);
          const edgeBend = normX * bulge * 4.5 * (1 - dome * 0.4);

          const srcCenter = sx + step * 0.5;
          const srcSpan = step / mag;
          const srcX = Math.max(0, srcCenter - srcSpan * 0.5 - edgeBend * 0.25);

          ctx.drawImage(
            fullBuf === source ? fullBuf : symBuf,
            srcX * dpr,
            0,
            Math.max(1, srcSpan * dpr),
            height * dpr,
            sx - 0.5,
            rimRipple - (bulge * dome * 4),
            step + 1.2,
            height + bulge * dome * 8,
          );
        }
      }

      // 12-wavelength inspired optical dispersion fringes at lens rim
      if (chromaStrength > 0.02) {
        for (const band of SPECTRAL_BANDS) {
          tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          tctx.clearRect(0, 0, width, height);
          tctx.drawImage(source, 0, 0, width, height);
          tctx.globalCompositeOperation = "source-in";
          tctx.fillStyle = band.color;
          tctx.fillRect(0, 0, width, height);
          tctx.globalCompositeOperation = "source-over";

          ctx.save();
          ctx.globalAlpha = band.alpha * chromaStrength;
          ctx.drawImage(
            tintBuf,
            0,
            0,
            width * dpr,
            height * dpr,
            band.offset * chromaStrength,
            band.offset * 0.24 * chromaStrength,
            width,
            height,
          );
          ctx.restore();
        }
      }

      // Studio glass soft interior wash + caustic rim sheen
      const glassWash = ctx.createLinearGradient(
        cx - rx * 0.4,
        cy - ry,
        cx + rx * 0.4,
        cy + ry,
      );
      glassWash.addColorStop(0, "rgba(255, 255, 255, 0.48)");
      glassWash.addColorStop(0.28, "rgba(220, 230, 255, 0.14)");
      glassWash.addColorStop(0.75, "rgba(230, 32, 32, 0.06)");
      glassWash.addColorStop(1, "rgba(255, 255, 255, 0.24)");
      ctx.fillStyle = glassWash;
      ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);

      // Specular highlight bar along upper curved dome
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.55 + chromaStrength * 0.25).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - rx * 0.62, cy - ry + 2.5);
      ctx.quadraticCurveTo(cx, cy - ry + 0.5, cx + rx * 0.62, cy - ry + 2.5);
      ctx.stroke();

      ctx.restore();

      // Subtle rim chromatic outline
      ctx.save();
      drawSquaredLensPath(ctx, cx, cy, rx, ry, squareness);
      const rimGrad = ctx.createLinearGradient(cx - rx, cy, cx + rx, cy);
      rimGrad.addColorStop(0, `rgba(230, 32, 32, ${(0.45 * chromaStrength).toFixed(2)})`);
      rimGrad.addColorStop(0.5, `rgba(255, 255, 255, ${(0.72 * chromaStrength).toFixed(2)})`);
      rimGrad.addColorStop(1, `rgba(77, 124, 255, ${(0.45 * chromaStrength).toFixed(2)})`);
      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.restore();
    };

    const render = (now: number) => {
      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;
      const elapsed = (now - startTime) / 1000;

      const ptr = pointerRef.current;
      const targetHover = !reducedMotion && ptr.active ? 1 : 0;
      hoverMix += (targetHover - hoverMix) * (1 - Math.exp(-dt * 11));
      smoothPx += (ptr.x - smoothPx) * (1 - Math.exp(-dt * 14));
      smoothPy += (ptr.y - smoothPy) * (1 - Math.exp(-dt * 14));

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (reducedMotion) {
        ctx.drawImage(fullBuf, 0, 0, width, height);
        rafId = 0;
        return;
      }

      // Sequence duration: Shot 1 (0..1.35s) + Shot 2 (1.35..2.9s), then crisp settled + interactive hover lens
      const shot1End = 1.35;
      const shot2End = 2.95;

      if (elapsed < shot1End) {
        // SHOT 1: Round bubble over symbol -> squares off with chromatic edge smear -> drops cleanly
        const p = elapsed / shot1End;
        const grow = Math.min(1, p / 0.35);
        const easeGrow = 1 - Math.pow(1 - grow, 3);
        const dropOut = p > 0.72 ? (p - 0.72) / 0.28 : 0;
        const squareness = Math.max(0, Math.min(1, (p - 0.28) / 0.42));

        const symAlpha = (1 - dropOut) * Math.min(1, p * 4);
        ctx.save();
        ctx.globalAlpha = symAlpha;
        ctx.translate(0, dropOut * 14);
        ctx.drawImage(symBuf, 0, 0, width, height);
        drawChromaticSource(
          symBuf,
          width / 2,
          height / 2,
          12 + easeGrow * 16 + squareness * 6,
          12 + easeGrow * 7,
          squareness,
          0.95 * (1 - dropOut * 0.4),
          0.92 * (1 - dropOut * 0.3),
          1.2,
          elapsed,
        );
        ctx.restore();
      } else if (elapsed < shot2End) {
        // SHOT 2: Small orb widens into low wide lens across wordmark, ripples rim, settles flat
        const p = (elapsed - shot1End) / (shot2End - shot1End);
        const widen = Math.min(1, p / 0.58);
        const easeWiden = 1 - Math.pow(1 - widen, 3);
        const settle = p > 0.65 ? (p - 0.65) / 0.35 : 0;
        const easeSettle = 1 - Math.pow(1 - settle, 2);

        // Reveal crisp wordmark smoothly beneath lens
        ctx.save();
        ctx.globalAlpha = Math.min(1, p * 2.2);
        ctx.drawImage(fullBuf, 0, 0, width, height);
        ctx.restore();

        const lensStrength = 1 - easeSettle;
        if (lensStrength > 0.02) {
          const rx = 14 + easeWiden * (width * 0.5 - 12);
          const ry = 13 + Math.sin(p * Math.PI) * 6;
          drawChromaticSource(
            fullBuf,
            width * (0.28 + easeWiden * 0.22),
            height / 2,
            rx,
            ry,
            0.78,
            lensStrength * 1.15,
            lensStrength * 0.95,
            lensStrength * 2.2,
            elapsed,
          );
        }
      } else {
        // Settled crisp logo + live cursor-following liquid optical lens on hover
        ctx.drawImage(fullBuf, 0, 0, width, height);

        if (hoverMix > 0.015) {
          const lx = padX + smoothPx * (width - padX * 2);
          const ly = padY + smoothPy * (height - padY * 2);
          const rx = 28 + hoverMix * 16;
          const ry = 14 + hoverMix * 4;
          drawChromaticSource(
            fullBuf,
            lx,
            ly,
            rx,
            ry,
            0.55,
            hoverMix * 0.9,
            hoverMix * 0.85,
            hoverMix * 1.1,
            elapsed,
          );
        }
      }

      const stillInIntro = elapsed < shot2End + 0.05;
      const interacting = ptr.active || hoverMix > 0.015;
      if ((stillInIntro || interacting) && !document.hidden) {
        rafId = requestAnimationFrame(render);
      } else {
        rafId = 0;
      }
    };

    const wake = () => {
      if (!rafId && !reducedMotion) {
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(render);
      }
    };

    const parent = canvas.parentElement;
    const onWake = () => wake();
    parent?.addEventListener("pointerenter", onWake);
    parent?.addEventListener("pointermove", onWake);
    parent?.addEventListener("pointerleave", onWake);
    parent?.addEventListener("focus", onWake);

    const ro = new ResizeObserver(() => {
      paintMasterBuffers();
      render(performance.now());
    });
    if (parent) ro.observe(parent);

    paintMasterBuffers();
    document.fonts?.ready.then(() => {
      paintMasterBuffers();
      render(performance.now());
    });

    const onMotionChange = () => {
      reducedMotion = motionQuery.matches;
      if (reducedMotion) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      render(performance.now());
    };
    motionQuery.addEventListener("change", onMotionChange);

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
      parent?.removeEventListener("pointerenter", onWake);
      parent?.removeEventListener("pointermove", onWake);
      parent?.removeEventListener("pointerleave", onWake);
      parent?.removeEventListener("focus", onWake);
    };
  }, [pointerRef]);

  if (fallback) return null;

  return (
    <canvas
      ref={canvasRef}
      className="wordmark__lens-canvas"
      aria-hidden="true"
    />
  );
}
