import type { Decision, PortfolioBlock, PortfolioImage } from "@/content/portfolio/types";
import { cn } from "@/lib/utils/cn";
import { PortfolioPicture } from "./portfolio-picture";
import styles from "./portfolio.module.css";

const COLUMN = "(min-width: 1760px) 1120px, (min-width: 1024px) 64vw, 92vw";
const PHONE = "(min-width: 768px) 20vw, 60vw";

function Screens({ images }: { images: readonly PortfolioImage[] }): React.ReactElement {
  return (
    // Focusable: on phones the strip scrolls sideways, and keyboards need a way in.
    <div className={styles.screens} role="group" aria-label="App screens" tabIndex={0}>
      {images.map((image) => (
        <PortfolioPicture key={image.key} image={image} sizes={PHONE} className={styles.phone} />
      ))}
    </div>
  );
}

function DecisionItem({ item }: { item: Decision }): React.ReactElement {
  return (
    <li className={styles.decision}>
      <h3 className="text-heading-lg font-semibold tracking-tight text-balance">{item.title}</h3>
      <p className={styles.prose}>{item.body}</p>
      {item.image && <PortfolioPicture image={item.image} sizes={COLUMN} className={styles.reveal} />}
      {item.screens && <Screens images={item.screens} />}
    </li>
  );
}

/* One piece of a case-study section, in the order the content lists them. */
export function PortfolioBlockView({ block }: { block: PortfolioBlock }): React.ReactElement {
  switch (block.kind) {
    case "text":
      return (
        <div className={styles.prose}>
          {block.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      );
    case "points":
      return (
        <dl className={styles.points}>
          {block.items.map((item) => (
            <div key={item.title}>
              <dt>{item.title}</dt>
              <dd>{item.body}</dd>
            </div>
          ))}
        </dl>
      );
    case "quotes":
      return (
        <div className={styles.quotes}>
          {block.items.map((quote) => (
            <blockquote key={quote} className="text-heading-md font-medium text-pretty">
              “{quote}”
            </blockquote>
          ))}
        </div>
      );
    case "questions":
      return (
        <ul className={styles.questions}>
          {block.items.map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ul>
      );
    case "paths":
      return (
        <div className={styles.paths}>
          {block.items.map((path) => (
            <div key={path.title}>
              <h3 className="font-semibold">{path.title}</h3>
              <ol>
                {path.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      );
    case "image":
    case "screens":
      return (
        <figure className={cn(block.kind === "image" && styles.reveal)}>
          {block.kind === "image" ? <PortfolioPicture image={block.image} sizes={COLUMN} /> : <Screens images={block.images} />}
          {block.caption && <figcaption className="mt-3 text-body-sm text-ink-500">{block.caption}</figcaption>}
        </figure>
      );
    case "decisions":
      return (
        <ul className={styles.decisions}>
          {block.items.map((item) => (
            <DecisionItem key={item.title} item={item} />
          ))}
        </ul>
      );
  }
}
