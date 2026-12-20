import type { ReactNode } from "react";

export function DocPage({
  eyebrow = "Cecilia documentation",
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <article className="docs-article">
      <header className="docs-article-header">
        <p className="docs-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="docs-lead">{description}</p>
      </header>
      <div className="docs-prose">{children}</div>
    </article>
  );
}
