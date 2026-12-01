import Reveal from "../motion/Reveal";
import TechStackTrail from "./TechStackTrail";

export default function SkillsSection() {
  return (
    <section className="section skills-section" aria-labelledby="skills-title">
      <div className="container">
        <Reveal className="section-heading section-heading--split">
          <div>
            <p className="label">Technical toolkit</p>
            <h2 id="skills-title">
              Skills built through{" "}
              <span className="text-gradient">hands-on work.</span>
            </h2>
          </div>
          <p className="section-heading__aside">
            Sweep across the interactive stage below to explore the languages,
            ML frameworks, vector databases, and tools powering my projects.
          </p>
        </Reveal>
        <TechStackTrail />
      </div>
    </section>
  );
}
