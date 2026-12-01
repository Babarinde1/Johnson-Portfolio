import {
  ArrowUpRight,
  FlaskConical,
  GitBranch,
  NotebookPen,
} from "lucide-react";
import { Link } from "react-router-dom";
import Reveal from "../components/motion/Reveal";
import { useProjects } from "../features/projects/useProjects";
import { handleCardPointerMove } from "../lib/cardSpotlight";
import { usePageMeta } from "../lib/usePageMeta";

export default function LabPage() {
  const { projects } = useProjects();
  usePageMeta(
    "Lab",
    "Experiments, prototypes and technical notes: work that is still evolving, labelled by maturity.",
  );
  const research = projects.filter(
    (project) =>
      project.status === "Research" || project.status === "In Progress",
  );
  return (
    <div className="page-wrap">
      <section className="page-hero">
        <div className="container">
          <Reveal>
            <p className="label">Research / experiments / notes</p>
            <h1>
              The work behind <span className="text-gradient">the output.</span>
            </h1>
            <p>
              A place for experiments, implementation notes, and work that is
              still evolving.
            </p>
          </Reveal>
        </div>
      </section>
      <section className="container page-content">
        <div className="lab-intro">
          <Reveal>
            <article
              className="focus-card interactive-card"
              onPointerMove={handleCardPointerMove}
            >
              <div className="focus-card__icon">
                <FlaskConical />
              </div>
              <h3>Experiments</h3>
              <p>
                Model exploration and evaluation, with limitations clearly
                stated.
              </p>
            </article>
          </Reveal>
          <Reveal delay={0.08}>
            <article
              className="focus-card interactive-card"
              onPointerMove={handleCardPointerMove}
            >
              <div className="focus-card__icon">
                <GitBranch />
              </div>
              <h3>Systems</h3>
              <p>
                Architecture decisions, pipelines, and lessons from
                implementation.
              </p>
            </article>
          </Reveal>
          <Reveal delay={0.16}>
            <article
              className="focus-card interactive-card"
              onPointerMove={handleCardPointerMove}
            >
              <div className="focus-card__icon">
                <NotebookPen />
              </div>
              <h3>Technical notes</h3>
              <p>
                Short write-ups that make the process easier to reproduce and
                improve.
              </p>
            </article>
          </Reveal>
        </div>
        <div className="lab-list">
          <Reveal>
            <h2>Current research and prototypes</h2>
          </Reveal>
          {research.map((project, index) => (
            <Reveal key={project.slug} delay={Math.min(index * 0.08, 0.24)}>
              <Link
                className="lab-row interactive-card"
                to={`/projects/${project.slug}`}
                onPointerMove={handleCardPointerMove}
              >
                <div>
                  <span
                    className={`status status--${project.status.toLowerCase().replace(/ /g, "-")}`}
                  >
                    {project.status}
                  </span>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                </div>
                <span className="lab-row__category">
                  {project.category} <ArrowUpRight size={15} aria-hidden="true" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
        <p className="muted-copy">
          This page distinguishes ongoing work from completed results. Research
          metrics and publication links will be added only after verification.
        </p>
      </section>
    </div>
  );
}
