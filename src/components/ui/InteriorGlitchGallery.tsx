import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import type { Project } from "../../features/projects/project.data";

interface InteriorGlitchGalleryProps {
  projects: Project[];
}

function getCardWidth(stageWidth: number): number {
  if (stageWidth < 480) {
    return Math.max(244, Math.min(312, stageWidth * 0.78));
  }
  if (stageWidth < 960) {
    return Math.max(286, Math.min(346, stageWidth * 0.46));
  }
  return Math.max(300, Math.min(375, stageWidth * 0.32));
}

function GlitchCardCanvas({
  project,
  active,
}: {
  project: Project;
  active: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!project.coverImageUrl) {
      imgRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgRef.current = img;
    };
    img.src = project.coverImageUrl;
    return () => {
      imgRef.current = null;
    };
  }, [project.coverImageUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const offscreen = document.createElement("canvas");
    const octx = offscreen.getContext("2d");
    if (!octx) return;

    let rafId = 0;
    let width = 1;
    let height = 1;
    let dpr = 1;
    const startTime = performance.now();

    const drawBaseScene = (
      target: CanvasRenderingContext2D,
      w: number,
      h: number,
      t: number,
    ) => {
      target.clearRect(0, 0, w, h);
      const img = imgRef.current;
      if (img && img.naturalWidth > 0) {
        const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        target.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      } else {
        const bg = target.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, "#111114");
        bg.addColorStop(1, "#221a1e");
        target.fillStyle = bg;
        target.fillRect(0, 0, w, h);

        const glow = target.createRadialGradient(
          w * 0.5,
          h * 0.52,
          4,
          w * 0.5,
          h * 0.52,
          w * 0.45,
        );
        glow.addColorStop(0, "rgba(230, 32, 32, 0.34)");
        glow.addColorStop(0.55, "rgba(220, 230, 255, 0.08)");
        glow.addColorStop(1, "rgba(17, 17, 20, 0)");
        target.fillStyle = glow;
        target.fillRect(0, 0, w, h);

        target.save();
        target.translate(w / 2, h / 2);
        target.rotate(0.42 + Math.sin(t * 2) * 0.02);
        target.strokeStyle = "rgba(247, 245, 240, 0.22)";
        target.lineWidth = 1;
        target.strokeRect(-w * 0.34, -h * 0.34, w * 0.68, h * 0.68);
        target.rotate(-0.88);
        target.strokeStyle = "rgba(230, 32, 32, 0.42)";
        target.strokeRect(-w * 0.27, -h * 0.27, w * 0.54, h * 0.54);
        target.restore();

        const orbR = Math.min(w, h) * 0.26;
        const orb = target.createRadialGradient(
          w * 0.45,
          h * 0.44,
          orbR * 0.08,
          w * 0.5,
          h * 0.5,
          orbR,
        );
        orb.addColorStop(0, "rgba(255, 92, 92, 0.72)");
        orb.addColorStop(0.42, "rgba(230, 32, 32, 0.28)");
        orb.addColorStop(1, "rgba(17, 17, 20, 0.92)");
        target.fillStyle = orb;
        target.beginPath();
        target.arc(w / 2, h / 2, orbR, 0, Math.PI * 2);
        target.fill();
        target.strokeStyle = "rgba(247, 245, 240, 0.5)";
        target.lineWidth = 1.2;
        target.stroke();
      }
    };

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      offscreen.width = canvas.width;
      offscreen.height = canvas.height;
    };

    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);
    syncSize();

    const render = (now: number) => {
      const t = (now - startTime) / 1000;
      const enterFlash = Math.max(0, 1 - t * 2.2);
      const periodicBurst = Math.pow(
        Math.max(0, Math.sin(t * 3.1) * Math.cos(t * 5.7 + 0.8)),
        3,
      );
      const burst = Math.min(1, 0.26 + enterFlash * 0.85 + periodicBurst * 0.95);

      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBaseScene(octx, width, height, t);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const stripCount = 26;
      const stripH = height / stripCount;
      for (let i = 0; i < stripCount; i++) {
        const sy = i * stripH;
        const wave =
          Math.sin(t * 22 + i * 0.85) * 2.4 * burst +
          Math.sin(t * 43 + i * 2.1) * 1.4 * burst;
        const tear =
          Math.sin(i * 19.3 + Math.floor(t * 18) * 7.1) > 0.86 - burst * 0.25
            ? (Math.sin(i * 41.7 + t * 60) > 0 ? 1 : -1) * (8 + 18 * burst)
            : 0;
        const dx = wave + tear;

        ctx.drawImage(
          offscreen,
          0,
          sy * dpr,
          width * dpr,
          stripH * dpr,
          dx,
          sy,
          width,
          stripH + 0.6,
        );
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.24 * burst;
      const chromaShift = 4 + 7 * burst;
      ctx.drawImage(
        offscreen,
        0,
        0,
        width * dpr,
        height * dpr,
        -chromaShift,
        0,
        width,
        height,
      );
      ctx.fillStyle = "rgba(230, 32, 32, 0.28)";
      ctx.fillRect(0, ((t * 140) % (height + 36)) - 18, width, 4 + 6 * burst);
      ctx.fillStyle = "rgba(120, 229, 242, 0.25)";
      ctx.fillRect(
        0,
        ((t * 140 + 48) % (height + 36)) - 18,
        width,
        3 + 4 * burst,
      );
      ctx.restore();

      const barY = ((t * 88) % (height + 44)) - 22;
      const barGrad = ctx.createLinearGradient(0, barY - 14, 0, barY + 14);
      barGrad.addColorStop(0, "rgba(220, 230, 255, 0)");
      barGrad.addColorStop(0.5, `rgba(220, 230, 255, ${(0.18 * burst).toFixed(3)})`);
      barGrad.addColorStop(1, "rgba(220, 230, 255, 0)");
      ctx.fillStyle = barGrad;
      ctx.fillRect(0, barY - 14, width, 28);

      ctx.fillStyle = "rgba(10, 10, 14, 0.28)";
      for (let y = 0; y < height; y += 3) {
        ctx.fillRect(0, y, width, 1);
      }

      const staticCount = Math.round(4 + 8 * burst);
      for (let s = 0; s < staticCount; s++) {
        const seed = Math.sin((s + 1) * 91.7 + Math.floor(t * 24) * 17.3);
        const y = (((seed * 43758.54) % 1) + 1) % 1 * height;
        const w = 36 + ((((seed * 1234.5) % 1) + 1) % 1) * (width * 0.65);
        const x = ((((seed * 9876.1) % 1) + 1) % 1) * (width - w);
        ctx.fillStyle =
          s % 2 === 0
            ? `rgba(255, 255, 255, ${(0.28 * burst).toFixed(3)})`
            : `rgba(230, 32, 32, ${(0.34 * burst).toFixed(3)})`;
        ctx.fillRect(x, y, w, 1.5);
      }

      ctx.save();
      ctx.strokeStyle = `rgba(220, 230, 255, ${(0.72 * burst).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 6) {
        const wy =
          3 +
          Math.sin(x * 0.045 + t * 14) * 2.5 * burst +
          Math.cos(x * 0.11 - t * 21) * 1.4 * burst;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();

      ctx.strokeStyle = `rgba(230, 32, 32, ${(0.82 * burst).toFixed(3)})`;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 6) {
        const wy =
          height -
          3 -
          Math.sin(x * 0.05 - t * 16) * 2.5 * burst -
          Math.cos(x * 0.09 + t * 19) * 1.4 * burst;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
      ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [active]);

  if (!active) return null;
  return (
    <canvas
      ref={canvasRef}
      className="igg-glitch-canvas"
      aria-hidden="true"
    />
  );
}

export default function InteriorGlitchGallery({
  projects,
}: InteriorGlitchGalleryProps) {
  const navigate = useNavigate();
  const runwayRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shadeRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [activeSlot, setActiveSlot] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const currentOffsetRef = useRef(0);
  const scrollOffsetRef = useRef(0);
  const manualOffsetRef = useRef(0);
  const velocityRef = useRef(0);
  const wakeRafRef = useRef<() => void>(() => {});
  const dragRef = useRef({
    active: false,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    moved: false,
  });

  const slots = useMemo(() => {
    if (!projects.length) return [];
    if (projects.length === 1) return [{ project: projects[0], copyIndex: 0 }];
    const repeats = projects.length < 5 ? Math.ceil(5 / projects.length) : 1;
    const list: { project: Project; copyIndex: number }[] = [];
    for (let c = 0; c < repeats; c++) {
      for (const project of projects) {
        list.push({ project, copyIndex: c });
      }
    }
    return list;
  }, [projects]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const readScrollOffset = useCallback(() => {
    if (projects.length <= 1 || reducedMotion) return 0;
    const runway = runwayRef.current;
    const sticky = stickyRef.current;
    if (!runway || !sticky) return 0;

    const runwayRect = runway.getBoundingClientRect();
    const stickyTop = parseFloat(getComputedStyle(sticky).top) || 72;
    const travel = Math.max(1, runway.offsetHeight - sticky.offsetHeight);
    const progress = Math.max(
      0,
      Math.min(1, (stickyTop - runwayRect.top) / travel),
    );
    return progress * (projects.length - 1);
  }, [projects.length, reducedMotion]);

  useEffect(() => {
    const initial = readScrollOffset();
    scrollOffsetRef.current = initial;
    manualOffsetRef.current = 0;
    currentOffsetRef.current = initial;
    velocityRef.current = 0;
    setActiveSlot(Math.round(initial) % Math.max(1, slots.length));
    setHoveredSlot(null);
  }, [slots.length, readScrollOffset]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !slots.length) return;

    let rafId = 0;
    let lastTime = performance.now();

    const applyCardTransforms = (offsetValue: number) => {
      const stageWidth = stage.clientWidth || 1000;
      const cardWidth = getCardWidth(stageWidth);
      const stride = cardWidth + (stageWidth < 520 ? 18 : 28);
      const count = slots.length;

      const normalizedOffset = ((offsetValue % count) + count) % count;
      const nearest = Math.round(normalizedOffset) % count;
      setActiveSlot((prev) => (prev === nearest ? prev : nearest));
      const half = count / 2;

      for (let i = 0; i < count; i++) {
        const el = slotRefs.current[i];
        if (!el) continue;

        let rel = i - normalizedOffset;
        if (count > 1) {
          while (rel > half) rel -= count;
          while (rel < -half) rel += count;
        } else {
          rel = 0;
        }

        const absRel = Math.abs(rel);
        const x = rel * stride;
        const z =
          absRel < 0.5 ? 28 - absRel * 56 : -Math.pow(absRel, 1.35) * 145;
        const rotY = Math.max(-28, Math.min(28, -rel * 13));
        const y = Math.pow(absRel, 1.45) * 14;
        const scale = Math.max(0.72, 1.03 - absRel * 0.145);
        const opacity =
          absRel > half - 0.35 && count >= 6
            ? 0.14
            : Math.max(0.32, 1 - absRel * 0.32);

        el.style.width = `${cardWidth}px`;
        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        el.style.zIndex = String(
          hoveredSlot === i ? 90 : Math.max(1, Math.round(60 - absRel * 14)),
        );
        el.style.opacity = String(opacity);

        const shade = shadeRefs.current[i];
        if (shade) {
          const shadeAlpha = Math.min(
            0.46,
            Math.max(0, (absRel - 0.28) * 0.24),
          );
          shade.style.opacity = shadeAlpha.toFixed(3);
        }
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (slots.length > 1 && !reducedMotion) {
        if (!dragRef.current.active) {
          if (Math.abs(velocityRef.current) > 0.001) {
            manualOffsetRef.current += velocityRef.current * dt;
            velocityRef.current *= Math.exp(-dt * 5.2);
            if (Math.abs(velocityRef.current) < 0.002) {
              velocityRef.current = 0;
            }
          }
          const target = scrollOffsetRef.current + manualOffsetRef.current;
          const diff = target - currentOffsetRef.current;
          currentOffsetRef.current += diff * (1 - Math.exp(-dt * 14));
          if (
            Math.abs(diff) < 0.0005 &&
            Math.abs(velocityRef.current) < 0.001
          ) {
            currentOffsetRef.current = target;
          }
        }
      } else {
        currentOffsetRef.current = 0;
      }

      applyCardTransforms(currentOffsetRef.current);

      const target = scrollOffsetRef.current + manualOffsetRef.current;
      const needsMore =
        !reducedMotion &&
        slots.length > 1 &&
        (dragRef.current.active ||
          Math.abs(velocityRef.current) > 0.001 ||
          Math.abs(target - currentOffsetRef.current) > 0.0005);

      if (needsMore && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const wake = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };
    wakeRafRef.current = wake;

    const onScroll = () => {
      scrollOffsetRef.current = readScrollOffset();
      wake();
    };

    const onResize = () => {
      scrollOffsetRef.current = readScrollOffset();
      applyCardTransforms(currentOffsetRef.current);
      wake();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    applyCardTransforms(currentOffsetRef.current);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [slots, hoveredSlot, reducedMotion, readScrollOffset]);

  const scrollToProjectIndex = useCallback(
    (delta: number) => {
      if (projects.length <= 1) return;
      const runway = runwayRef.current;
      const sticky = stickyRef.current;
      if (!runway || !sticky) return;

      const currentIdx = Math.round(currentOffsetRef.current);
      const nextIdx = Math.max(
        0,
        Math.min(projects.length - 1, currentIdx + delta),
      );
      manualOffsetRef.current = 0;
      velocityRef.current = 0;

      const runwayTopDoc =
        runway.getBoundingClientRect().top + window.scrollY;
      const stickyTop = parseFloat(getComputedStyle(sticky).top) || 72;
      const travel = Math.max(1, runway.offsetHeight - sticky.offsetHeight);
      const targetScrollY =
        runwayTopDoc -
        stickyTop +
        (nextIdx / (projects.length - 1)) * travel;

      window.scrollTo({ top: targetScrollY, behavior: "smooth" });
      wakeRafRef.current();
    },
    [projects.length],
  );

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button > 0 || slots.length <= 1 || reducedMotion) return;
    if ((e.target as HTMLElement).closest("a, button")) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: performance.now(),
      moved: false,
    };
    velocityRef.current = 0;
    stageRef.current?.setPointerCapture?.(e.pointerId);
    wakeRafRef.current();
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    if (Math.abs(e.clientX - dragRef.current.startX) > 6) {
      dragRef.current.moved = true;
    }
    const stageWidth = stageRef.current?.clientWidth || 1000;
    const stride = getCardWidth(stageWidth) + (stageWidth < 520 ? 18 : 28);
    const now = performance.now();
    const dt = Math.max(0.008, (now - dragRef.current.lastTime) / 1000);
    const deltaCards = -dx / stride;
    manualOffsetRef.current += deltaCards;
    currentOffsetRef.current = scrollOffsetRef.current + manualOffsetRef.current;
    velocityRef.current = Math.max(-7, Math.min(7, deltaCards / dt));
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastTime = now;
    wakeRafRef.current();
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    try {
      stageRef.current?.releasePointerCapture?.(e.pointerId);
    } catch {
      // ignore if capture already released
    }
    wakeRafRef.current();
    setTimeout(() => {
      dragRef.current.moved = false;
    }, 60);
  };

  const runwayStyle =
    projects.length > 1 && !reducedMotion
      ? { minHeight: `calc(31rem + ${(projects.length - 1) * 32}vh)` }
      : undefined;

  return (
    <div ref={runwayRef} className="igg-runway" style={runwayStyle}>
      <div ref={stickyRef} className="igg-sticky">
        <div
          ref={stageRef}
          className="igg-stage"
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Projects gallery"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onWheel={(e) => {
            if (slots.length <= 1 || reducedMotion) return;
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
              e.preventDefault();
              const delta =
                Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
              manualOffsetRef.current += delta * 0.0022;
              wakeRafRef.current();
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              scrollToProjectIndex(-1);
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              scrollToProjectIndex(1);
            }
          }}
        >
          <div className="igg-stage__pool" aria-hidden="true" />
          <div className="igg-track">
            {slots.map(({ project, copyIndex }, slotIndex) => {
              const isGlitching = !reducedMotion && hoveredSlot === slotIndex;

              return (
                <div
                  key={`${project.slug}-${copyIndex}`}
                  ref={(el) => {
                    slotRefs.current[slotIndex] = el;
                  }}
                  className={`igg-slot${activeSlot === slotIndex ? " is-active" : ""}${isGlitching ? " is-glitching" : ""}`}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") setHoveredSlot(slotIndex);
                  }}
                  onPointerLeave={() =>
                    setHoveredSlot((prev) => (prev === slotIndex ? null : prev))
                  }
                >
                  <article
                    className="project-card igg-card"
                    onClick={(e) => {
                      if (dragRef.current.moved) return;
                      if ((e.target as HTMLElement).closest("a, button")) return;
                      navigate(`/projects/${project.slug}`);
                    }}
                  >
                    <div
                      className={`project-card__art igg-card__art project-card__art--${project.slug}`}
                      aria-hidden="true"
                    >
                      {project.coverImageUrl ? (
                        <img
                          className="project-card__img"
                          src={project.coverImageUrl}
                          alt=""
                          loading="lazy"
                        />
                      ) : (
                        <span className="project-card__orb" />
                      )}
                      <GlitchCardCanvas project={project} active={isGlitching} />
                      <span className="project-card__art-label">
                        <Sparkles size={14} /> {project.category}
                      </span>
                      <span className="project-card__art-index">
                        {String((slotIndex % projects.length) + 1).padStart(
                          2,
                          "0",
                        )}
                      </span>
                    </div>

                    <div className="project-card__body">
                      <div className="project-card__meta">
                        <span
                          className={`status status--${project.status.toLowerCase().replace(/ /g, "-")}`}
                        >
                          {project.status}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{project.category}</span>
                      </div>
                      <h3>{project.title}</h3>
                      <p>{project.summary}</p>
                      <ul className="tag-list" aria-label="Technologies">
                        {project.technologies.map((tech) => (
                          <li key={tech}>{tech}</li>
                        ))}
                      </ul>
                      <div
                        className="project-card__links"
                        onPointerDown={(e) => e.stopPropagation()}
                      >
                        <Link
                          to={`/projects/${project.slug}`}
                          className="text-link"
                        >
                          Explore case study{" "}
                          <ArrowUpRight size={16} aria-hidden="true" />
                        </Link>
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="project-card__external"
                          >
                            Live site ↗
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                  <div
                    ref={(el) => {
                      shadeRefs.current[slotIndex] = el;
                    }}
                    className="igg-shade"
                    aria-hidden="true"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
