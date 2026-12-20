import Link from "next/link";
import { DocPage } from "./doc-page";

const documents = [
  {
    href: "/docs/api",
    title: "API reference",
    description: "Endpoints, request authentication, retries, and webhooks.",
  },
  {
    href: "/docs/architecture",
    title: "Architecture",
    description: "How a request moves through identity, retrieval, and response.",
  },
  {
    href: "/docs/deployment",
    title: "Deployment",
    description: "Dependencies and checks to complete before production traffic.",
  },
  {
    href: "/docs/usage",
    title: "Pricing and usage",
    description: "Plan prices, request limits, usage reporting, and its boundaries.",
  },
  {
    href: "/docs/monitoring",
    title: "Monitoring",
    description: "Readiness, usage visibility, and operational signals to observe.",
  },
  {
    href: "/docs/security",
    title: "Security overview",
    description: "Data ownership controls and configuration-dependent safeguards.",
  },
];

export default function DocsIndexPage() {
  return (
    <DocPage
      title="Product and integration documentation"
      description="Practical guidance for integrating Cecilia, deploying its service, and understanding its current controls and limits."
    >
      <p>
        These guides describe the product behavior and public integration
        surface. Configuration-specific details should be verified against the
        environment you deploy.
      </p>
      <div className="docs-index-grid">
        {documents.map((document) => (
          <Link
            className="docs-index-item"
            href={document.href}
            key={document.href}
          >
            <span>{document.title}</span>
            <p>{document.description}</p>
          </Link>
        ))}
      </div>
    </DocPage>
  );
}
