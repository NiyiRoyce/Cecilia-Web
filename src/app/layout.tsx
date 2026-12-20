import type { Metadata } from "next";
import "./styles.css";

export const metadata: Metadata = {
  title: "Cecilia — Tenant-aware AI support",
  description:
    "AI customer support that answers from your team's knowledge and keeps every tenant's conversations separate.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-palette="lavender">
      <body>{children}</body>
    </html>
  );
}
