import {
  type CSSProperties,
  type RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { NavLink, useLocation } from "react-router-dom";
import { ArrowUpRight, Sparkles, X } from "lucide-react";
import MoonlightLightRays from "./MoonlightLightRays";

interface OrbitNavProps {
  open: boolean;
  onClose: () => void;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}

interface OrbitItem {
  to: string;
  label: string;
  code: string;
  orbitRatio: number;
  baseAngle: number;
  cta?: boolean;
}

const ORBIT_ITEMS: OrbitItem[] = [
  { to: "/", label: "Home", code: "01", orbitRatio: 0.44, baseAngle: -Math.PI * 0.5 },
  { to: "/projects", label: "Projects", code: "02", orbitRatio: 0.58, baseAngle: -Math.PI * 0.165 },
  { to: "/lab", label: "Lab", code: "03", orbitRatio: 0.72, baseAngle: Math.PI * 0.165 },
  { to: "/about", label: "About", code: "04", orbitRatio: 0.84, baseAngle: Math.PI * 0.5 },
  { to: "/resume", label: "Resume", code: "05", orbitRatio: 0.96, baseAngle: Math.PI * 0.835 },
  {
    to: "/contact",
    label: "Get in touch",
    code: "06",
    orbitRatio: 0.78,
    baseAngle: -Math.PI * 0.835,
    cta: true,
  },
];

const LANDSCAPE_SLOTS: { side: -1 | 1; row: -1 | 0 | 1; ringFactor: number }[] = [
  { side: -1, row: -1, ringFactor: 0.86 },
  { side: -1, row: 0, ringFactor: 0.64 },
  { side: -1, row: 1, ringFactor: 0.92 },
  { side: 1, row: -1, ringFactor: 0.92 },
  { side: 1, row: 0, ringFactor: 0.64 },
  { side: 1, row: 1, ringFactor: 0.86 },
];

interface StarPoint {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

function createStarfield(count = 48): StarPoint[] {
  const stars: StarPoint[] = [];
  for (let i = 0; i < count; i++) {
    const s1 = Math.sin((i + 1) * 127.1) * 43758.5453;
    const s2 = Math.sin((i + 1) * 311.7) * 43758.5453;
    const s3 = Math.sin((i + 1) * 74.7) * 43758.5453;
    stars.push({
      x: s1 - Math.floor(s1),
      y: s2 - Math.floor(s2),
      r: 0.6 + (s3 - Math.floor(s3)) * 1.4,
      phase: (i * 1.37) % (Math.PI * 2),
      speed: 0.7 + ((i * 0.43) % 1.4),
    });
  }
  return stars;
}

function isRouteActive(pathname: string, to: string): boolean {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

export default function OrbitNav({
  open,
  onClose,
  returnFocusRef,
}: OrbitNavProps) {
  const { pathname } = useLocation();
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const nodeRefs = useRef<(HTMLLIElement | null)[]>([]);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const hoveredIdxRef = useRef<number | null>(null);
  hoveredIdxRef.current = hoveredIdx;

  const stars = useMemo(() => createStarfield(48), []);

  useEffect(() => {
    setHoveredIdx(null);
  }, [open, pathname]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 40);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        returnFocusRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose, returnFocusRef]);

  useEffect(() => {
    if (!open) return;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    let rafId = 0;
    let width = 360;
    let height = 540;
    let dpr = 1;
    let driftTime = 0;
    let lastTs = performance.now();
    const pointerParallax = { x: 0, y: 0, tx: 0, ty: 0 };

    const syncSize = () => {
      const rect = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(240, rect.width);
      height = Math.max(180, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };

    const draw = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      const activeHover = hoveredIdxRef.current;
      if (!reducedMotion && activeHover === null) {
        driftTime += dt;
      }

      const pk = 1 - Math.exp(-dt * 8);
      pointerParallax.x += (pointerParallax.tx - pointerParallax.x) * pk;
      pointerParallax.y += (pointerParallax.ty - pointerParallax.y) * pk;

      const layoutMode: "landscape" | "arc" | "radial" =
        height < 430
          ? "landscape"
          : width < 600
            ? "arc"
            : "radial";

      const coreEl = coreRef.current;
      const coreHalf = coreEl ? (coreEl.offsetWidth || 44) * 0.5 : 22;

      const baseCx =
        layoutMode === "arc"
          ? Math.max(38, Math.min(64, width * 0.135))
          : width * 0.5;
      const baseCy = height * 0.5;
      const cx = baseCx + pointerParallax.x * 8;
      const cy = baseCy + pointerParallax.y * 6;

      if (coreEl) {
        coreEl.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 1. Subtle star-chart coordinate grid crosshairs aligned to solar core
      ctx.save();
      ctx.strokeStyle = "rgba(247, 245, 240, 0.055)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, 12);
      ctx.lineTo(cx, height - 12);
      ctx.moveTo(12, cy);
      ctx.lineTo(width - 12, cy);
      ctx.stroke();

      ctx.setLineDash([3, 7]);
      ctx.strokeStyle = "rgba(220, 230, 255, 0.045)";
      const diag = Math.max(width, height) * 0.52;
      ctx.beginPath();
      ctx.moveTo(cx - diag, cy - diag);
      ctx.lineTo(cx + diag, cy + diag);
      ctx.moveTo(cx + diag, cy - diag);
      ctx.lineTo(cx - diag, cy + diag);
      ctx.stroke();
      ctx.restore();

      // 2. Twinkling starfield
      const tSec = reducedMotion ? 0 : now / 1000;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const sx = s.x * width + pointerParallax.x * (4 + s.r * 2);
        const sy = s.y * height + pointerParallax.y * (4 + s.r * 2);
        const twinkle = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * s.speed + s.phase));
        ctx.fillStyle = `rgba(220, 230, 255, ${(twinkle * 0.55).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Position each waypoint cleanly across mobile portrait, landscape, and tablet star-chart layouts
      const outerPadX = width < 400 ? 12 : width < 680 ? 18 : 26;
      const outerPadY = height < 430 ? 12 : 22;

      for (let i = 0; i < ORBIT_ITEMS.length; i++) {
        const item = ORBIT_ITEMS[i];
        const nodeEl = nodeRefs.current[i];
        const nodeW = nodeEl ? nodeEl.offsetWidth || 128 : 128;
        const nodeH = nodeEl ? nodeEl.offsetHeight || 42 : 42;
        const halfW = nodeW * 0.5;
        const halfH = nodeH * 0.5;

        const isCurrent = isRouteActive(pathname, item.to);
        const isFocused = activeHover === i;

        let rawNx = cx;
        let rawNy = cy;
        let ringRx = 100;
        let ringRy = 100;

        if (layoutMode === "arc") {
          // Mobile portrait: sweeping concentric constellation arcs radiating right from the JP core
          const count = ORBIT_ITEMS.length;
          const topSafe = outerPadY + halfH + 4;
          const botSafe = Math.max(topSafe + 120, height - outerPadY - halfH - 4);
          const stepT = count > 1 ? i / (count - 1) : 0.5;
          const norm = stepT * 2 - 1; // -1 (top) .. 0 (mid) .. +1 (bottom)

          const gentleFloat = reducedMotion
            ? 0
            : Math.sin(driftTime * 0.9 + i * 1.15) * 4;
          rawNy = topSafe + stepT * (botSafe - topSafe) + gentleFloat * 0.45;

          const minSafeX = cx + coreHalf + 18 + halfW;
          const maxSafeX = width - outerPadX - halfW;
          const arcBulge = Math.sqrt(Math.max(0.18, 1 - norm * norm * 0.62));
          if (maxSafeX <= minSafeX) {
            rawNx = Math.min(maxSafeX, minSafeX);
          } else {
            const spanX = maxSafeX - minSafeX;
            rawNx =
              minSafeX +
              spanX * (0.24 + 0.72 * arcBulge) +
              gentleFloat * 0.9;
          }

          const nxClamped = Math.max(outerPadX + halfW, Math.min(maxSafeX, rawNx));
          const nyClamped = Math.max(topSafe, Math.min(botSafe, rawNy));
          const r = Math.hypot(nxClamped - cx, nyClamped - cy);
          ringRx = r;
          ringRy = r;
          rawNx = nxClamped;
          rawNy = nyClamped;
        } else if (layoutMode === "landscape") {
          // Compact landscape phone/short window: 3 left + 3 right orbital twins
          const slot = LANDSCAPE_SLOTS[i] || LANDSCAPE_SLOTS[0];
          const topY = outerPadY + halfH;
          const botY = Math.max(topY + 48, height - outerPadY - halfH);
          const rowY = slot.row === -1 ? topY : slot.row === 1 ? botY : cy;
          const gentleBob = reducedMotion
            ? 0
            : Math.sin(driftTime * 0.85 + i * 1.2) * 3.5;

          const minCoreClearX = coreHalf + 18 + halfW;
          const maxSpanX = Math.max(minCoreClearX, width * 0.5 - outerPadX - halfW);
          const pull = slot.row === 0 ? 0.96 : 0.72;
          const xDist = minCoreClearX + (maxSpanX - minCoreClearX) * pull;

          rawNx = cx + slot.side * xDist;
          rawNy = rowY + gentleBob;

          ringRx = Math.max(minCoreClearX, xDist * (slot.row === 0 ? 1 : 1.18));
          ringRy = Math.max(56, (botY - topY) * 0.5 * slot.ringFactor);
        } else {
          // Tablets & wide overlays: 6 dedicated 60-deg sectors with bounded harmonic breathing (zero collisions)
          const minClearX = coreHalf + halfW + 22;
          const minClearY = coreHalf + halfH + 22;
          const maxRx = Math.max(minClearX + 12, width * 0.5 - outerPadX - halfW);
          const maxRy = Math.max(minClearY + 12, height * 0.5 - outerPadY - halfH);

          const ratioT = (item.orbitRatio - 0.44) / 0.52;
          ringRx = minClearX + (maxRx - minClearX) * (0.28 + 0.72 * ratioT);
          ringRy = minClearY + (maxRy - minClearY) * (0.28 + 0.72 * ratioT);

          const swayAngle = reducedMotion
            ? 0
            : Math.sin(driftTime * 0.75 + i * 1.15) * 0.085;
          const angle = item.baseAngle + swayAngle;

          rawNx = cx + Math.cos(angle) * ringRx;
          rawNy = cy + Math.sin(angle) * ringRy;
        }

        const nx = Math.max(outerPadX + halfW, Math.min(width - outerPadX - halfW, rawNx));
        const ny = Math.max(outerPadY + halfH, Math.min(height - outerPadY - halfH, rawNy));

        // Draw matching orbital ring track
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, ringRx, ringRy, 0, 0, Math.PI * 2);
        if (isFocused) {
          ctx.strokeStyle = "rgba(255, 77, 77, 0.72)";
          ctx.lineWidth = 1.5;
          ctx.setLineDash([]);
        } else if (isCurrent) {
          ctx.strokeStyle = "rgba(230, 32, 32, 0.46)";
          ctx.lineWidth = 1.25;
          ctx.setLineDash([4, 4]);
        } else {
          ctx.strokeStyle = "rgba(220, 230, 255, 0.14)";
          ctx.lineWidth = 1;
          ctx.setLineDash(i % 2 === 0 ? [2, 6] : []);
        }
        ctx.stroke();
        ctx.restore();

        // Sight line from center star core to hovered/touched or active route planet
        if (isFocused || isCurrent) {
          ctx.save();
          const lineGrad = ctx.createLinearGradient(cx, cy, nx, ny);
          lineGrad.addColorStop(0, "rgba(230, 32, 32, 0.12)");
          lineGrad.addColorStop(
            1,
            isFocused ? "rgba(255, 92, 92, 0.85)" : "rgba(230, 32, 32, 0.42)",
          );
          ctx.strokeStyle = lineGrad;
          ctx.lineWidth = isFocused ? 1.6 : 1.1;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(nx, ny);
          ctx.stroke();
          ctx.restore();
        }

        if (nodeEl) {
          nodeEl.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
      }

      // 4. Central Star Core Aura
      ctx.save();
      const auraR = Math.max(36, coreHalf * 1.9);
      const coreGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, auraR);
      coreGlow.addColorStop(0, "rgba(230, 32, 32, 0.46)");
      coreGlow.addColorStop(0.55, "rgba(157, 178, 230, 0.15)");
      coreGlow.addColorStop(1, "rgba(17, 17, 20, 0)");
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(247, 245, 240, 0.28)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, coreHalf + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (!reducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(draw);
      } else {
        rafId = 0;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reducedMotion) return;
      const rect = stage.getBoundingClientRect();
      pointerParallax.tx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      pointerParallax.ty = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    };

    const onPointerLeave = () => {
      pointerParallax.tx = 0;
      pointerParallax.ty = 0;
    };

    const onMotionChange = () => {
      reducedMotion = motionQuery.matches;
      if (reducedMotion && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      draw(performance.now());
    };

    const ro = new ResizeObserver(() => {
      syncSize();
      draw(performance.now());
    });
    ro.observe(stage);
    stage.addEventListener("pointermove", onPointerMove, { passive: true });
    stage.addEventListener("pointerleave", onPointerLeave, { passive: true });
    motionQuery.addEventListener("change", onMotionChange);

    syncSize();
    lastTs = performance.now();
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, [open, pathname, stars]);

  if (!open) return null;

  const activeIdx = ORBIT_ITEMS.findIndex((item) => isRouteActive(pathname, item.to));
  const highlighted =
    hoveredIdx !== null
      ? ORBIT_ITEMS[hoveredIdx]
      : activeIdx >= 0
        ? ORBIT_ITEMS[activeIdx]
        : null;

  const telemetryLabel = highlighted
    ? `SECTOR ${highlighted.code} · ${highlighted.label.toUpperCase()}`
    : pathname.startsWith("/admin")
      ? "SECTOR 00 · ADMIN WORKSPACE"
      : "SECTOR 01 · NAVIGATION";

  return createPortal(
    <div
      id="orbit-nav-overlay"
      className="orbit-nav"
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation star chart"
    >
      <MoonlightLightRays />

      <div className="orbit-nav__top container">
        <div className="orbit-nav__brand">
          <Sparkles size={15} aria-hidden="true" />
          <span>Johnson Pedia · Star Chart</span>
        </div>
        <button
          ref={closeBtnRef}
          type="button"
          className="orbit-nav__close"
          onClick={() => {
            onClose();
            returnFocusRef.current?.focus();
          }}
          aria-label="Close navigation menu"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div
        ref={stageRef}
        className="orbit-nav__stage"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onClose();
            returnFocusRef.current?.focus();
          }
        }}
      >
        <canvas ref={canvasRef} className="orbit-nav__canvas" aria-hidden="true" />

        <div ref={coreRef} className="orbit-nav__core" aria-hidden="true">
          <span>JP</span>
        </div>

        <nav className="orbit-nav__links" aria-label="Primary mobile navigation">
          <ul>
            {ORBIT_ITEMS.map((item, idx) => (
              <li
                key={item.to}
                ref={(el) => {
                  nodeRefs.current[idx] = el;
                }}
                className={`orbit-nav__node${item.cta ? " orbit-nav__node--cta" : ""}`}
                style={{ "--orbit-index": idx } as CSSProperties}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setHoveredIdx(idx);
                }}
                onPointerDown={() => setHoveredIdx(idx)}
                onPointerLeave={(e) => {
                  if (e.pointerType === "mouse") {
                    setHoveredIdx((prev) => (prev === idx ? null : prev));
                  }
                }}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() =>
                  setHoveredIdx((prev) => (prev === idx ? null : prev))
                }
              >
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    `orbit-nav__link${isActive ? " is-active" : ""}${item.cta ? " is-cta" : ""}`
                  }
                  onClick={onClose}
                >
                  <span className="orbit-nav__planet" aria-hidden="true" />
                  <span className="orbit-nav__code">{item.code}</span>
                  <span className="orbit-nav__label">{item.label}</span>
                  {item.cta && <ArrowUpRight size={14} aria-hidden="true" />}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="orbit-nav__footer container">
        <span className="orbit-nav__telemetry">{telemetryLabel}</span>
        <span className="orbit-nav__hint">Tap an orbit or press Esc</span>
      </div>
    </div>,
    document.body,
  );
}
