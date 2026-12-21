import type { Metadata } from "next";
import Script from "next/script";
import type { ReactNode } from "react";
import { themeStorageKey } from "./theme-preference";
import "./styles.css";

export const metadata: Metadata = {
  title: "Cecilia — AI customer support",
  description:
    "Customer support answers grounded in business knowledge, with explicit data boundaries and configurable escalation.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-palette="lavender" suppressHydrationWarning>
      <body>
        <Script id="theme-preference" strategy="beforeInteractive">
          {`try { var savedTheme = localStorage.getItem("${themeStorageKey}"); if (savedTheme === "light" || savedTheme === "dark") document.documentElement.dataset.theme = savedTheme; } catch {}`}
        </Script>
        {children}
      </body>
    </html>
  );
}
