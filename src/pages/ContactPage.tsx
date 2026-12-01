import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MessageCircle,
  Send,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Reveal from "../components/motion/Reveal";
import HaloDriftButton from "../components/ui/HaloDriftButton";
import MoonlightLightRays from "../components/ui/MoonlightLightRays";
import { handleCardPointerMove } from "../lib/cardSpotlight";
import { GITHUB_URL } from "../lib/links";
import { safeHttpUrl } from "../lib/safeUrl";
import {
  defaultSiteContent,
  fetchSiteContent,
  submitContactMessage,
} from "../lib/supabase-rest";
import { usePageMeta } from "../lib/usePageMeta";

const EMAIL = (
  (import.meta.env.VITE_CONTACT_EMAIL as string | undefined) ?? ""
).trim();

const TOPIC_PRESETS = [
  "Project collaboration",
  "AI/ML opportunity",
  "Yorùbá language tech",
  "Product idea",
];

export default function ContactPage() {
  const [copied, setCopied] = useState(false);
  const [site, setSite] = useState(defaultSiteContent);
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [website, setWebsite] = useState("");
  const formStartedAt = useRef(Date.now());

  useEffect(() => {
    let active = true;
    fetchSiteContent().then((c) => {
      if (active) setSite(c);
    });
    return () => {
      active = false;
    };
  }, []);

  usePageMeta(
    "Contact",
    "Get in touch with Johnson Pedia about AI/ML opportunities, collaborations and research.",
  );

  const chosenEmail = site.contact_email.trim() || EMAIL;
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(chosenEmail)
    ? chosenEmail
    : "";

  async function copyEmail() {
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }

  async function send(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    if (website.trim()) return;
    if (Date.now() - formStartedAt.current < 2500) {
      setError("Please take a moment to review your message before sending.");
      return;
    }
    setSending(true);
    setError("");
    setNotice("");
    try {
      await submitContactMessage(form);
      setNotice("Your message has been sent. Thank you for reaching out.");
      setForm({ name: "", email: "", subject: "", message: "" });
      setWebsite("");
      formStartedAt.current = Date.now();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not send your message. Please try again.",
      );
    } finally {
      setSending(false);
    }
  }

  const socials = [
    { label: "LinkedIn", url: safeHttpUrl(site.linkedin_url) },
    { label: "GitHub", url: safeHttpUrl(site.github_url) ?? GITHUB_URL },
    { label: "Hugging Face", url: safeHttpUrl(site.huggingface_url) },
  ].filter((l): l is { label: string; url: string } => Boolean(l.url));

  const msgLen = form.message.length;
  const minReadyRatio = Math.min(1, msgLen / 10);

  return (
    <div className="page-wrap">
      <section className="page-hero">
        <div className="container">
          <Reveal>
            <p className="label">Contact</p>
            <h1>
              Let's talk about what we can{" "}
              <span className="text-gradient">build.</span>
            </h1>
            <p>
              For AI/ML opportunities, thoughtful collaborations, research
              conversations, or product ideas.
            </p>
          </Reveal>
        </div>
      </section>
      <section className="container contact-content">
        <Reveal>
          <div
            className="contact-panel interactive-card"
            onPointerMove={handleCardPointerMove}
          >
            <div className="contact-panel__head">
              <div className="contact-panel__icon">
                <Send size={22} />
              </div>
              <div>
                <p className="label">Send a message</p>
                <h2>Tell me what you're working on.</h2>
              </div>
            </div>
            <p className="contact-panel__lead">
              Choose a topic or write directly about your idea, role, or
              question and I will respond promptly.
            </p>

            <AnimatePresence mode="wait">
              {error && (
                <motion.p
                  key="error"
                  className="contact-pending"
                  role="alert"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  {error}
                </motion.p>
              )}
              {notice && (
                <motion.div
                  key="notice"
                  className="contact-pending contact-pending--success"
                  role="status"
                  initial={{ opacity: 0, scale: 0.98, y: -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>{notice}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <form className="contact-form" onSubmit={send}>
              <label className="contact-honeypot" aria-hidden="true">
                Leave this field empty
                <input
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </label>

              <div className="contact-topics">
                <span className="contact-topics__label">Quick topic</span>
                <div className="contact-topics__list" role="group" aria-label="Quick subject presets">
                  {TOPIC_PRESETS.map((topic) => {
                    const active =
                      form.subject.toLowerCase() === topic.toLowerCase();
                    return (
                      <button
                        key={topic}
                        type="button"
                        className={`filter-tab contact-topic-btn${active ? " is-active" : ""}`}
                        onClick={() =>
                          setForm((f) => ({
                            ...f,
                            subject: active ? "" : topic,
                          }))
                        }
                      >
                        {topic}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="contact-form__row">
                <label className="contact-field">
                  <span>Your name</span>
                  <input
                    required
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                    placeholder="Alex Rivera"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </label>
                <label className="contact-field">
                  <span>Email address</span>
                  <input
                    required
                    type="email"
                    maxLength={254}
                    autoComplete="email"
                    placeholder="alex@studio.dev"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                  />
                </label>
              </div>
              <label className="contact-field">
                <span>Subject</span>
                <input
                  required
                  minLength={3}
                  maxLength={160}
                  placeholder="What would you like to build or discuss?"
                  value={form.subject}
                  onChange={(e) =>
                    setForm({ ...form, subject: e.target.value })
                  }
                />
              </label>
              <label className="contact-field">
                <span className="contact-field__label-row">
                  <span>Message</span>
                  <span className="contact-field__count">
                    {msgLen} / 5000
                  </span>
                </span>
                <textarea
                  required
                  minLength={10}
                  maxLength={5000}
                  rows={5}
                  placeholder="Share context, timeline, or links..."
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                />
                <span className="contact-field__meter" aria-hidden="true">
                  <span
                    className={`contact-field__meter-fill${minReadyRatio >= 1 ? " is-ready" : ""}`}
                    style={{ transform: `scaleX(${minReadyRatio})` }}
                  />
                </span>
              </label>
              <div className="contact-form__footer">
                <HaloDriftButton disabled={sending} type="submit">
                  {sending ? "Sending…" : "Send message"}{" "}
                  <ArrowUpRight size={16} />
                </HaloDriftButton>
                <p className="contact-privacy">
                  Stored privately solely for replying to your note.
                </p>
              </div>
            </form>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="contact-panel contact-panel--secondary contact-panel--obsidian">
            <MoonlightLightRays />
            <div className="contact-panel__content">
              <div className="contact-panel__icon">
                <MessageCircle size={23} />
              </div>
              <p className="label">Direct channels</p>
              <h2>Continue the conversation.</h2>
              <p>
                Prefer email or browsing recent code directly? Reach out through
                any of the channels below.
              </p>

              {email && (
                <div className="contact-direct-actions">
                  <a className="contact-link-row" href={`mailto:${email}`}>
                    <span>
                      <Mail size={16} aria-hidden="true" /> {email}
                    </span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    className="contact-link-row"
                    onClick={copyEmail}
                  >
                    <span>
                      {copied ? (
                        <Check size={16} aria-hidden="true" />
                      ) : (
                        <Copy size={16} aria-hidden="true" />
                      )}{" "}
                      {copied ? "Email copied to clipboard" : "Copy email address"}
                    </span>
                    <span className="contact-link-row__hint">
                      {copied ? "Done" : "Copy"}
                    </span>
                  </button>
                </div>
              )}

              <div className="contact-social-block">
                <p className="label">Profiles</p>
                <div className="contact-actions">
                  {socials.map((l) => (
                    <a
                      key={l.label}
                      className="contact-social-link"
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>{l.label}</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
