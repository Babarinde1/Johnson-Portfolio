import {
  type ComponentType,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  AudioLines,
  Bot,
  Braces,
  BrainCircuit,
  Cpu,
  Database,
  Eye,
  Layers,
  LayoutGrid,
  Sparkles,
  Workflow,
} from "lucide-react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

export interface FocusArea {
  code: string;
  title: string;
  description: string;
  Icon: ComponentType<{ size?: number }>;
}

const FOCUS_AREAS: FocusArea[] = [
  {
    code: "01 / LANGUAGE",
    title: "Language AI & NLP",
    description:
      "Developing NLP systems for Yorùbá and other languages, focusing on tone restoration, translation, text understanding, and linguistic context.",
    Icon: Braces,
  },
  {
    code: "02 / KNOWLEDGE",
    title: "RAG & Document Intelligence",
    description:
      "Building intelligent document systems that retrieve, organize, and generate answers from PDFs, private knowledge bases, and structured information.",
    Icon: Sparkles,
  },
  {
    code: "03 / MACHINE LEARNING",
    title: "Applied Machine Learning",
    description:
      "Developing practical ML solutions involving classification, regression, predictive modelling, feature engineering, and model evaluation.",
    Icon: Cpu,
  },
  {
    code: "04 / GENERATIVE AI",
    title: "LLMs & Model Fine-tuning",
    description:
      "Experimenting with open-source language models, prompt engineering, fine-tuning, quantization, and adapting foundation models to specialized tasks.",
    Icon: BrainCircuit,
  },
  {
    code: "05 / SPEECH TECHNOLOGY",
    title: "Speech AI & Audio Processing",
    description:
      "Exploring speech recognition, audio processing, speech-to-text systems, and voice-enabled applications for more natural human-computer interaction.",
    Icon: AudioLines,
  },
  {
    code: "06 / PERCEPTION",
    title: "Computer Vision",
    description:
      "Building image understanding systems involving object detection, image classification, OCR, document analysis, and automated visual inspection.",
    Icon: Eye,
  },
  {
    code: "07 / INTELLIGENT SYSTEMS",
    title: "AI Agents & Automation",
    description:
      "Designing AI-powered assistants and automation workflows that combine language models, tools, APIs, and local system capabilities to solve practical tasks.",
    Icon: Bot,
  },
  {
    code: "08 / DATA & ANALYTICS",
    title: "Data Science & Model Evaluation",
    description:
      "Working with data preparation, exploratory analysis, experimentation, statistical insights, performance metrics, and techniques for improving model quality.",
    Icon: Database,
  },
  {
    code: "09 / ENGINEERING",
    title: "AI Deployment & MLOps",
    description:
      "Exploring model serving, API development, local inference, application integration, and engineering workflows for turning AI models into usable products.",
    Icon: Workflow,
  },
];

// Deterministic deck fan offsets (in px / deg) when cards sit stacked in the center
const DECK_OFFSETS = [
  { fx: -22, fy: -18, rot: -8.5, scale: 0.99 },
  { fx: 16, fy: -10, rot: 5.5, scale: 0.975 },
  { fx: -12, fy: -4, rot: -4.2, scale: 0.96 },
  { fx: 20, fy: 4, rot: 7.2, scale: 0.945 },
  { fx: 0, fy: 0, rot: -1.8, scale: 0.935 },
  { fx: -18, fy: 10, rot: -6.4, scale: 0.925 },
  { fx: 14, fy: 15, rot: 4.8, scale: 0.915 },
  { fx: -8, fy: 20, rot: -3.2, scale: 0.905 },
  { fx: 10, fy: 24, rot: 6.2, scale: 0.895 },
];

interface CardOffset {
  dx: number;
  dy: number;
}

function FocusSpreadCard({
  item,
  index,
  spreadProgress,
  offset,
  reduceMotion,
  isStackedView,
  onExpandRequest,
}: {
  item: FocusArea;
  index: number;
  spreadProgress: ReturnType<typeof useSpring>;
  offset: CardOffset;
  reduceMotion: boolean;
  isStackedView: boolean;
  onExpandRequest: () => void;
}) {
  const deck = DECK_OFFSETS[index] || DECK_OFFSETS[0];
  const cardRef = useRef<HTMLElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [hovered, setHovered] = useState(false);

  const x = useTransform(spreadProgress, [0, 1], [offset.dx + deck.fx, 0]);
  const y = useTransform(spreadProgress, [0, 1], [offset.dy + deck.fy, 0]);
  const rotate = useTransform(spreadProgress, [0, 1], [deck.rot, 0]);
  const scale = useTransform(spreadProgress, [0, 1], [deck.scale, 1]);
  const cardOpacity = useTransform(
    spreadProgress,
    [0, 0.35, 1],
    [index < 5 ? 1 : 0.92, 1, 1],
  );

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (reduceMotion || e.pointerType !== "mouse" || isStackedView) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 6, ry: px * 6 });
  };

  const handlePointerLeave = () => {
    setHovered(false);
    setTilt({ rx: 0, ry: 0 });
  };

  const { Icon } = item;

  return (
    <motion.div
      className="focus-card-slot"
      style={
        reduceMotion
          ? undefined
          : {
              x,
              y,
              rotate,
              scale,
              opacity: cardOpacity,
              zIndex: hovered ? 30 : FOCUS_AREAS.length - index,
              transformPerspective: 1000,
            }
      }
    >
      <motion.article
        ref={cardRef}
        className={`focus-card focus-card--spread${hovered ? " is-hovered" : ""}`}
        animate={
          reduceMotion
            ? undefined
            : {
                y: hovered && !isStackedView ? -6 : 0,
                rotateX: hovered && !isStackedView ? tilt.rx : 0,
                rotateY: hovered && !isStackedView ? tilt.ry : 0,
              }
        }
        transition={{ type: "spring", stiffness: 280, damping: 24 }}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setHovered(true);
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={() => {
          if (isStackedView) onExpandRequest();
        }}
      >
        <div className="focus-card__top">
          <div className="focus-card__icon">
            <Icon size={22} />
          </div>
          <span className="focus-card__index" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>
        <p className="label">{item.code}</p>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
      </motion.article>
    </motion.div>
  );
}

export default function StackedFocusCards() {
  const reduceMotion = Boolean(useReducedMotion());
  const gridRef = useRef<HTMLDivElement>(null);
  const [offsets, setOffsets] = useState<CardOffset[]>(() =>
    FOCUS_AREAS.map(() => ({ dx: 0, dy: 0 })),
  );
  const [mode, setMode] = useState<"auto" | "stacked" | "spread">("auto");
  const [isStackedView, setIsStackedView] = useState(false);

  const { scrollYProgress } = useScroll({
    target: gridRef,
    offset: ["start 90%", "start 26%"],
  });

  const targetProgress = useMotionValue(reduceMotion ? 1 : 0);
  const spreadProgress = useSpring(targetProgress, {
    stiffness: 115,
    damping: 22,
    mass: 0.72,
  });

  useEffect(() => {
    if (reduceMotion) {
      targetProgress.set(1);
      setIsStackedView(false);
      return;
    }

    if (mode === "stacked") {
      targetProgress.set(0);
      setIsStackedView(true);
      return;
    }

    if (mode === "spread") {
      targetProgress.set(1);
      setIsStackedView(false);
      return;
    }

    const syncFromScroll = (val: number) => {
      targetProgress.set(val);
      setIsStackedView(val < 0.35);
    };

    syncFromScroll(scrollYProgress.get());
    const unsub = scrollYProgress.on("change", syncFromScroll);
    return () => unsub();
  }, [mode, reduceMotion, scrollYProgress, targetProgress]);

  const [isMobileViewport, setIsMobileViewport] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 40rem)");
    setIsMobileViewport(mq.matches);
    const onChange = () => setIsMobileViewport(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const computeOffsets = () => {
      const children = Array.from(
        grid.querySelectorAll<HTMLElement>(".focus-card-slot"),
      );
      if (children.length < FOCUS_AREAS.length) return;

      const isMobile = window.matchMedia("(max-width: 40rem)").matches;
      const anchorIndex = isMobile ? 0 : 4; // Top deck on single-column mobile, center card on multi-column
      const anchor = children[anchorIndex];
      const anchorX = anchor.offsetLeft + anchor.offsetWidth / 2;
      const anchorY = anchor.offsetTop + anchor.offsetHeight / 2;

      const next = children.map((el, idx) => {
        if (isMobile) {
          // Subtle compact fan on mobile so cards stay within view without creating blank scroll voids
          return {
            dx: 0,
            dy: idx === 0 ? 0 : -Math.min(idx * 10, 48),
          };
        }
        const cx = el.offsetLeft + el.offsetWidth / 2;
        const cy = el.offsetTop + el.offsetHeight / 2;
        return {
          dx: anchorX - cx,
          dy: anchorY - cy,
        };
      });
      setOffsets(next);
    };

    computeOffsets();
    const ro = new ResizeObserver(computeOffsets);
    ro.observe(grid);
    window.addEventListener("resize", computeOffsets);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", computeOffsets);
    };
  }, []);

  return (
    <div className="focus-deck-wrapper">
      <div className="focus-deck-toolbar">
        <span className="focus-deck-status">
          {isStackedView
            ? "Deck stacked · Scroll or spread to inspect all 9 areas"
            : "9 practice areas fanned · Hover any card to inspect"}
        </span>
        {!reduceMotion && (
          <div className="focus-deck-actions">
            <button
              type="button"
              className={`filter-tab${mode === "stacked" ? " is-active" : ""}`}
              onClick={() => setMode((m) => (m === "stacked" ? "auto" : "stacked"))}
            >
              <Layers size={14} aria-hidden="true" />{" "}
              {mode === "stacked" ? "Stacked" : "Stack deck"}
            </button>
            <button
              type="button"
              className={`filter-tab${mode === "spread" || (!isStackedView && mode === "auto") ? " is-active" : ""}`}
              onClick={() => setMode((m) => (m === "spread" ? "auto" : "spread"))}
            >
              <LayoutGrid size={14} aria-hidden="true" /> Spread all
            </button>
          </div>
        )}
      </div>

      <div
        ref={gridRef}
        className={`focus-grid focus-grid--spread${isMobileViewport && isStackedView && !reduceMotion ? " is-mobile-stacked" : ""}`}
      >
        {FOCUS_AREAS.map((item, index) => (
          <FocusSpreadCard
            key={item.code}
            item={item}
            index={index}
            spreadProgress={spreadProgress}
            offset={offsets[index] || { dx: 0, dy: 0 }}
            reduceMotion={reduceMotion}
            isStackedView={isStackedView}
            onExpandRequest={() => setMode("spread")}
          />
        ))}
      </div>
    </div>
  );
}
