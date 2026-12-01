import {
  type CSSProperties,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { Sparkles } from "lucide-react";
import MoonlightLightRays from "./MoonlightLightRays";
import SkillGlyph from "./SkillGlyph";
import {
  SKILL_GROUPS,
  type SkillGroupId,
  TECH_SKILLS,
  type TechSkill,
} from "./techSkillsData";

const CSS = `
.itr-frame{display:flex;align-items:center;justify-content:center;width:100%;height:100%;overflow:hidden}
.itr-viewport{position:relative;box-sizing:border-box;width:100%;height:var(--itr-height, 440px);overflow:hidden;background:linear-gradient(rgba(247,245,240,0.045) 1px,transparent 1px),linear-gradient(90deg,rgba(247,245,240,0.045) 1px,transparent 1px),radial-gradient(ellipse at 50% 45%, rgba(230,32,32,0.14), rgba(17,17,20,0.98) 72%),#111114;background-size:40px 40px,40px 40px,100% 100%,100% 100%;isolation:isolate;touch-action:pan-y;cursor:crosshair;border-radius:var(--radius-lg, 16px);border:1.5px solid #111114;box-shadow:0 22px 48px rgba(17,17,20,0.18)}
.itr-stage{position:absolute;inset:0;z-index:2;pointer-events:none;perspective:1000px}
.itr-img{position:absolute;top:0;left:0;width:var(--itr-img-width, 194px);aspect-ratio:1/var(--itr-img-ratio, 1.12);border-radius:var(--itr-radius, 14px);opacity:0;overflow:hidden;transform-origin:center;will-change:transform}
.itr-card{width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;padding:clamp(10px, 2.2vw, 14px);border-radius:var(--itr-radius, 14px);border:1.5px solid color-mix(in srgb, var(--skill-accent, #e62020) 65%, rgba(255,255,255,0.22));background:radial-gradient(circle at 50% 34%, color-mix(in srgb, var(--skill-accent, #e62020) 24%, transparent), rgba(17,17,20,0.96) 70%), #141418;box-shadow:0 18px 40px rgba(0,0,0,0.52), inset 0 1px 0 rgba(255,255,255,0.12)}
.itr-card__head{display:flex;align-items:center;justify-content:space-between;gap:6px;padding-bottom:8px;border-bottom:1px solid rgba(247,245,240,0.14);font-family:var(--font-mono, monospace);font-size:10px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:var(--skill-accent, #ff4d4d)}
.itr-card__badge{padding:2px 6px;border-radius:4px;background:rgba(230,32,32,0.2);color:#ff8a8a;font-size:9px}
.itr-card__glyph{display:grid;place-items:center;flex:1;color:var(--skill-accent, #ff4d4d);filter:drop-shadow(0 0 12px color-mix(in srgb, var(--skill-accent, #e62020) 40%, transparent))}
.itr-card__foot{padding-top:8px;border-top:1px solid rgba(247,245,240,0.12)}
.itr-card__title{display:block;font-family:var(--font-heading, sans-serif);font-size:15.5px;font-weight:700;line-height:1.2;color:#f7f5f0;margin-bottom:3px}
.itr-card__detail{display:block;font-size:10.5px;line-height:1.35;color:#b4b6be}
@media(prefers-reduced-motion:reduce){.itr-viewport{cursor:default}}
`;

type TrailConfig = {
  threshold: number;
  ease: number;
  enter: number;
  hold: number;
  exit: number;
  pointerless: boolean;
  autoDemo: boolean;
};

function buildImageTrailFx7(
  gsapLib: typeof gsap,
  root: HTMLElement,
  config: TrailConfig,
) {
  const images = [...root.querySelectorAll<HTMLElement>(".itr-img")];
  if (!images.length) return undefined;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return undefined;

  const lerp = (a: number, b: number, n: number) => (1 - n) * a + n * b;
  const smoothing = Math.min(config.ease * 3, 1);
  const queueLength = Math.min(9, images.length - 1);

  let pointer = { x: 0, y: 0 };
  let cached = { x: 0, y: 0 };
  let lastSpawn = { x: 0, y: 0 };
  let primed = false;
  let slot = 0;
  let zIndex = 1;
  let active = 0;
  let visible = 0;
  let running = true;
  let rafId = 0;
  let demo: gsap.core.Timeline | null = null;

  const wrapBack = (position: number, offset: number) => {
    const steps = Math.abs(offset) % images.length;
    return position - steps >= 0
      ? position - steps
      : images.length - (steps - position);
  };

  const spawn = () => {
    ++zIndex;
    ++visible;
    slot = slot < images.length - 1 ? slot + 1 : 0;
    const el = images[slot];
    const halfWidth = el.offsetWidth / 2;
    const halfHeight = el.offsetHeight / 2;

    const target = gsapLib.utils.random(0.76, 1.14);

    gsapLib.killTweensOf(el);
    gsapLib
      .timeline({
        onStart: () => {
          active++;
        },
        onComplete: () => {
          active--;
        },
      })
      .fromTo(
        el,
        {
          opacity: 1,
          scale: target - gsapLib.utils.random(0.14, 0.34),
          rotationZ: 0,
          zIndex,
          x: cached.x - halfWidth,
          y: cached.y - halfHeight,
        },
        {
          duration: config.enter,
          ease: "power3",
          scale: target,
          rotationZ: gsapLib.utils.random(-4, 4),
          x: pointer.x - halfWidth,
          y: pointer.y - halfHeight,
        },
        0,
      );

    if (visible >= queueLength) {
      const retired = images[wrapBack(slot, queueLength)];
      gsapLib.to(retired, {
        duration: config.exit,
        ease: "power4",
        opacity: 0,
        scale: 1.18,
        onStart: () => {
          active++;
        },
        onComplete: () => {
          active--;
          visible--;
        },
      });
    }
  };

  const onPointerMove = (event: PointerEvent) => {
    if (root.dataset.paused === "true") return;
    if (event.isTrusted) {
      root.dataset.hxPointer = "real";
      demo?.kill();
      demo = null;
    }
    const box = root.getBoundingClientRect();
    const scale = box.width / root.offsetWidth || 1;
    pointer = {
      x: (event.clientX - box.left) / scale,
      y: (event.clientY - box.top) / scale,
    };
    if (!primed) {
      primed = true;
      cached = { ...pointer };
      lastSpawn = { ...pointer };
      spawn();
    }
  };

  const onPointerLeave = () => {
    primed = false;
  };

  const frame = () => {
    if (!running) return;
    const rect = root.getBoundingClientRect();
    if (
      document.documentElement.classList.contains("is-scrolling") ||
      rect.bottom < 0 ||
      rect.top > window.innerHeight
    ) {
      rafId = requestAnimationFrame(frame);
      return;
    }
    if (primed) {
      cached.x = lerp(cached.x, pointer.x, smoothing);
      cached.y = lerp(cached.y, pointer.y, smoothing);
      if (
        Math.hypot(pointer.x - lastSpawn.x, pointer.y - lastSpawn.y) >
        config.threshold
      ) {
        spawn();
        lastSpawn = { ...pointer };
      }
      if (active === 0 && zIndex !== 1) zIndex = 1;
    }
    rafId = requestAnimationFrame(frame);
  };

  const onPointerDown = (event: PointerEvent) => {
    if (root.dataset.paused === "true") return;
    if (event.isTrusted) {
      root.dataset.hxPointer = "real";
      demo?.kill();
      demo = null;
    }
    const box = root.getBoundingClientRect();
    const scale = box.width / root.offsetWidth || 1;
    pointer = {
      x: (event.clientX - box.left) / scale,
      y: (event.clientY - box.top) / scale,
    };
    cached = { ...pointer };
    lastSpawn = { ...pointer };
    primed = true;
    spawn();
  };

  root.addEventListener("pointerdown", onPointerDown, { passive: true });
  root.addEventListener("pointermove", onPointerMove, { passive: true });
  root.addEventListener("pointerleave", onPointerLeave, { passive: true });
  rafId = requestAnimationFrame(frame);

  if ((config.pointerless || config.autoDemo) && root.dataset.hxPointer !== "real") {
    const probe = {
      x: root.offsetWidth * 0.2,
      y: root.offsetHeight * 0.36,
    };
    const dispatch = () => {
      const box = root.getBoundingClientRect();
      root.dispatchEvent(
        new PointerEvent("pointermove", {
          clientX: box.left + probe.x * (box.width / root.offsetWidth || 1),
          clientY: box.top + probe.y * (box.height / root.offsetHeight || 1),
        }),
      );
    };
    demo = gsapLib.timeline({ repeat: -1, onUpdate: dispatch });
    demo.to(probe, {
      x: () => root.offsetWidth * 0.8,
      y: () => root.offsetHeight * 0.62,
      duration: 2.6,
      ease: "sine.inOut",
    });
    demo.to(probe, {
      x: () => root.offsetWidth * 0.2,
      y: () => root.offsetHeight * 0.34,
      duration: 2.6,
      ease: "sine.inOut",
    });
  }

  return () => {
    running = false;
    cancelAnimationFrame(rafId);
    demo?.kill();
    root.removeEventListener("pointerdown", onPointerDown);
    root.removeEventListener("pointermove", onPointerMove);
    root.removeEventListener("pointerleave", onPointerLeave);
    gsapLib.killTweensOf(images);
    gsapLib.set(images, { clearProps: "all" });
  };
}

export default function TechStackTrail() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeGroup, setActiveGroup] = useState<SkillGroupId>("all");

  const visibleSkills = useMemo(
    () =>
      activeGroup === "all"
        ? TECH_SKILLS
        : TECH_SKILLS.filter((skill) => skill.group === activeGroup),
    [activeGroup],
  );

  const cardPool = useMemo(() => {
    const pool: { key: string; skill: TechSkill }[] = [];
    let cycle = 0;
    while (visibleSkills.length > 0 && pool.length < 10) {
      for (const skill of visibleSkills) {
        pool.push({ key: `${skill.id}-${cycle}`, skill });
      }
      cycle++;
      if (visibleSkills.length >= 10) break;
    }
    return pool;
  }, [visibleSkills]);

  const tickerItems = useMemo(() => {
    if (!visibleSkills.length) return [];
    const repeatCount = Math.max(1, Math.ceil(12 / visibleSkills.length));
    const expanded: TechSkill[] = [];
    for (let i = 0; i < repeatCount; i++) {
      expanded.push(...visibleSkills);
    }
    return expanded;
  }, [visibleSkills]);

  useLayoutEffect(() => {
    if (!document.querySelector("style[data-trail-persistance]")) {
      const tag = document.createElement("style");
      tag.setAttribute("data-trail-persistance", "");
      tag.textContent = CSS;
      document.head.append(tag);
    }
    const node = rootRef.current;
    if (!node) return;
    const viewport = node.querySelector<HTMLElement>(".itr-viewport");
    if (!viewport) return;

    const cleanup = buildImageTrailFx7(gsap, viewport, {
      threshold: 54,
      ease: 0.12,
      enter: 0.4,
      hold: 0.4,
      exit: 0.4,
      pointerless: false,
      autoDemo: true,
    });
    return cleanup;
  }, [activeGroup, cardPool]);

  const viewportVars = {
    "--itr-height": "clamp(17.5rem, 45svh, 31rem)",
    "--itr-img-width": "clamp(8.5rem, 30vw, 12.125rem)",
    "--itr-img-ratio": "1.12",
    "--itr-radius": "14px",
  } as CSSProperties;

  return (
    <div className="tech-trail">
      <div className="tech-trail__header">
        <div>
          <p className="label">Interactive stack explorer</p>
          <h3>
            Hover across the stage to inspect{" "}
            <span className="text-gradient">tools &amp; frameworks.</span>
          </h3>
        </div>
        <div
          className="filter-tabs"
          role="tablist"
          aria-label="Filter tech stack trail by category"
        >
          {SKILL_GROUPS.map((group) => (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={activeGroup === group.id}
              className={
                activeGroup === group.id ? "filter-tab is-active" : "filter-tab"
              }
              onClick={() => setActiveGroup(group.id)}
            >
              {group.label}
            </button>
          ))}
        </div>
      </div>

      <div ref={rootRef} className="itr-frame">
        <div className="itr-viewport" style={viewportVars}>
          <MoonlightLightRays />
          <div className="tech-trail__prompt" aria-hidden="true">
            <Sparkles size={18} />
            <span>
              Sweep or tap stage · {visibleSkills.length} stack{" "}
              {visibleSkills.length === 1 ? "icon" : "icons"} ready
            </span>
          </div>
          <div className="itr-stage">
            {cardPool.map(({ key, skill }) => (
              <div className="itr-img" key={key}>
                <div
                  className="itr-card"
                  style={{ "--skill-accent": skill.accent } as CSSProperties}
                >
                  <div className="itr-card__head">
                    <span>{skill.groupLabel}</span>
                    {skill.badge && (
                      <span className="itr-card__badge">{skill.badge}</span>
                    )}
                  </div>
                  <div className="itr-card__glyph">
                    <SkillGlyph id={skill.id} size={62} />
                  </div>
                  <div className="itr-card__foot">
                    <strong className="itr-card__title">{skill.name}</strong>
                    <span className="itr-card__detail">{skill.detail}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div
        className="skill-ticker"
        role="region"
        aria-label="Technical skills ticker"
      >
        <div
          className="skill-ticker__track"
          style={
            {
              "--ticker-duration": `${Math.max(24, tickerItems.length * 2.2)}s`,
            } as CSSProperties
          }
        >
          {[0, 1].map((copyIndex) => (
            <div
              className="skill-ticker__group"
              key={copyIndex}
              aria-hidden={copyIndex === 1}
            >
              {tickerItems.map((skill, idx) => (
                <span
                  className="skill-ticker__item"
                  key={`${copyIndex}-${skill.id}-${idx}`}
                >
                  <span className="skill-ticker__name">{skill.name}</span>
                  {skill.badge && (
                    <span className="skill-ticker__badge">{skill.badge}</span>
                  )}
                  <span className="skill-ticker__star" aria-hidden="true">
                    ✦
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
