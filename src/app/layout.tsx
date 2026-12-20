import type { Metadata } from "next";
import "./styles.css";

export const metadata: Metadata = {
  title: "Cecilia — AI customer support",
  description:
    "Customer support answers grounded in business knowledge, with explicit data boundaries and configurable escalation.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-palette="lavender">
      <body>{children}</body>
    </html>
  );
}
