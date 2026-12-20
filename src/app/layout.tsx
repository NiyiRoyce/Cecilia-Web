import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./styles.css";

export const metadata: Metadata = {
  title: "Cecilia — AI customer support",
  description:
    "Customer support answers grounded in business knowledge, with explicit data boundaries and configurable escalation.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-palette="lavender">
      <body>{children}</body>
    </html>
  );
}
