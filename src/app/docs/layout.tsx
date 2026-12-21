import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import ThemeToggle from "../theme-toggle";

export const metadata: Metadata = {
  title: {
    default: "Documentation",
    template: "%s | Cecilia Docs",
  },
  description:
    "Product, integration, deployment, usage, monitoring, and security documentation for Cecilia.",
};

const docsLinks = [
  { href: "/docs", label: "Overview" },
  { href: "/docs/api", label: "API reference" },
  { href: "/docs/architecture", label: "Architecture" },
  { href: "/docs/deployment", label: "Deployment" },
  { href: "/docs/usage", label: "Pricing and usage" },
  { href: "/docs/monitoring", label: "Monitoring" },
  { href: "/docs/security", label: "Security overview" },
];

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="docs-site">
      <header className="docs-header">
        <Link aria-label="Cecilia home" className="docs-brand" href="/">
          <Image
            alt="Cecilia"
            height={390}
            src="/cecilia-logo.png"
            width={1060}
          />
        </Link>
        <div className="docs-header-actions">
          <Link className="docs-home-link" href="/">
            Back to Cecilia
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <div className="docs-shell">
        <aside aria-label="Documentation navigation" className="docs-sidebar">
          <p className="docs-sidebar-title">Documentation</p>
          <nav>
            {docsLinks.map((item) => (
              <Link href={item.href} key={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="docs-main">{children}</main>
      </div>
      <footer className="docs-footer">
        <span>Cecilia product documentation</span>
        <Link href="/">Return to the product site</Link>
      </footer>
    </div>
  );
}
