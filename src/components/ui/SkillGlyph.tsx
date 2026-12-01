export default function SkillGlyph({
  id,
  size = 28,
}: {
  id: string;
  size?: number;
}) {
  switch (id) {
    case "python":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <path
            d="M22 10c-5.5 0-5.2 2.4-5.2 2.4v2.5h5.3v.8H14.5S11 15.3 11 20.8s3.1 5.3 3.1 5.3h1.8v-2.6s-.1-3.1 3-3.1h5.2s2.9.1 2.9-2.8v-4.8S27.5 10 22 10zm-2.9 1.6a1 1 0 110 2 1 1 0 010-2z"
            fill="currentColor"
          />
          <path
            d="M26 38c5.5 0 5.2-2.4 5.2-2.4v-2.5h-5.3v-.8h7.6S37 32.7 37 27.2s-3.1-5.3-3.1-5.3h-1.8v2.6s.1 3.1-3 3.1h-5.2s-2.9-.1-2.9 2.8v4.8S20.5 38 26 38zm2.9-1.6a1 1 0 110-2 1 1 0 010 2z"
            fill="#FFD43B"
          />
        </svg>
      );
    case "javascript":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <rect
            x="10"
            y="10"
            width="28"
            height="28"
            rx="5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path
            d="M21 20v10.5c0 2.1-1.1 3.2-2.9 3.2-1.3 0-2.2-.6-2.8-1.5M26.5 31.8c.8 1.2 2 1.9 3.6 1.9 1.9 0 3.2-1 3.2-2.5 0-1.6-1.1-2.2-3-3l-1-.4c-1.7-.7-2.6-1.4-2.6-3 0-1.6 1.3-2.7 3.1-2.7 1.4 0 2.4.5 3.1 1.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </svg>
      );
    case "typescript":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <rect
            x="10"
            y="10"
            width="28"
            height="28"
            rx="5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path
            d="M14.5 21.5h8.5M18.75 21.5V33M26 31.8c.8 1.1 1.9 1.7 3.4 1.7 1.8 0 3-.9 3-2.3 0-1.4-.9-2-2.7-2.7l-.9-.4c-1.6-.7-2.5-1.4-2.5-2.9 0-1.5 1.2-2.5 2.9-2.5 1.3 0 2.3.5 2.9 1.4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "pytorch":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <path
            d="M31.8 16.2a11.5 11.5 0 11-16.2 0l4.6-4.6 2.1 2.1-4.6 4.6a8.5 8.5 0 1012 0l2.1-2.1z"
            fill="currentColor"
          />
          <circle cx="28.3" cy="12.7" r="2.2" fill="#FFCB9A" />
        </svg>
      );
    case "tensorflow":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <path
            d="M23 11L11 17.8v6.1l7.5-4.3v16.5l4.5 2.6V11zm2 0v27.7l4.5-2.6v-8.8l4.5 2.6v-5.2l-4.5-2.6v-3.5l7.5 4.3v-6.1L25 11z"
            fill="currentColor"
          />
        </svg>
      );
    case "huggingface":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <circle
            cx="24"
            cy="23"
            r="11"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <circle cx="20" cy="20.5" r="1.6" fill="currentColor" />
          <circle cx="28" cy="20.5" r="1.6" fill="currentColor" />
          <path
            d="M19.5 25.8c1.3 2 3.1 2.8 4.5 2.8s3.2-.8 4.5-2.8M13.5 31c1.8-1 3-.3 3.5 1.2M34.5 31c-1.8-1-3-.3-3.5 1.2"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "yolo":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <path
            d="M11 17v-6h6M31 11h6v6M37 31v6h-6M17 37h-6v-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <rect
            x="17"
            y="17"
            width="14"
            height="14"
            rx="2.5"
            fill="none"
            stroke="#FFCB9A"
            strokeWidth="2"
          />
          <circle cx="24" cy="24" r="2.6" fill="currentColor" />
        </svg>
      );
    case "llm-finetuning":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <circle
            cx="24"
            cy="14"
            r="3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle
            cx="14.5"
            cy="31"
            r="3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle
            cx="33.5"
            cy="31"
            r="3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M22.3 16.5l-6.1 11.8M25.7 16.5l6.1 11.8M17.5 31h13"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="24" cy="25" r="2.2" fill="#FFCB9A" />
        </svg>
      );
    case "yoruba-nlp":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <path
            d="M12 15h24a2 2 0 012 2v13a2 2 0 01-2 2H22l-6 5v-5h-4a2 2 0 01-2-2V17a2 2 0 012-2z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path
            d="M18 22h12M18 26.5h7"
            stroke="#FFCB9A"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M22 18.5l2-1.5 2 1.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "wav2vec":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <path
            d="M11 24v0M16 18v12M21 12v24M26 16v16M31 13v22M36 20v8"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "voice-assistant":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <rect
            x="20"
            y="10"
            width="8"
            height="16"
            rx="4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path
            d="M14.5 22a9.5 9.5 0 0019 0M24 31.5v5.5M19 37h10"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "rag-systems":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <path
            d="M13 13h11l5 5v17H13V13z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
          />
          <circle
            cx="31"
            cy="29"
            r="5.5"
            fill="#0b1222"
            stroke="#FFCB9A"
            strokeWidth="2.1"
          />
          <path
            d="M35 33l3.5 3.5M17 21h8M17 25.5h6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "langchain":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <path
            d="M19.5 28.5l-2.8 2.8a4.5 4.5 0 01-6.4-6.4l4.2-4.2a4.5 4.5 0 016.4 0M28.5 19.5l2.8-2.8a4.5 4.5 0 016.4 6.4l-4.2 4.2a4.5 4.5 0 01-6.4 0M20.5 27.5l7-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case "groq-cohere":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <path
            d="M26 10l-12 16h9l-1 12 12-16h-9l1-12z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "postgresql":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <ellipse
            cx="24"
            cy="15"
            rx="11"
            ry="4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path
            d="M13 15v18c0 2.5 4.9 4.5 11 4.5s11-2 11-4.5V15M13 24c0 2.5 4.9 4.5 11 4.5s11-2 11-4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
        </svg>
      );
    case "supabase":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <path
            d="M26.5 36.5c-.9 1.1-2.7.5-2.7-.9V24.5h11.3c1.6 0 2.5 1.8 1.5 3l-10.1 9z"
            fill="currentColor"
          />
          <path
            d="M21.5 11.5c.9-1.1 2.7-.5 2.7.9v11.1H12.9c-1.6 0-2.5-1.8-1.5-3l10.1-9z"
            fill="#78E5F2"
            opacity="0.88"
          />
        </svg>
      );
    case "sqlalchemy":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <rect
            x="12"
            y="13"
            width="24"
            height="6.5"
            rx="2"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <rect
            x="12"
            y="22.5"
            width="24"
            height="6.5"
            rx="2"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M16 32h16M24 29v6"
            stroke="#FFCB9A"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "faiss-chroma":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <polygon
            points="24,10 36,17 36,31 24,38 12,31 12,17"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
          />
          <polygon
            points="24,17 30,20.5 30,27.5 24,31 18,27.5 18,20.5"
            fill="none"
            stroke="#FFCB9A"
            strokeWidth="1.8"
          />
          <circle cx="24" cy="24" r="2.2" fill="currentColor" />
        </svg>
      );
    case "fastapi":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <circle
            cx="24"
            cy="24"
            r="13"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path
            d="M25.5 15L19 25h5.5l-2 8 6.5-10H23.5l2-8z"
            fill="currentColor"
          />
        </svg>
      );
    case "flask":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <path
            d="M20 12h8M21.5 12v7.2l-6.8 11.6a3 3 0 002.6 4.5h13.4a3 3 0 002.6-4.5l-6.8-11.6V12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M17.5 28h13" stroke="#78E5F2" strokeWidth="2" />
        </svg>
      );
    case "nodejs":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <polygon
            points="24,10 36,17 36,31 24,38 12,31 12,17"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path
            d="M19 28V20l10 8v-8"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "react":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <circle cx="24" cy="24" r="2.6" fill="currentColor" />
          <ellipse
            cx="24"
            cy="24"
            rx="14"
            ry="5.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <ellipse
            cx="24"
            cy="24"
            rx="14"
            ry="5.5"
            transform="rotate(60 24 24)"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <ellipse
            cx="24"
            cy="24"
            rx="14"
            ry="5.5"
            transform="rotate(120 24 24)"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </svg>
      );
    case "vite":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <path
            d="M12 13l12 24L36 13l-12 3.2L12 13z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M26 11l-5 11h4l-2 9 7-12h-4l2-8z" fill="#FFCB9A" />
        </svg>
      );
    case "deploy-platforms":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <path
            d="M15 32h19a6 6 0 001.2-11.9 8.5 8.5 0 00-16.4-2.5A6.5 6.5 0 0015 32z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M24 21v7m-3-3l3-4 3 4"
            fill="none"
            stroke="#FFCB9A"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "git-github":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <circle
            cx="17"
            cy="15"
            r="3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <circle
            cx="17"
            cy="33"
            r="3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <circle
            cx="31"
            cy="23"
            r="3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path
            d="M17 18v12M20 32c6 0 11-2 11-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
        </svg>
      );
    case "vscode-jupyter":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <path
            d="M19 17l-7 7 7 7M29 17l7 7-7 7M26 14l-4 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "paddleocr":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <rect
            x="11"
            y="13"
            width="26"
            height="22"
            rx="3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          <path
            d="M16 21h16M16 27h10"
            stroke="#78E5F2"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "agentic-mlops":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <circle
            cx="24"
            cy="24"
            r="4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
          />
          <path
            d="M24 11v5M24 32v5M11 24h5M32 24h5M14.8 14.8l3.5 3.5M29.7 29.7l3.5 3.5M33.2 14.8l-3.5 3.5M18.3 29.7l-3.5 3.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <path
            d="M13 24c2.5-7 5-7 7.5 0s5 7 7.5 0 4.5-6 7 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="24" cy="14" r="2" fill="#FFCB9A" />
          <circle cx="24" cy="34" r="2" fill="#78E5F2" />
        </svg>
      );
  }
}
