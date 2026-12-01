import Link from "next/link";
import type { CSSProperties } from "react";
import { showcaseProjects as projects, projectHref } from "@/content/projects";
import { ribbon } from "@/lib/motion/tokens";
import styles from "./project-ribbon.module.css";
import { RibbonStage } from "./ribbon-stage";

/*
 * Section 2: selected work printed along a strip of white paper that bends like a gliding
 * snake. The section is one pinned screen plus the scroll that slides the ribbon across it.
 * Project names are also real text here for search engines and screen readers.
 */
export function ProjectRibbon(): React.ReactElement {
  return (
    <section
      id="work"
      data-surface="light"
      aria-labelledby="work-title"
      className={styles.section}
      style={{ "--travel": ribbon.travelVh } as CSSProperties}
    >
      <RibbonStage projects={projects} />

      <div className="sr-only">
        <h2 id="work-title">Selected work</h2>
        <ol>
          {projects.map((project) => (
            <li key={project.slug}>
              <Link prefetch={false} href={projectHref(project)}>
                {project.playHref ? "Play " : ""}{project.title}: {project.category}
              </Link>
              . {project.description ?? project.alt}.
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
