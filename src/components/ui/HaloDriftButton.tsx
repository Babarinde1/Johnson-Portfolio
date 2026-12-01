import {
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link, type LinkProps } from "react-router-dom";

interface HaloDriftBaseProps {
  children: ReactNode;
  className?: string;
  size?: "md" | "lg";
}

type HaloLinkProps = HaloDriftBaseProps &
  Omit<LinkProps, "className" | "children"> & {
    to: string;
    href?: never;
  };

type HaloAnchorProps = HaloDriftBaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children"> & {
    href: string;
    to?: never;
  };

type HaloButtonElementProps = HaloDriftBaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & {
    to?: never;
    href?: never;
  };

export type HaloDriftButtonProps =
  | HaloLinkProps
  | HaloAnchorProps
  | HaloButtonElementProps;

const GLYPHS = [".", ":", "+", "*", "░", "~", "·", "×"];

/** Map normalized perimeter coordinate t in [0, 1) to (x, y) on a pill outline. */
function pointOnPillPerimeter(
  tNorm: number,
  w: number,
  h: number,
  inset: number,
): { x: number; y: number } {
  const pw = Math.max(4, w - inset * 2);
  const ph = Math.max(4, h - inset * 2);
  const r = ph / 2;
  const straight = Math.max(0, pw - ph);
  const arcLen = Math.PI * r;
  const total = straight * 2 + arcLen * 2;
  const t = ((tNorm % 1) + 1) % 1;
  let d = t * total;

  const leftCx = inset + r;
  const rightCx = inset + r + straight;
  const cy = inset + r;

  // 1. Top straight (left -> right)
  if (d <= straight) {
    return { x: leftCx + d, y: inset };
  }
  d -= straight;

  // 2. Right semicircle (-pi/2 -> +pi/2)
  if (d <= arcLen) {
    const a = -Math.PI / 2 + (d / arcLen) * Math.PI;
    return { x: rightCx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
  }
  d -= arcLen;

  // 3. Bottom straight (right -> left)
  if (d <= straight) {
    return { x: rightCx - d, y: inset + ph };
  }
  d -= straight;

  // 4. Left semicircle (+pi/2 -> +3pi/2)
  const a = Math.PI / 2 + (d / arcLen) * Math.PI;
  return { x: leftCx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
}

/** Project pointer (px, py) onto the closest normalized coordinate t in [0, 1) on the pill outline. */
function closestPillT(
  px: number,
  py: number,
  w: number,
  h: number,
  inset: number,
): number {
  const pw = Math.max(4, w - inset * 2);
  const ph = Math.max(4, h - inset * 2);
  const r = ph / 2;
  const straight = Math.max(0, pw - ph);
  const arcLen = Math.PI * r;
  const total = straight * 2 + arcLen * 2;

  const leftCx = inset + r;
  const rightCx = inset + r + straight;
  const cy = inset + r;

  if (px < leftCx) {
    const angle = Math.atan2(py - cy, px - leftCx);
    let rel = angle - Math.PI / 2;
    if (rel < 0) rel += Math.PI * 2;
    const clamped = Math.max(0, Math.min(Math.PI, rel));
    return (straight * 2 + arcLen + (clamped / Math.PI) * arcLen) / total;
  }

  if (px > rightCx) {
    const angle = Math.atan2(py - cy, px - rightCx);
    const rel = angle + Math.PI / 2;
    const clamped = Math.max(0, Math.min(Math.PI, rel));
    return (straight + (clamped / Math.PI) * arcLen) / total;
  }

  if (py <= cy) {
    return (px - leftCx) / total;
  }
  return (straight + arcLen + (rightCx - px)) / total;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.arcTo(x + w, y, x + w, y + radius, radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
  ctx.lineTo(x + radius, y + h);
  ctx.arcTo(x, y + h, x, y + h - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}

export default function HaloDriftButton({
  children,
  className = "",
  size = "md",
  ...rest
}: HaloDriftButtonProps) {
  const hostRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const pointerState = useRef({
    active: false,
    x: 0,
    y: 0,
    hoverMix: 0,
    t: 0.12,
  });

  const isDisabled =
    "disabled" in rest && Boolean(rest.disabled);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    let rafId = 0;
    let inView = true;
    let width = 180;
    let height = 48;
    let dpr = 1;
    let lastTime = performance.now();

    const syncSize = () => {
      const rect = host.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(40, rect.width);
      height = Math.max(28, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };

    const ro = new ResizeObserver(syncSize);
    ro.observe(host);
    syncSize();

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const state = pointerState.current;
      const isActive = (hovered || focused) && !isDisabled;
      const targetHover = isActive ? 1 : 0;
      state.hoverMix += (targetHover - state.hoverMix) * (1 - Math.exp(-dt * 11));

      if (!reducedMotion) {
        if (state.active && !isDisabled) {
          // Smoothly glide from orbital phase to the closest border point to cursor
          const targetT = closestPillT(state.x, state.y, width, height, 1.5);
          let diff = ((targetT - state.t + 1.5) % 1) - 0.5;
          if (diff < -0.5) diff += 1;
          state.t = ((state.t + diff * (1 - Math.exp(-dt * 12))) % 1 + 1) % 1;
        } else {
          // Resume continuous drift from the exact perimeter point where it left off
          const speed = focused && !isDisabled ? 0.24 : 0.14;
          state.t = (state.t + dt * speed) % 1;
        }
      }

      const inset = 1.5;
      const light = pointOnPillPerimeter(state.t, width, height, inset);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 1. Interior dark surface clip
      ctx.save();
      drawRoundedRectPath(ctx, inset, inset, width - inset * 2, height - inset * 2, (height - inset * 2) / 2);
      ctx.clip();

      // Base ambient pool from halo perimeter point
      const poolRadius = Math.max(width, height) * (0.62 + state.hoverMix * 0.22);
      const poolGrad = ctx.createRadialGradient(
        light.x,
        light.y,
        2,
        light.x,
        light.y,
        poolRadius,
      );
      poolGrad.addColorStop(
        0,
        `rgba(255, 77, 77, ${(0.28 + state.hoverMix * 0.22).toFixed(3)})`,
      );
      poolGrad.addColorStop(
        0.42,
        `rgba(220, 230, 255, ${(0.1 + state.hoverMix * 0.1).toFixed(3)})`,
      );
      poolGrad.addColorStop(1, "rgba(13, 13, 17, 0)");
      ctx.fillStyle = poolGrad;
      ctx.fillRect(0, 0, width, height);

      // Interactive pointer warm glow inside the pill on hover
      if (state.hoverMix > 0.02 && state.active) {
        const cursorGrad = ctx.createRadialGradient(
          state.x,
          state.y,
          1,
          state.x,
          state.y,
          height * 1.15,
        );
        cursorGrad.addColorStop(
          0,
          `rgba(220, 230, 255, ${(0.16 * state.hoverMix).toFixed(3)})`,
        );
        cursorGrad.addColorStop(
          0.5,
          `rgba(230, 32, 32, ${(0.14 * state.hoverMix).toFixed(3)})`,
        );
        cursorGrad.addColorStop(1, "rgba(13, 13, 17, 0)");
        ctx.fillStyle = cursorGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Crisp interior ASCII glyph pool tinted by the moving halo & pointer
      if (!reducedMotion) {
        const stepX = 11;
        const stepY = 11;
        const timeSec = now * 0.001;
        ctx.font = '600 8px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        for (let gy = 7; gy < height - 4; gy += stepY) {
          for (let gx = 9; gx < width - 6; gx += stepX) {
            const dx = gx - light.x;
            const dy = gy - light.y;
            const dist = Math.hypot(dx, dy);
            const haloInfluence = Math.max(0, 1 - dist / (width * 0.48));

            const pointerInfluence = state.active
              ? Math.max(0, 1 - Math.hypot(gx - state.x, gy - state.y) / (height * 1.1))
              : 0;

            const wave =
              Math.sin(gx * 0.13 + timeSec * 3.1) *
              Math.cos(gy * 0.17 - timeSec * 2.4);
            const alpha =
              0.08 +
              Math.max(0, wave) * 0.08 +
              haloInfluence * (0.24 + state.hoverMix * 0.18) +
              pointerInfluence * 0.28 * state.hoverMix;

            if (alpha < 0.06) continue;

            const glyphIdx =
              Math.abs(
                Math.floor(
                  gx * 0.37 +
                    gy * 0.53 +
                    (haloInfluence + pointerInfluence) * 4 +
                    timeSec * 1.4,
                ),
              ) % GLYPHS.length;

            ctx.fillStyle =
              haloInfluence + pointerInfluence > 0.45
                ? `rgba(255, 138, 138, ${Math.min(0.68, alpha).toFixed(3)})`
                : `rgba(220, 230, 255, ${Math.min(0.45, alpha).toFixed(3)})`;
            ctx.fillText(GLYPHS[glyphIdx], gx, gy);
          }
        }
      }

      ctx.restore();

      // 3. Pill base hairline border
      drawRoundedRectPath(
        ctx,
        inset,
        inset,
        width - inset * 2,
        height - inset * 2,
        (height - inset * 2) / 2,
      );
      ctx.strokeStyle = "rgba(247, 245, 240, 0.16)";
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // 4. Travelling luminous halo along the pill perimeter
      const haloReach = Math.max(44, Math.min(width * 0.44, 118)) * (1 + state.hoverMix * 0.28);
      const borderGrad = ctx.createRadialGradient(
        light.x,
        light.y,
        1,
        light.x,
        light.y,
        haloReach,
      );
      borderGrad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
      borderGrad.addColorStop(
        0.18,
        `rgba(220, 230, 255, ${(0.88 + state.hoverMix * 0.12).toFixed(3)})`,
      );
      borderGrad.addColorStop(
        0.52,
        `rgba(230, 32, 32, ${(0.76 + state.hoverMix * 0.2).toFixed(3)})`,
      );
      borderGrad.addColorStop(1, "rgba(230, 32, 32, 0)");

      ctx.save();
      ctx.strokeStyle = borderGrad;
      ctx.lineWidth = 2.2 + state.hoverMix * 0.65;
      ctx.shadowColor = "rgba(230, 32, 32, 0.72)";
      ctx.shadowBlur = 10 + state.hoverMix * 8;
      drawRoundedRectPath(
        ctx,
        inset,
        inset,
        width - inset * 2,
        height - inset * 2,
        (height - inset * 2) / 2,
      );
      ctx.stroke();
      ctx.restore();

      if (!reducedMotion && inView && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (inView && !reducedMotion && !rafId) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(renderFrame);
        }
      },
      { threshold: 0.01 },
    );
    io.observe(host);

    const onMotionChange = () => {
      reducedMotion = motionQuery.matches;
      if (reducedMotion) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        renderFrame(performance.now());
      } else if (inView && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };
    motionQuery.addEventListener("change", onMotionChange);

    renderFrame(performance.now());

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, [hovered, focused, isDisabled]);

  const updatePointer = (e: ReactPointerEvent<HTMLElement>) => {
    const rect = hostRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerState.current.x = e.clientX - rect.left;
    pointerState.current.y = e.clientY - rect.top;
    pointerState.current.active = true;
  };

  const sharedClassName = `halo-btn${size === "lg" ? " halo-btn--lg" : ""}${className ? ` ${className}` : ""}`;

  const sharedHandlers = {
    onPointerEnter: (e: ReactPointerEvent<HTMLElement>) => {
      setHovered(true);
      updatePointer(e);
    },
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
      updatePointer(e);
    },
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      setHovered(true);
      updatePointer(e);
    },
    onPointerLeave: () => {
      setHovered(false);
      pointerState.current.active = false;
    },
    onPointerCancel: () => {
      setHovered(false);
      pointerState.current.active = false;
    },
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
  };

  const innerContent = (
    <>
      <canvas ref={canvasRef} className="halo-btn__canvas" aria-hidden="true" />
      <span className="halo-btn__scrim" aria-hidden="true" />
      <span className="halo-btn__label">{children}</span>
    </>
  );

  if ("to" in rest && rest.to !== undefined) {
    const { to, ...linkProps } = rest as HaloLinkProps;
    return (
      <Link
        {...linkProps}
        to={to}
        ref={(el) => {
          hostRef.current = el;
        }}
        className={sharedClassName}
        {...sharedHandlers}
      >
        {innerContent}
      </Link>
    );
  }

  if ("href" in rest && rest.href !== undefined) {
    const { href, ...anchorProps } = rest as HaloAnchorProps;
    return (
      <a
        {...anchorProps}
        href={href}
        ref={(el) => {
          hostRef.current = el;
        }}
        className={sharedClassName}
        {...sharedHandlers}
      >
        {innerContent}
      </a>
    );
  }

  const buttonProps = rest as HaloButtonElementProps;
  return (
    <button
      {...buttonProps}
      type={buttonProps.type ?? "button"}
      ref={(el) => {
        hostRef.current = el;
      }}
      className={sharedClassName}
      {...sharedHandlers}
    >
      {innerContent}
    </button>
  );
}
