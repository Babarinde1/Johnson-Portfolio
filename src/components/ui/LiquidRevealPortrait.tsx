import {
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";

interface LiquidRevealPortraitProps {
  src: string;
  alt: string;
}

interface FluidDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  wobble: number;
}

export default function LiquidRevealPortrait({
  src,
  alt,
}: LiquidRevealPortraitProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dropsRef = useRef<FluidDrop[]>([]);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const wakeRef = useRef<() => void>(() => {});
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const monoBuf = document.createElement("canvas");
    const mctx = monoBuf.getContext("2d");
    const maskBuf = document.createElement("canvas");
    const kctx = maskBuf.getContext("2d");
    const revealBuf = document.createElement("canvas");
    const rctx = revealBuf.getContext("2d");
    if (!mctx || !kctx || !rctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;

    let rafId = 0;
    let width = 360;
    let height = 440;
    let dpr = 1;
    let lastTime = performance.now();
    let loadedImg: HTMLImageElement | null = null;
    let inView = true;

    const drawCoverImage = (
      target: CanvasRenderingContext2D,
      img: HTMLImageElement,
      w: number,
      h: number,
      grayscale: boolean,
    ) => {
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (w - dw) / 2;
      const dy = (h - dh) / 2;

      target.save();
      if (grayscale) {
        target.filter = "grayscale(100%) contrast(1.12) brightness(0.95)";
      }
      target.drawImage(img, dx, dy, dw, dh);
      target.restore();

      if (grayscale) {
        // Subtle editorial dark vignette on the unrevealed monochrome print layer
        const grad = target.createRadialGradient(
          w * 0.5,
          h * 0.42,
          w * 0.16,
          w * 0.5,
          h * 0.5,
          Math.max(w, h) * 0.72,
        );
        grad.addColorStop(0, "rgba(17, 17, 20, 0.04)");
        grad.addColorStop(1, "rgba(17, 17, 20, 0.36)");
        target.fillStyle = grad;
        target.fillRect(0, 0, w, h);
      }
    };

    const paintMonoBuffer = () => {
      if (!loadedImg || loadedImg.naturalWidth === 0) return;
      mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mctx.clearRect(0, 0, width, height);
      drawCoverImage(mctx, loadedImg, width, height, true);
    };

    const syncSize = () => {
      const rect = host.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(120, rect.width);
      height = Math.max(120, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      monoBuf.width = canvas.width;
      monoBuf.height = canvas.height;
      maskBuf.width = canvas.width;
      maskBuf.height = canvas.height;
      revealBuf.width = canvas.width;
      revealBuf.height = canvas.height;
      paintMonoBuffer();
    };

    const spawnIntroSweep = () => {
      if (reducedMotion) return;
      for (let i = 0; i < 6; i++) {
        dropsRef.current.push({
          x: width * (0.3 + i * 0.08),
          y: height * (0.42 + Math.sin(i * 1.1) * 0.09),
          vx: (Math.random() - 0.5) * 20,
          vy: (Math.random() - 0.5) * 16,
          radius: 16,
          maxRadius: 48 + Math.random() * 18,
          life: 0,
          maxLife: 1.55 + i * 0.08,
          wobble: Math.random() * Math.PI * 2,
        });
      }
      wake();
    };

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (!loadedImg || loadedImg.naturalWidth === 0) {
        rafId = 0;
        return;
      }

      if (reducedMotion) {
        drawCoverImage(ctx, loadedImg, width, height, false);
        rafId = 0;
        return;
      }

      // 1. Draw base monochrome editorial portrait
      ctx.drawImage(monoBuf, 0, 0, width, height);

      // 2. Update & prune fluid droplets (expands organically on drop, dries smoothly behind cursor)
      const drops = dropsRef.current;
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.life += dt;
        if (d.life >= d.maxLife) {
          drops.splice(i, 1);
          continue;
        }
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vx *= Math.exp(-dt * 3.5);
        d.vy *= Math.exp(-dt * 3.5);
        const progress = d.life / d.maxLife;
        // Fast bloom in first 18% of lifetime, then steady dry-out shrink
        if (progress < 0.18) {
          const bloom = 1 - Math.pow(1 - progress / 0.18, 2);
          d.radius = d.maxRadius * (0.35 + 0.65 * bloom);
        } else {
          const dry = (progress - 0.18) / 0.82;
          d.radius = d.maxRadius * Math.max(0.02, 1 - Math.pow(dry, 1.35));
        }
      }

      if (drops.length > 0) {
        // 3. Paint viscous liquid mask
        kctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        kctx.clearRect(0, 0, width, height);

        for (let i = 0; i < drops.length; i++) {
          const d = drops[i];
          const progress = d.life / d.maxLife;
          const alpha =
            progress < 0.7 ? 1 : Math.max(0, 1 - (progress - 0.7) / 0.3);
          const rx =
            d.radius * (1 + Math.sin(now * 0.005 + d.wobble) * 0.08);
          const grad = kctx.createRadialGradient(
            d.x,
            d.y,
            rx * 0.28,
            d.x,
            d.y,
            rx,
          );
          grad.addColorStop(0, `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.72, `rgba(255, 255, 255, ${(alpha * 0.92).toFixed(3)})`);
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");
          kctx.fillStyle = grad;
          kctx.beginPath();
          kctx.arc(d.x, d.y, rx, 0, Math.PI * 2);
          kctx.fill();
        }

        // 4. Composite full-color layer clipped to fluid trail mask
        rctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        rctx.globalCompositeOperation = "source-over";
        rctx.clearRect(0, 0, width, height);
        drawCoverImage(rctx, loadedImg, width, height, false);
        rctx.globalCompositeOperation = "destination-in";
        rctx.drawImage(maskBuf, 0, 0, width, height);
        rctx.globalCompositeOperation = "source-over";

        ctx.drawImage(revealBuf, 0, 0, width, height);

        // 5. Subtle liquid meniscus rim glow on fresh droplets
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let i = Math.max(0, drops.length - 18); i < drops.length; i++) {
          const d = drops[i];
          const progress = d.life / d.maxLife;
          if (progress > 0.55) continue;
          const rimAlpha = (1 - progress / 0.55) * 0.22;
          const rim = ctx.createRadialGradient(
            d.x,
            d.y,
            d.radius * 0.72,
            d.x,
            d.y,
            d.radius * 1.04,
          );
          rim.addColorStop(0, "rgba(255, 255, 255, 0)");
          rim.addColorStop(0.65, `rgba(255, 92, 92, ${rimAlpha.toFixed(3)})`);
          rim.addColorStop(0.85, `rgba(220, 230, 255, ${(rimAlpha * 0.85).toFixed(3)})`);
          rim.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.fillStyle = rim;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.radius * 1.04, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (drops.length > 0 && inView && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        rafId = 0;
      }
    };

    const wake = () => {
      if (!rafId && !reducedMotion && inView) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };
    wakeRef.current = wake;

    const ro = new ResizeObserver(() => {
      syncSize();
      renderFrame(performance.now());
    });
    ro.observe(host);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (inView && dropsRef.current.length > 0 && !rafId && !reducedMotion) {
          wake();
        }
      },
      { threshold: 0.05 },
    );
    io.observe(host);

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      loadedImg = img;
      setImgFailed(false);
      syncSize();
      spawnIntroSweep();
      renderFrame(performance.now());
    };
    img.onerror = () => {
      setImgFailed(true);
    };
    img.src = src;

    const onMotionChange = () => {
      reducedMotion = motionQuery.matches;
      if (reducedMotion) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        dropsRef.current = [];
      }
      renderFrame(performance.now());
    };
    motionQuery.addEventListener("change", onMotionChange);

    syncSize();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, [src]);

  const addDropsAlong = (x: number, y: number, splash = false) => {
    const prev = lastPointerRef.current;
    const dist = prev ? Math.hypot(x - prev.x, y - prev.y) : 0;
    const steps = splash ? 1 : Math.max(1, Math.min(5, Math.floor(dist / 14)));

    for (let s = 0; s < steps; s++) {
      const t = (s + 1) / steps;
      const px = prev && !splash ? prev.x + (x - prev.x) * t : x;
      const py = prev && !splash ? prev.y + (y - prev.y) * t : y;
      const vx = prev ? Math.max(-90, Math.min(90, (x - prev.x) * 2.2)) : 0;
      const vy = prev ? Math.max(-90, Math.min(90, (y - prev.y) * 2.2)) : 0;

      dropsRef.current.push({
        x: px + (Math.random() - 0.5) * 8,
        y: py + (Math.random() - 0.5) * 8,
        vx: vx + (Math.random() - 0.5) * 24,
        vy: vy + (Math.random() - 0.5) * 24,
        radius: splash ? 24 : 18,
        maxRadius: (splash ? 76 : 46) + Math.random() * 20,
        life: 0,
        maxLife: splash ? 1.85 : 1.35 + Math.random() * 0.25,
        wobble: Math.random() * Math.PI * 2,
      });
    }

    if (dropsRef.current.length > 90) {
      dropsRef.current.splice(0, dropsRef.current.length - 90);
    }

    lastPointerRef.current = { x, y };
    wakeRef.current();
  };

  const handlePointer = (
    e: ReactPointerEvent<HTMLDivElement>,
    splash = false,
  ) => {
    const rect = hostRef.current?.getBoundingClientRect();
    if (!rect) return;
    addDropsAlong(e.clientX - rect.left, e.clientY - rect.top, splash);
  };

  return (
    <div
      ref={hostRef}
      className="portrait-placeholder portrait-photo portrait-liquid"
      role="img"
      aria-label={alt}
      onPointerEnter={(e) => {
        lastPointerRef.current = null;
        handlePointer(e, false);
      }}
      onPointerMove={(e) => handlePointer(e, false)}
      onPointerDown={(e) => handlePointer(e, true)}
      onPointerLeave={() => {
        lastPointerRef.current = null;
      }}
    >
      {imgFailed ? (
        <div className="portrait-placeholder__initials">JP</div>
      ) : (
        <canvas
          ref={canvasRef}
          className="portrait-liquid__canvas"
          aria-hidden="true"
        />
      )}
      <span className="portrait-liquid__badge" aria-hidden="true">
        MOVE OR TAP TO REVEAL
      </span>
    </div>
  );
}
