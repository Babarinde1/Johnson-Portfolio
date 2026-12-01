import { ArrowUpRight, Code2, GraduationCap, Lightbulb } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "../components/motion/Reveal";
import LiquidRevealPortrait from "../components/ui/LiquidRevealPortrait";
import SkillsSection from "../components/ui/SkillsSection";
import { handleCardPointerMove } from "../lib/cardSpotlight";
import { safeHttpUrl } from "../lib/safeUrl";
import { defaultSiteContent, fetchSiteContent } from "../lib/supabase-rest";
import { usePageMeta } from "../lib/usePageMeta";

export default function AboutPage() {
  const [site, setSite] = useState(defaultSiteContent);
  useEffect(() => {
    let active = true;
    fetchSiteContent().then((content) => {
      if (active) setSite(content);
    });
    return () => {
      active = false;
    };
  }, []);
  usePageMeta(
    "About",
    "Babarinde Johnson Omotayo: a Food Science graduate building practical AI systems, language technology and computer vision tools.",
  );
  const portrait =
    safeHttpUrl(site.portrait_url) ||
    (__HAS_PORTRAIT__ ? "/portrait.jpg" : "/portrait-default.webp");

  return (
    <div className="page-wrap">
      <section className="page-hero">
        <div className="container">
          <Reveal>
            <p className="label">A little about me</p>
            <h1>
              Curiosity, turned into{" "}
              <span className="text-gradient">working software.</span>
            </h1>
            <p>
              I’m Babarinde Johnson Omotayo, a developer focused on practical AI
              systems, language technology, and tools that solve real problems.
            </p>
          </Reveal>
        </div>
      </section>
      <section className="container about-intro">
        <Reveal>
          <LiquidRevealPortrait
            src={portrait}
            alt="Portrait of Johnson Pedia"
          />
        </Reveal>
        <Reveal>
          <p className="label">The journey</p>
          <h2>Building across disciplines.</h2>
          <p>{site.about_intro}</p>
          <p>
            I enjoy moving between experimentation and implementation:
            understanding a problem, choosing a workable approach, testing the
            result, and being clear about what still needs improvement.
          </p>
          <p>
            My current focus is growing as an AI/ML engineer while building
            useful products and contributing to language technology that serves
            more communities.
          </p>
          <Link className="text-link" to="/projects">
            See the work <ArrowUpRight size={16} />
          </Link>
        </Reveal>
      </section>
      <section className="section values-section">
        <div className="container">
          <Reveal>
            <p className="label">How I work</p>
            <h2>Principles behind the projects.</h2>
          </Reveal>
          <div className="focus-grid">
            <Reveal>
              <article
                className="focus-card interactive-card"
                onPointerMove={handleCardPointerMove}
              >
                <div className="focus-card__icon">
                  <Code2 />
                </div>
                <h3>Build to learn</h3>
                <p>
                  I learn by implementing systems, debugging real constraints,
                  and documenting what works.
                </p>
              </article>
            </Reveal>
            <Reveal delay={0.08}>
              <article
                className="focus-card interactive-card"
                onPointerMove={handleCardPointerMove}
              >
                <div className="focus-card__icon">
                  <Lightbulb />
                </div>
                <h3>Be honest about evidence</h3>
                <p>
                  Experiments, prototypes, and live products have different
                  levels of maturity. I aim to label them clearly.
                </p>
              </article>
            </Reveal>
            <Reveal delay={0.16}>
              <article
                className="focus-card interactive-card"
                onPointerMove={handleCardPointerMove}
              >
                <div className="focus-card__icon">
                  <GraduationCap />
                </div>
                <h3>Keep improving</h3>
                <p>
                  I’m committed to strengthening fundamentals and making
                  projects more reliable, useful, and measurable.
                </p>
              </article>
            </Reveal>
          </div>
        </div>
      </section>
      <SkillsSection />
    </div>
  );
}
