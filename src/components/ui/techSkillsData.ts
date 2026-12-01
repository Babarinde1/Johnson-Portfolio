export type SkillGroupId =
  | "all"
  | "languages"
  | "ml"
  | "nlp"
  | "rag"
  | "data"
  | "backend"
  | "frontend"
  | "cloud"
  | "learning";

export type TechSkill = {
  id: string;
  name: string;
  group: Exclude<SkillGroupId, "all">;
  groupLabel: string;
  detail: string;
  accent: string;
  badge?: string;
};

export const SKILL_GROUPS: { id: SkillGroupId; label: string }[] = [
  { id: "all", label: "All stack" },
  { id: "languages", label: "Languages" },
  { id: "ml", label: "ML & DL" },
  { id: "nlp", label: "NLP & Speech" },
  { id: "rag", label: "RAG & LLMs" },
  { id: "data", label: "Data & Vector" },
  { id: "backend", label: "Backend & APIs" },
  { id: "frontend", label: "Frontend" },
  { id: "cloud", label: "Cloud & Tools" },
  { id: "learning", label: "Planned & Learning" },
];

export const TECH_SKILLS: TechSkill[] = [
  {
    id: "python",
    name: "Python",
    group: "languages",
    groupLabel: "Languages",
    detail: "Main language · 100+ tutored",
    accent: "#4B8BBE",
  },
  {
    id: "javascript",
    name: "JavaScript",
    group: "languages",
    groupLabel: "Languages",
    detail: "ESNext · DOM & async runtime",
    accent: "#F7DF1E",
  },
  {
    id: "typescript",
    name: "TypeScript",
    group: "languages",
    groupLabel: "Languages",
    detail: "Strict typed apps & APIs",
    accent: "#3178C6",
  },
  {
    id: "pytorch",
    name: "PyTorch",
    group: "ml",
    groupLabel: "ML & DL",
    detail: "GPT-2 & DeepSeek from scratch",
    accent: "#EE4C2C",
  },
  {
    id: "tensorflow",
    name: "TensorFlow",
    group: "ml",
    groupLabel: "ML & DL",
    detail: "CNN crop classifier · 91% acc",
    accent: "#FF6F00",
  },
  {
    id: "huggingface",
    name: "Hugging Face",
    group: "ml",
    groupLabel: "ML & DL",
    detail: "Transformers · training & hub",
    accent: "#FFD21E",
  },
  {
    id: "yolo",
    name: "YOLO Vision",
    group: "ml",
    groupLabel: "ML & DL",
    detail: "OMR paper · IJERT Dec 2025",
    accent: "#78E5F2",
  },
  {
    id: "llm-finetuning",
    name: "LoRA & GGUF",
    group: "ml",
    groupLabel: "ML & DL",
    detail: "LLaMA & Qwen for Yorùbá",
    accent: "#A58CFF",
  },
  {
    id: "yoruba-nlp",
    name: "Yorùbá NLP",
    group: "nlp",
    groupLabel: "NLP & Speech",
    detail: "Low-resource tone & dialect AI",
    accent: "#78E5F2",
  },
  {
    id: "wav2vec",
    name: "Wav2Vec2.0",
    group: "nlp",
    groupLabel: "NLP & Speech",
    detail: "ASR & speech representation",
    accent: "#7398FF",
  },
  {
    id: "voice-assistant",
    name: "Voice & TTS",
    group: "nlp",
    groupLabel: "NLP & Speech",
    detail: "Pedia & Windows assistant",
    accent: "#FFCB9A",
  },
  {
    id: "rag-systems",
    name: "RAG Systems",
    group: "rag",
    groupLabel: "RAG & LLMs",
    detail: "ReadlyAI · cited retrieval",
    accent: "#78E5F2",
  },
  {
    id: "langchain",
    name: "LangChain",
    group: "rag",
    groupLabel: "RAG & LLMs",
    detail: "LLM orchestration & adapters",
    accent: "#4ADE80",
  },
  {
    id: "groq-cohere",
    name: "Groq & Cohere",
    group: "rag",
    groupLabel: "RAG & LLMs",
    detail: "Fast inference & embeddings",
    accent: "#FB923C",
  },
  {
    id: "postgresql",
    name: "PostgreSQL",
    group: "data",
    groupLabel: "Data & Vector",
    detail: "Postgres + pgvector indexing",
    accent: "#60A5FA",
  },
  {
    id: "supabase",
    name: "Supabase",
    group: "data",
    groupLabel: "Data & Vector",
    detail: "Auth, Storage & REST CMS",
    accent: "#3ECF8E",
  },
  {
    id: "sqlalchemy",
    name: "SQLAlchemy",
    group: "data",
    groupLabel: "Data & Vector",
    detail: "ORM & Alembic migrations",
    accent: "#F87171",
  },
  {
    id: "faiss-chroma",
    name: "FAISS & Chroma",
    group: "data",
    groupLabel: "Data & Vector",
    detail: "Dense vector similarity search",
    accent: "#A78BFA",
  },
  {
    id: "fastapi",
    name: "FastAPI",
    group: "backend",
    groupLabel: "Backend & APIs",
    detail: "ElectionTruth AI · RBAC backend",
    accent: "#14B8A6",
  },
  {
    id: "flask",
    name: "Flask",
    group: "backend",
    groupLabel: "Backend & APIs",
    detail: "ML inference & OMR APIs",
    accent: "#CBD5E1",
  },
  {
    id: "nodejs",
    name: "Node.js",
    group: "backend",
    groupLabel: "Backend & APIs",
    detail: "Server runtimes & REST endpoints",
    accent: "#68A063",
  },
  {
    id: "react",
    name: "React",
    group: "frontend",
    groupLabel: "Frontend",
    detail: "Interactive UIs & glass surfaces",
    accent: "#61DAFB",
  },
  {
    id: "vite",
    name: "Vite",
    group: "frontend",
    groupLabel: "Frontend",
    detail: "Instant dev server & bundling",
    accent: "#C084FC",
  },
  {
    id: "deploy-platforms",
    name: "Render & Vercel",
    group: "cloud",
    groupLabel: "Cloud & Tools",
    detail: "Render, Vercel & Netlify deploys",
    accent: "#78E5F2",
  },
  {
    id: "git-github",
    name: "Git & GitHub",
    group: "cloud",
    groupLabel: "Cloud & Tools",
    detail: "Branching, PRs & releases",
    accent: "#F05032",
  },
  {
    id: "vscode-jupyter",
    name: "VS Code & Jupyter",
    group: "cloud",
    groupLabel: "Cloud & Tools",
    detail: "Notebooks, venvs & debugging",
    accent: "#38BDF8",
  },
  {
    id: "paddleocr",
    name: "PaddleOCR",
    group: "learning",
    groupLabel: "Planned & Learning",
    detail: "Blueprint · ElectionTruth AI",
    accent: "#94A3B8",
    badge: "Planned",
  },
  {
    id: "agentic-mlops",
    name: "Agentic AI & MLOps",
    group: "learning",
    groupLabel: "Planned & Learning",
    detail: "Learning · DSA & system scale",
    accent: "#FFCB9A",
    badge: "Learning",
  },
  {
    id: "xtts-styletts",
    name: "XTTS & StyleTTS2",
    group: "learning",
    groupLabel: "Planned & Learning",
    detail: "Learning · Yorùbá voice TTS",
    accent: "#C084FC",
    badge: "Learning",
  },
];
