import { type FormEvent, useEffect, useState } from "react";
import {
  ExternalLink,
  LockKeyhole,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from "lucide-react";
import {
  type CmsProject,
  type ContactMessage,
  type SiteContent,
  cmsConfigured,
  defaultSiteContent,
  deleteCmsProject,
  deleteContactMessage,
  fetchAnalytics,
  fetchSiteContent,
  getSession,
  listCmsProjects,
  listContactMessages,
  saveCmsProject,
  saveSiteContent,
  setContactMessageRead,
  signIn,
  signOut,
  uploadProfileImage,
  uploadProjectImage,
  uploadResumePdf,
} from "../lib/supabase-rest";
import Navbar from "../components/layout/Navbar";
import { usePageMeta } from "../lib/usePageMeta";
import { safeHttpUrl } from "../lib/safeUrl";
import { invalidateProjectsCache } from "../features/projects/useProjects";
import "../styles/admin.css";

const emptyProject: CmsProject = {
  title: "",
  slug: "",
  category: "AI / Machine Learning",
  status: "In Progress",
  summary: "",
  description: "",
  technologies: [],
  featured: false,
  visibility: "published",
  live_url: "",
  repository_url: "",
  cover_image_url: "",
};
const statuses = ["Live", "Completed", "Research", "In Progress"];
function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function AdminPage() {
  usePageMeta("Admin", "Private workspace.", { noindex: true });
  const [session, setSession] = useState(getSession());
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [projects, setProjects] = useState<CmsProject[]>([]);
  const [draft, setDraft] = useState<CmsProject | null>(null);
  const [technologiesText, setTechnologiesText] = useState("");
  const [site, setSite] = useState<SiteContent>(defaultSiteContent);
  const [skillsText, setSkillsText] = useState("");
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [analytics, setAnalytics] = useState<{
    total: number;
    recent: { path: string; viewed_at: string }[];
  }>({ total: 0, recent: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmProjectId, setConfirmProjectId] = useState<string | null>(null);
  const [confirmMessageId, setConfirmMessageId] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const [rows, content, inbox, stats] = await Promise.all([
        listCmsProjects(),
        fetchSiteContent(),
        listContactMessages(),
        fetchAnalytics(),
      ]);
      setProjects(rows);
      setSite(content);
      setMessages(inbox);
      setAnalytics(stats);
      setSkillsText(
        content.skills
          .map((skill) => `${skill.name}|${skill.category}|${skill.value}`)
          .join("\n"),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load projects.");
      if (!getSession()) setSession(null);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    if (session) void refresh();
  }, [session]);
  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const s = await signIn(email, password);
      setSession(s);
      setPassword("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign in failed.");
    } finally {
      setLoading(false);
    }
  }
  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const technologies = technologiesText
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      await saveCmsProject({
        ...draft,
        slug: slugify(draft.slug || draft.title),
        technologies,
      });
      invalidateProjectsCache();
      setNotice(
        draft.visibility === "published"
          ? "Project saved and published. It will now appear on the public site."
          : `Project saved as ${draft.visibility}. Change Visibility to Published to show it on the public site.`,
      );
      setDraft(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save project.");
    } finally {
      setLoading(false);
    }
  }
  async function handleDelete(project: CmsProject) {
    if (!project.id) return;
    setLoading(true);
    setError("");
    try {
      await deleteCmsProject(project.id);
      setConfirmProjectId(null);
      setNotice("Project deleted.");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed.");
    } finally {
      setLoading(false);
    }
  }
  function update<K extends keyof CmsProject>(key: K, value: CmsProject[K]) {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  }
  async function handleSiteSave(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const skills = skillsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [name, category, value] = line
            .split("|")
            .map((part) => part.trim());
          return { name, category, value: Number(value) };
        });
      if (
        !skills.length ||
        skills.some(
          (skill) =>
            !skill.name ||
            !skill.category ||
            !Number.isInteger(skill.value) ||
            skill.value < 0 ||
            skill.value > 100,
        )
      )
        throw new Error(
          "Skills must use one line each: Name|Category|Percentage (0–100).",
        );
      await saveSiteContent({ ...site, skills });
      setSite({ ...site, skills });
      setNotice(
        "Site content saved. Public pages will use the updated skills and profile details.",
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save site content.",
      );
    } finally {
      setLoading(false);
    }
  }
  if (!session)
    return (
      <div className="site-shell">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Navbar />
        <main id="main" className="site-main admin-page">
          <section className="admin-login panel">
            <div className="admin-mark">
              <LockKeyhole size={22} />
            </div>
            <p className="label">PRIVATE WORKSPACE</p>
            <h1>Portfolio admin</h1>
            <p className="muted">
              Sign in with the administrator account configured in Supabase.
            </p>
            {!cmsConfigured() && (
              <div className="admin-alert">
                Supabase is not configured yet. Copy `.env.example` to `.env` and
                add your project URL and anon key.
              </div>
            )}
            {error && (
              <div className="admin-alert" role="alert">
                {error}
              </div>
            )}
            <form onSubmit={handleLogin} className="admin-form">
              <label>
                Email
                <input
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </label>
              <button
                className="btn btn--primary"
                disabled={loading || !cmsConfigured()}
                type="submit"
              >
                {loading ? "Signing in…" : "Sign in"}
              </button>
            </form>
            <p className="admin-footnote">
              Admin sign-up is intentionally disabled in this interface. Create
              the administrator account through Supabase.
            </p>
          </section>
        </main>
      </div>
    );
  return (
    <div className="site-shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="site-main admin-page">
        <div className="admin-shell">
        <header className="admin-header">
          <div>
            <p className="label">JOHNSON PEDIA / CMS</p>
            <h1>Project workspace</h1>
            <p className="muted">
              Manage portfolio case studies and publishing status.
            </p>
          </div>
          <button
            className="btn btn--ghost"
            onClick={() => {
              signOut();
              setSession(null);
              setProjects([]);
            }}
          >
            <LogOut size={16} /> Sign out
          </button>
        </header>
        {error && (
          <div className="admin-alert" role="alert">
            {error}
          </div>
        )}
        {notice && (
          <div className="admin-notice" role="status">
            {notice}
          </div>
        )}
        <div className="admin-toolbar">
          <div className="admin-stats">
            <strong>{projects.length}</strong>
            <span>project records</span>
            <strong>
              {projects.filter((p) => p.visibility === "published").length}
            </strong>
            <span>published</span>
          </div>
          <div className="admin-actions">
            <button
              className="btn btn--ghost"
              onClick={() => void refresh()}
              disabled={loading}
            >
              <RefreshCw size={16} /> Refresh
            </button>
            <button
              className="btn btn--primary"
              onClick={() => {
                setDraft({ ...emptyProject });
                setTechnologiesText("");
              }}
            >
              <Plus size={17} /> New project
            </button>
          </div>
        </div>
        <section className="admin-editor panel">
          <div className="admin-editor-heading">
            <div>
              <p className="label">OVERVIEW</p>
              <h2>Traffic & enquiries</h2>
            </div>
          </div>
          <div className="admin-stats">
            <strong>{analytics.total}</strong>
            <span>recent page views (latest 500)</span>
            <strong>{messages.length}</strong>
            <span>messages</span>
            <strong>{messages.filter((m) => !m.is_read).length}</strong>
            <span>unread</span>
          </div>
          <p className="admin-footnote">
            Basic route counts only. No visitor IP addresses, fingerprinting or
            cross-site tracking.
          </p>
        </section>
        <section className="admin-editor panel">
          <div className="admin-editor-heading">
            <div>
              <p className="label">CONTACT INBOX</p>
              <h2>Messages from visitors</h2>
            </div>
          </div>
          {messages.length ? (
            <div className="admin-inbox">
              {messages.map((m) => (
                <article className="admin-project admin-message" key={m.id}>
                  <div className="admin-project-copy">
                    <div className="admin-project-meta">
                      <span
                        className={
                          m.is_read ? "message-read" : "message-unread"
                        }
                      >
                        {m.is_read ? "Read" : "Unread"}
                      </span>
                      <span>·</span>
                      <span>{new Date(m.created_at).toLocaleString()}</span>
                    </div>
                    <h3>{m.subject}</h3>
                    <p>
                      <strong>{m.name}</strong> ·{" "}
                      <a href={`mailto:${m.email}`}>{m.email}</a>
                    </p>
                    <p className="muted admin-message-body">{m.message}</p>
                  </div>
                  <div className="admin-message-actions">
                    <button
                      className="btn btn--ghost"
                      onClick={async () => {
                        try {
                          await setContactMessageRead(m.id, !m.is_read);
                          await refresh();
                        } catch (e) {
                          setError(
                            e instanceof Error
                              ? e.message
                              : "Could not update message.",
                          );
                        }
                      }}
                    >
                      {m.is_read ? "Mark unread" : "Mark read"}
                    </button>
                    {confirmMessageId === m.id ? (
                      <>
                        <button
                          className="btn btn--ghost"
                          type="button"
                          onClick={async () => {
                            setError("");
                            setNotice("");
                            try {
                              await deleteContactMessage(m.id);
                              setMessages((current) =>
                                current.filter((item) => item.id !== m.id),
                              );
                              setConfirmMessageId(null);
                              setNotice("Message permanently deleted.");
                            } catch (e) {
                              setError(
                                e instanceof Error
                                  ? e.message
                                  : "Could not delete message. Check that migration 008 has been run.",
                              );
                            }
                          }}
                        >
                          Confirm delete
                        </button>
                        <button
                          className="btn btn--ghost"
                          type="button"
                          onClick={() => setConfirmMessageId(null)}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        className="icon-button danger"
                        type="button"
                        aria-label={`Delete message from ${m.name}`}
                        title="Delete message"
                        onClick={() => setConfirmMessageId(m.id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="muted">No messages yet.</p>
          )}
        </section>
        <section className="admin-editor panel">
          <div className="admin-editor-heading">
            <div>
              <p className="label">SITE CONTENT</p>
              <h2>Profile, links & skills</h2>
            </div>
          </div>
          <form
            onSubmit={handleSiteSave}
            className="admin-form admin-form-grid"
          >
            <label className="wide">
              Homepage headline
              <input
                value={site.hero_title}
                onChange={(e) =>
                  setSite({ ...site, hero_title: e.target.value })
                }
                maxLength={180}
              />
            </label>
            <label className="wide">
              Homepage introduction
              <textarea
                rows={3}
                value={site.hero_intro}
                onChange={(e) =>
                  setSite({ ...site, hero_intro: e.target.value })
                }
                maxLength={500}
              />
            </label>
            <label className="wide">
              About introduction
              <textarea
                rows={4}
                value={site.about_intro}
                onChange={(e) =>
                  setSite({ ...site, about_intro: e.target.value })
                }
                maxLength={1200}
              />
            </label>
            <label>
              Portrait image URL
              <input
                type="url"
                value={site.portrait_url}
                onChange={(e) =>
                  setSite({ ...site, portrait_url: e.target.value })
                }
                placeholder="Upload below or paste https://…"
              />
            </label>
            <div className="wide admin-upload">
              <label htmlFor="resume-pdf-upload">
                Choose resume PDF from this computer
              </label>
              <input
                id="resume-pdf-upload"
                type="file"
                accept="application/pdf,.pdf"
                disabled={loading}
                onChange={async (e) => {
                  const file = e.currentTarget.files?.[0];
                  e.currentTarget.value = "";
                  if (!file) return;
                  setLoading(true);
                  setError("");
                  setNotice("");
                  try {
                    const url = await uploadResumePdf(file);
                    setSite((current) => ({ ...current, resume_url: url }));
                    setNotice(
                      "Resume PDF uploaded. Save site content to publish the new resume.",
                    );
                  } catch (err) {
                    setError(
                      err instanceof Error
                        ? err.message
                        : "Resume upload failed.",
                    );
                  } finally {
                    setLoading(false);
                  }
                }}
              />
              <p className="admin-footnote">
                PDF only · maximum 10 MB. Choose the file from your PC; it will
                be stored securely in your portfolio's Supabase Storage bucket.
                Save site content after upload.
              </p>
              {site.resume_url && (
                <p className="admin-footnote">
                  Current resume:{" "}
                  <a
                    href={safeHttpUrl(site.resume_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Preview uploaded PDF
                  </a>
                </p>
              )}
            </div>
            <div className="wide admin-upload">
              <label htmlFor="profile-photo-upload">
                Upload profile photograph
              </label>
              <input
                id="profile-photo-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                disabled={loading}
                onChange={async (e) => {
                  const file = e.currentTarget.files?.[0];
                  e.currentTarget.value = "";
                  if (!file) return;
                  setLoading(true);
                  setError("");
                  try {
                    const url = await uploadProfileImage(file);
                    setSite((current) => ({ ...current, portrait_url: url }));
                    setNotice(
                      "Portrait uploaded. Save site content to apply it.",
                    );
                  } catch (err) {
                    setError(
                      err instanceof Error
                        ? err.message
                        : "Portrait upload failed.",
                    );
                  } finally {
                    setLoading(false);
                  }
                }}
              />
              <p className="admin-footnote">
                JPG, PNG, WebP or AVIF · maximum 5 MB.
              </p>
              {site.portrait_url && (
                <div className="admin-image-preview">
                  <img src={site.portrait_url} alt="Profile preview" />
                  <span>Profile photo preview</span>
                </div>
              )}
            </div>
            <label>
              Contact email
              <input
                type="email"
                value={site.contact_email}
                onChange={(e) =>
                  setSite({ ...site, contact_email: e.target.value })
                }
              />
            </label>
            <label>
              LinkedIn URL
              <input
                type="url"
                value={site.linkedin_url}
                onChange={(e) =>
                  setSite({ ...site, linkedin_url: e.target.value })
                }
              />
            </label>
            <label>
              GitHub URL
              <input
                type="url"
                value={site.github_url}
                onChange={(e) =>
                  setSite({ ...site, github_url: e.target.value })
                }
              />
            </label>
            <label>
              Hugging Face URL
              <input
                type="url"
                value={site.huggingface_url}
                onChange={(e) =>
                  setSite({ ...site, huggingface_url: e.target.value })
                }
              />
            </label>
            <label className="wide">
              Skills — one per line: Name|Category|Percentage
              <textarea
                rows={7}
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="Python|Programming|90"
              />
            </label>
            <div className="wide admin-submit">
              <button
                className="btn btn--primary"
                disabled={loading}
                type="submit"
              >
                <Save size={16} />
                {loading ? "Saving…" : "Save site content"}
              </button>
            </div>
          </form>
        </section>
        {draft && (
          <section className="admin-editor panel">
            <div className="admin-editor-heading">
              <div>
                <p className="label">PROJECT EDITOR</p>
                <h2>{draft.id ? "Edit project" : "Create project"}</h2>
              </div>
              <button
                className="btn btn--ghost"
                onClick={() => setDraft(null)}
                type="button"
              >
                Cancel
              </button>
            </div>
            <form onSubmit={handleSave} className="admin-form admin-form-grid">
              <label>
                Project title
                <input
                  value={draft.title}
                  onChange={(e) => {
                    update("title", e.target.value);
                    if (!draft.id && !draft.slug)
                      update("slug", slugify(e.target.value));
                  }}
                  required
                />
              </label>
              <label>
                URL slug
                <input
                  value={draft.slug}
                  onChange={(e) => update("slug", slugify(e.target.value))}
                  required
                  placeholder="project-name"
                />
              </label>
              <label>
                Category
                <input
                  value={draft.category}
                  onChange={(e) => update("category", e.target.value)}
                  required
                />
              </label>
              <label>
                Status
                <select
                  value={draft.status}
                  onChange={(e) => update("status", e.target.value)}
                >
                  {statuses.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="wide">
                Short summary
                <textarea
                  rows={2}
                  value={draft.summary}
                  onChange={(e) => update("summary", e.target.value)}
                  required
                />
              </label>
              <label className="wide">
                Case study description
                <textarea
                  rows={4}
                  value={draft.description}
                  onChange={(e) => update("description", e.target.value)}
                  required
                />
              </label>
              <label className="wide">
                Technologies (separate with commas)
                <input
                  type="text"
                  value={technologiesText}
                  onChange={(e) => setTechnologiesText(e.target.value)}
                  placeholder="Python, React, PyTorch, LangChain"
                  autoComplete="off"
                />
                <small className="admin-footnote">
                  You can type spaces freely. Separate each technology with a
                  comma, for example: React, Next.js, PyTorch.
                </small>
              </label>
              <label>
                Live URL
                <input
                  type="url"
                  value={draft.live_url || ""}
                  onChange={(e) => update("live_url", e.target.value)}
                  placeholder="https://…"
                />
              </label>
              <label>
                Repository URL
                <input
                  type="url"
                  value={draft.repository_url || ""}
                  onChange={(e) => update("repository_url", e.target.value)}
                  placeholder="https://github.com/…"
                />
              </label>
              <label className="wide">
                Cover image URL
                <input
                  type="url"
                  value={draft.cover_image_url || ""}
                  onChange={(e) => update("cover_image_url", e.target.value)}
                  placeholder="https://…"
                />
              </label>
              <div className="wide admin-upload">
                <label htmlFor="project-cover-upload">
                  Or upload a cover image
                </label>
                <input
                  id="project-cover-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  disabled={loading}
                  onChange={async (e) => {
                    const file = e.currentTarget.files?.[0];
                    e.currentTarget.value = "";
                    if (!file) return;
                    setLoading(true);
                    setError("");
                    setNotice("");
                    try {
                      const url = await uploadProjectImage(file);
                      update("cover_image_url", url);
                      setNotice(
                        "Image uploaded. Save the project to publish the new cover URL.",
                      );
                    } catch (err) {
                      setError(
                        err instanceof Error
                          ? err.message
                          : "Image upload failed.",
                      );
                    } finally {
                      setLoading(false);
                    }
                  }}
                />
                <p className="admin-footnote">
                  JPG, PNG, WebP or AVIF · maximum 5 MB. Images are stored in
                  your Supabase Storage bucket.
                </p>
                {safeHttpUrl(draft.cover_image_url) && (
                  <div className="admin-image-preview">
                    <img
                      src={safeHttpUrl(draft.cover_image_url)}
                      alt="Project cover preview"
                    />
                    <span>Current cover preview</span>
                  </div>
                )}
              </div>
              <label>
                Visibility
                <select
                  value={draft.visibility}
                  onChange={(e) =>
                    update(
                      "visibility",
                      e.target.value as CmsProject["visibility"],
                    )
                  }
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
                <small className="admin-footnote">
                  Only Published projects appear on the public Projects page.
                  New projects default to Published.
                </small>
              </label>
              <label className="admin-check">
                <input
                  type="checkbox"
                  checked={draft.featured}
                  onChange={(e) => update("featured", e.target.checked)}
                />{" "}
                Feature on home page
              </label>
              <div className="wide admin-submit">
                <button
                  className="btn btn--primary"
                  disabled={loading}
                  type="submit"
                >
                  <Save size={16} />
                  {loading ? "Saving…" : "Save project"}
                </button>
              </div>
            </form>
          </section>
        )}
        <section className="admin-list">
          {loading && !projects.length ? (
            <p className="muted">Loading projects…</p>
          ) : projects.length ? (
            projects.map((project) => (
              <article
                className="admin-project panel"
                key={project.id || project.slug}
              >
                <div className="admin-project-copy">
                  <div className="admin-project-meta">
                    <span
                      className={`status-dot status-${project.visibility}`}
                    />
                    <span>{project.visibility}</span>
                    <span>·</span>
                    <span>{project.status}</span>
                  </div>
                  <h3>{project.title}</h3>
                  <p className="muted">{project.summary}</p>
                  <div className="tag-row">
                    {project.technologies.map((tag) => (
                      <span className="tag" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="admin-project-actions">
                  <button
                    className="btn btn--ghost"
                    onClick={() => {
                      setDraft({
                        ...project,
                        technologies: [...project.technologies],
                      });
                      setTechnologiesText(project.technologies.join(", "));
                    }}
                  >
                    Edit
                  </button>
                  {safeHttpUrl(project.live_url) && (
                    <a
                      className="btn btn--ghost"
                      aria-label={`Open ${project.title} live site`}
                      href={safeHttpUrl(project.live_url)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink size={15} />
                    </a>
                  )}
                  {project.id &&
                    (confirmProjectId === project.id ? (
                      <>
                        <button
                          className="btn btn--ghost"
                          type="button"
                          onClick={() => void handleDelete(project)}
                        >
                          Confirm delete
                        </button>
                        <button
                          className="btn btn--ghost"
                          type="button"
                          onClick={() => setConfirmProjectId(null)}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        className="icon-button danger"
                        type="button"
                        aria-label={`Delete ${project.title}`}
                        onClick={() => setConfirmProjectId(project.id!)}
                      >
                        <Trash2 size={16} />
                      </button>
                    ))}
                </div>
              </article>
            ))
          ) : (
            <div className="empty-state">
              <h2>No CMS projects yet</h2>
              <p>
                Create your first record, or run the SQL setup script to prepare
                the database.
              </p>
            </div>
          )}
        </section>
        <p className="admin-footnote">
          Changes are stored in Supabase. Database row-level security must be
          enabled and configured before using this dashboard in production.
        </p>
      </div>
    </main>
    </div>
  );
}
