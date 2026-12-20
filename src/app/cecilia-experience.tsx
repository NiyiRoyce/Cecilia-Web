"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";

type Palette = "lavender" | "rose" | "plum";
type TenantId = "northwind" | "kite" | "harbor";
type StepId = "authenticate" | "limit" | "understand" | "lookup" | "answer" | "handoff";
type CodeTab = "curl" | "python";
type IconName =
  | "arrow"
  | "book"
  | "check"
  | "chevron"
  | "clock"
  | "copy"
  | "document"
  | "gauge"
  | "key"
  | "lock"
  | "menu"
  | "message"
  | "people"
  | "pulse"
  | "route"
  | "rotate"
  | "shield"
  | "spark"
  | "chart"
  | "x";

type CustomProperties = CSSProperties & {
  "--w"?: string;
  "--progress"?: string;
};

const palettes: { id: Palette; label: string }[] = [
  { id: "lavender", label: "Soft lavender" },
  { id: "rose", label: "Dusty rose" },
  { id: "plum", label: "Muted plum" },
];

function isPalette(value: string | null): value is Palette {
  return palettes.some((item) => item.id === value);
}

type PaletteSnapshot = {
  palette: Palette;
  storageUnavailable: boolean;
};

const serverPaletteSnapshot: PaletteSnapshot = {
  palette: "lavender",
  storageUnavailable: false,
};
let memoryPalette: Palette = "lavender";
let paletteSnapshot = serverPaletteSnapshot;

function getPaletteSnapshot(): PaletteSnapshot {
  try {
    const savedPalette = window.localStorage.getItem("cecilia-palette");
    const nextPalette = isPalette(savedPalette) ? savedPalette : memoryPalette;
    if (
      paletteSnapshot.palette !== nextPalette ||
      paletteSnapshot.storageUnavailable
    ) {
      paletteSnapshot = {
        palette: nextPalette,
        storageUnavailable: false,
      };
    }
  } catch {
    if (
      paletteSnapshot.palette !== memoryPalette ||
      !paletteSnapshot.storageUnavailable
    ) {
      paletteSnapshot = {
        palette: memoryPalette,
        storageUnavailable: true,
      };
    }
  }
  return paletteSnapshot;
}

function getServerPaletteSnapshot() {
  return serverPaletteSnapshot;
}

function subscribeToPalette(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener("cecilia-palette-change", listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener("cecilia-palette-change", listener);
  };
}

function savePalettePreference(nextPalette: Palette) {
  memoryPalette = nextPalette;
  let storageUnavailable = false;
  try {
    window.localStorage.setItem("cecilia-palette", nextPalette);
  } catch {
    storageUnavailable = true;
  }
  paletteSnapshot = { palette: nextPalette, storageUnavailable };
  window.dispatchEvent(new Event("cecilia-palette-change"));
}

const tenants: Record<
  TenantId,
  {
    name: string;
    color: string;
    question: string;
    answer: string;
    source: string;
  }
> = {
  northwind: {
    name: "Northwind",
    color: "brand",
    question: "Can I change my delivery address?",
    answer:
      "I can only see your store's help articles, so I'm passing this to a person. They'll reply here shortly.",
    source: "Address changes",
  },
  kite: {
    name: "Kite Foods",
    color: "alt",
    question: "Is the oat granola nut-free?",
    answer:
      "It's made without nuts, in a kitchen that also handles almonds.",
    source: "Allergen guide",
  },
  harbor: {
    name: "Harbor & Co",
    color: "voice",
    question: "When will my order arrive?",
    answer:
      "I don't have a confirmed delivery date, so I'm asking the Harbor team to check.",
    source: "Human handoff",
  },
};

const steps: {
  id: StepId;
  title: string;
  label: string;
  description: string;
  points: string[];
  icon: IconName;
}[] = [
  {
    id: "authenticate",
    title: "Authenticate",
    label: "API key to tenant",
    description:
      "Every request starts by resolving its API key to exactly one tenant.",
    points: ["Tenant context is established first.", "Unknown keys are refused."],
    icon: "key",
  },
  {
    id: "limit",
    title: "Limit",
    label: "Quotas and concurrency",
    description:
      "Per-tenant quotas and shared concurrency limits are checked before work begins.",
    points: ["Limits stay tenant-scoped.", "Retries cannot bypass quotas."],
    icon: "gauge",
  },
  {
    id: "understand",
    title: "Understand",
    label: "Intent and ambiguity",
    description:
      "Cecilia identifies the customer's intent and asks for help when the question is unclear.",
    points: ["Ambiguity is surfaced.", "No answer is invented to fill a gap."],
    icon: "spark",
  },
  {
    id: "lookup",
    title: "Look up",
    label: "Tenant-filtered knowledge",
    description:
      "Knowledge retrieval is filtered by the resolved tenant, with no unfiltered fallback.",
    points: ["Sources belong to the tenant.", "Untagged legacy documents stay excluded."],
    icon: "book",
  },
  {
    id: "answer",
    title: "Answer",
    label: "Routed model, with fallback",
    description:
      "A routed model replies from the retrieved knowledge, with provider fallback when needed.",
    points: ["Answers include their source.", "Safe retries replay completed replies."],
    icon: "message",
  },
  {
    id: "handoff",
    title: "Hand off",
    label: "Escalation and approvals",
    description:
      "When Cecilia cannot answer, or a write needs approval, a person takes over.",
    points: ["Customers are told plainly.", "Writes need verified approval."],
    icon: "people",
  },
];

const features: {
  title: string;
  description: string;
  icon: IconName;
}[] = [
  {
    title: "Tenant-scoped knowledge",
    description:
      "Ingest, chunk, and embed documents with their owner. Rebuild or backfill one tenant at a time.",
    icon: "book",
  },
  {
    title: "Conversation memory",
    description:
      "Sessions carry ownership checks, summaries, and tenant-scoped locks.",
    icon: "message",
  },
  {
    title: "Safe retries",
    description:
      "An Idempotency-Key replays a completed response instead of running the request again.",
    icon: "rotate",
  },
  {
    title: "Provider fallback",
    description:
      "OpenAI and Anthropic adapters sit behind one router, with fallback when a provider struggles.",
    icon: "route",
  },
  {
    title: "A tool boundary",
    description:
      "A registry-based dispatcher validates, limits, retries, and times every tool call.",
    icon: "shield",
  },
  {
    title: "Human approval for writes",
    description:
      "Anything that changes data needs a verified approval before it runs.",
    icon: "check",
  },
  {
    title: "Readable usage",
    description:
      "One endpoint reports plan, limits, daily requests, monthly tokens, and estimated cost.",
    icon: "chart",
  },
  {
    title: "Observability",
    description:
      "Structured logs, tracing, Prometheus metrics, cost tracking, and health probes.",
    icon: "pulse",
  },
];

const meters = [
  { label: "Daily requests", value: "642 / 1,000", width: "64.2%", kind: "brand" },
  { label: "Monthly tokens", value: "3.8M / 10M", width: "38%", kind: "brand" },
  { label: "Live chats", value: "7 / 10", width: "70%", kind: "voice" },
];

const plans = [
  {
    name: "Free",
    description: "For trying Cecilia on one help centre.",
    requests: "100",
    chats: "2",
    featured: false,
  },
  {
    name: "Paid",
    description: "For a live support desk with real traffic.",
    requests: "1,000",
    chats: "10",
    featured: true,
  },
  {
    name: "Enterprise",
    description: "For many brands, with your own caps.",
    requests: "Unlimited",
    chats: "Unlimited",
    featured: false,
  },
];

const codeSamples: Record<CodeTab, string> = {
  curl: `curl -X POST https://api.your-domain.com/api/v1/chat \\
  -H "X-API-Key: $CECILIA_API_KEY" \\
  -H "Idempotency-Key: 6f1c2a90-chat-0001" \\
  -H "Content-Type: application/json" \\
  -d '{
    "message": "Where is my order #48213?",
    "user_id": "user_123",
    "session_id": "session_abc"
  }'`,
  python: `import requests

response = requests.post(
    "https://api.your-domain.com/api/v1/chat",
    headers={
        "X-API-Key": "YOUR_CECILIA_API_KEY",
        "Idempotency-Key": "6f1c2a90-chat-0001",
    },
    json={
        "message": "Where is my order #48213?",
        "user_id": "user_123",
        "session_id": "session_abc",
    },
)
print(response.json())`,
};

function IconSprite() {
  return (
    <svg className="icon-sprite" aria-hidden="true" focusable="false">
      <symbol id="mark" viewBox="0 0 100 100">
        <path
          d="M22 69a36 36 0 0 1 56-43M14 54a44 44 0 0 1 73-36M33 81a28 28 0 0 1 48-38"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="5"
        />
        <circle cx="72" cy="68" r="7" fill="var(--voice)" />
      </symbol>
      <symbol id="icon-arrow" viewBox="0 0 24 24">
        <path d="M4 12h15m-6-6 6 6-6 6" />
      </symbol>
      <symbol id="icon-book" viewBox="0 0 24 24">
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22zM4 5.5v14A2.5 2.5 0 0 1 6.5 17H20" />
      </symbol>
      <symbol id="icon-check" viewBox="0 0 24 24">
        <path d="m5 12 4 4L19 6" />
      </symbol>
      <symbol id="icon-chevron" viewBox="0 0 24 24">
        <path d="m7 10 5 5 5-5" />
      </symbol>
      <symbol id="icon-clock" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </symbol>
      <symbol id="icon-copy" viewBox="0 0 24 24">
        <rect x="8" y="8" width="12" height="13" rx="2" />
        <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h3" />
      </symbol>
      <symbol id="icon-document" viewBox="0 0 24 24">
        <path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
        <path d="M14 3v6h5M9 14h6m-6 4h6" />
      </symbol>
      <symbol id="icon-gauge" viewBox="0 0 24 24">
        <path d="M4.5 19a9 9 0 1 1 15 0M12 13l4-4M7 19h10" />
      </symbol>
      <symbol id="icon-key" viewBox="0 0 24 24">
        <circle cx="8" cy="15" r="5" />
        <path d="m11.5 11.5 8-8L22 6l-2 2 2 2-3 3-2-2-4 4" />
      </symbol>
      <symbol id="icon-lock" viewBox="0 0 24 24">
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
      </symbol>
      <symbol id="icon-menu" viewBox="0 0 24 24">
        <path d="M4 7h16M4 12h16M4 17h16" />
      </symbol>
      <symbol id="icon-message" viewBox="0 0 24 24">
        <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" />
      </symbol>
      <symbol id="icon-people" viewBox="0 0 24 24">
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm6-7.8a4 4 0 0 1 0 7.6m5.5 10v-2a4 4 0 0 0-3-3.9" />
      </symbol>
      <symbol id="icon-pulse" viewBox="0 0 24 24">
        <path d="M3 12h4l3-8 4 16 3-8h4" />
      </symbol>
      <symbol id="icon-route" viewBox="0 0 24 24">
        <circle cx="6" cy="19" r="2" />
        <circle cx="18" cy="5" r="2" />
        <path d="M8 19h2a4 4 0 0 0 4-4V9a4 4 0 0 1 4-4" />
      </symbol>
      <symbol id="icon-rotate" viewBox="0 0 24 24">
        <path d="M20 7v5h-5M4 17v-5h5m-3.5-2a7 7 0 0 1 12-2L20 12M4 12l2.5 4a7 7 0 0 0 12-2" />
      </symbol>
      <symbol id="icon-shield" viewBox="0 0 24 24">
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
        <path d="m9 12 2 2 4-4" />
      </symbol>
      <symbol id="icon-spark" viewBox="0 0 24 24">
        <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Zm7 12 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
      </symbol>
      <symbol id="icon-chart" viewBox="0 0 24 24">
        <path d="M4 19V5m0 14h17M8 15l4-4 3 2 5-6" />
      </symbol>
      <symbol id="icon-x" viewBox="0 0 24 24">
        <path d="m18 6-12 12M6 6l12 12" />
      </symbol>
    </svg>
  );
}

function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  return (
    <svg className={`icon ${className}`} aria-hidden="true" focusable="false">
      <use href={`#icon-${name}`} />
    </svg>
  );
}

function Logo({ footer = false }: { footer?: boolean }) {
  return (
    <a className={`logo${footer ? " logo--footer" : ""}`} href="#top">
      <svg className="logo-mark" aria-hidden="true" focusable="false">
        <use href="#mark" />
      </svg>
      <span>Cecilia</span>
    </a>
  );
}

function HighlightedCode({ code }: { code: string }) {
  const tokenPattern =
    /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|(^|\n)\s*#.*|\$[A-Z_][A-Z0-9_]*|\b(?:curl|import|from|as|print|response|requests|post|headers|json)\b|\b\d+\b/g;
  const segments: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenPattern.exec(code)) !== null) {
    const token = match[0];
    if (match.index > lastIndex) {
      segments.push(code.slice(lastIndex, match.index));
    }

    const className =
      token.startsWith('"') || token.startsWith("'")
        ? "syntax-string"
        : token.startsWith("$")
          ? "syntax-variable"
          : token.startsWith("#")
            ? "syntax-comment"
            : /^\d+$/.test(token)
              ? "syntax-number"
              : "syntax-keyword";
    segments.push(
      <span className={className} key={key}>
        {token}
      </span>,
    );
    key += 1;
    lastIndex = match.index + token.length;
  }
  if (lastIndex < code.length) {
    segments.push(code.slice(lastIndex));
  }

  return <>{segments}</>;
}

export default function CeciliaExperience() {
  const paletteSnapshot = useSyncExternalStore(
    subscribeToPalette,
    getPaletteSnapshot,
    getServerPaletteSnapshot,
  );
  const palette = paletteSnapshot.palette;
  const [menuOpen, setMenuOpen] = useState(false);
  const [tenantId, setTenantId] = useState<TenantId>("kite");
  const [activeStep, setActiveStep] = useState(0);
  const [stepperInView, setStepperInView] = useState(false);
  const [stepsStopped, setStepsStopped] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [codeTab, setCodeTab] = useState<CodeTab>("curl");
  const [copyMessage, setCopyMessage] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied">("idle");
  const copyTimer = useRef<number | null>(null);

  const tenant = tenants[tenantId];
  const currentCode = codeSamples[codeTab];

  useEffect(() => {
    document.documentElement.dataset.palette = palette;
  }, [palette]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(
    () => () => {
      if (copyTimer.current !== null) {
        window.clearTimeout(copyTimer.current);
      }
    },
    [],
  );

  useEffect(() => {
    document.documentElement.classList.add("has-js");
    const revealTargets = Array.from(
      document.querySelectorAll<HTMLElement>(
        "[data-reveal], [data-meter], [data-stepper]",
      ),
    );

    if (!("IntersectionObserver" in window)) {
      revealTargets.forEach((element) => {
        if (element.hasAttribute("data-reveal")) {
          element.dataset.visible = "true";
        }
        if (element.hasAttribute("data-meter")) {
          element.dataset.filled = "true";
        }
      });
      return () => document.documentElement.classList.remove("has-js");
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const element = entry.target as HTMLElement;
          if (element.hasAttribute("data-reveal") && entry.isIntersecting) {
            element.dataset.visible = "true";
            observer.unobserve(element);
          }
          if (element.hasAttribute("data-meter") && entry.isIntersecting) {
            element.dataset.filled = "true";
            observer.unobserve(element);
          }
          if (element.hasAttribute("data-stepper")) {
            setStepperInView(entry.isIntersecting);
          }
        });
      },
      { threshold: 0.18 },
    );

    revealTargets.forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("has-js");
    };
  }, []);

  useEffect(() => {
    if (!stepperInView || stepsStopped || reducedMotion) {
      return;
    }
    const intervalDelay = Number.parseFloat(
      window
        .getComputedStyle(document.documentElement)
        .getPropertyValue("--stepper-interval"),
    );
    if (!Number.isFinite(intervalDelay)) {
      throw new Error("Missing valid --stepper-interval CSS token.");
    }
    const interval = window.setInterval(() => {
      setActiveStep((current) => (current + 1) % steps.length);
    }, intervalDelay);
    return () => window.clearInterval(interval);
  }, [reducedMotion, stepperInView, stepsStopped]);

  function choosePalette(nextPalette: Palette) {
    savePalettePreference(nextPalette);
  }

  async function copyCode() {
    if (copyTimer.current !== null) {
      window.clearTimeout(copyTimer.current);
      copyTimer.current = null;
    }
    try {
      await window.navigator.clipboard.writeText(currentCode);
      setCopyState("copied");
      setCopyMessage("Copied to clipboard.");
      const feedbackDuration = Number.parseFloat(
        window
          .getComputedStyle(document.documentElement)
          .getPropertyValue("--copy-feedback-duration"),
      );
      if (Number.isFinite(feedbackDuration)) {
        copyTimer.current = window.setTimeout(() => {
          setCopyState("idle");
          setCopyMessage("");
          copyTimer.current = null;
        }, feedbackDuration);
      } else {
        setCopyMessage("Copied, but the copy feedback duration could not be read.");
      }
    } catch {
      setCopyState("idle");
      setCopyMessage("Copy failed. Select and copy the code manually.");
    }
  }

  function selectStep(index: number) {
    setActiveStep(index);
    setStepsStopped(true);
  }

  function selectCodeTab(nextTab: CodeTab) {
    setCodeTab(nextTab);
    setCopyMessage("");
    setCopyState("idle");
    if (copyTimer.current !== null) {
      window.clearTimeout(copyTimer.current);
      copyTimer.current = null;
    }
  }

  function handleStepKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let nextIndex: number | undefined;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % steps.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + steps.length) % steps.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = steps.length - 1;
    }

    if (nextIndex !== undefined) {
      event.preventDefault();
      selectStep(nextIndex);
      document.getElementById(`step-tab-${steps[nextIndex].id}`)?.focus();
    }
  }

  function handleCodeTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    selectedTab: CodeTab,
  ) {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    const nextTab =
      event.key === "Home"
        ? "curl"
        : event.key === "End"
          ? "python"
          : selectedTab === "curl"
            ? "python"
            : "curl";
    selectCodeTab(nextTab);
    document.getElementById(`code-tab-${nextTab}`)?.focus();
  }

  const currentStep = steps[activeStep];

  return (
    <>
      <IconSprite />

      <header className="site-header">
        <div className="container nav-row">
          <Logo />
          <button
            className="nav-toggle"
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-controls="primary-navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Icon name={menuOpen ? "x" : "menu"} />
          </button>
          <nav
            className={`primary-navigation${menuOpen ? " is-open" : ""}`}
            id="primary-navigation"
            aria-label="Main navigation"
          >
            <a href="#isolation" onClick={() => setMenuOpen(false)}>
              Isolation
            </a>
            <a href="#how" onClick={() => setMenuOpen(false)}>
              How it works
            </a>
            <a href="#trust" onClick={() => setMenuOpen(false)}>
              Trust
            </a>
            <a href="#developers" onClick={() => setMenuOpen(false)}>
              Developers
            </a>
            <a href="#plans" onClick={() => setMenuOpen(false)}>
              Plans
            </a>
          </nav>
          <div className="nav-actions">
            <div className="swatches" role="group" aria-label="Choose a palette">
              {palettes.map((item) => (
                <button
                  aria-label={item.label}
                  aria-pressed={palette === item.id}
                  className={`swatch swatch--${item.id}`}
                  key={item.id}
                  onClick={() => choosePalette(item.id)}
                  type="button"
                >
                  <span className="swatch-dot" />
                </button>
              ))}
            </div>
            <a className="btn btn--sm" href="#start">
              Get started <Icon name="arrow" />
            </a>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {paletteSnapshot.storageUnavailable
            ? "This browser does not allow saving palette preferences."
            : ""}
        </p>
      </header>

      <main>
        <section className="hero surface-deep" id="top">
          <div className="container hero-grid">
            <div className="hero-copy" data-reveal>
              <p className="eyebrow">
                <span className="eyebrow-mark" aria-hidden="true" />
                Tenant-aware AI support
              </p>
              <h1>Every customer talks in a room of their own.</h1>
              <p className="lead hero-lead">
                Cecilia answers support questions using only what your team has
                taught her. Every request resolves to one tenant first, and
                nothing from one tenant ever reaches another.
              </p>
              <div className="button-row">
                <a className="btn" href="#start">
                  Start with Cecilia <Icon name="arrow" />
                </a>
                <a className="btn btn--ghost" href="#how">
                  See how a reply is made
                </a>
              </div>
              <div className="built-on">
                <span>Built on</span>
                <strong>FastAPI</strong>
                <span className="built-dot" />
                <strong>Redis Streams</strong>
                <span className="built-dot" />
                <strong>Chroma</strong>
                <span className="built-dot" />
                <strong>OpenAI</strong>
                <span className="built-dot" />
                <strong>Anthropic</strong>
              </div>
            </div>

            <div className="hero-visual" data-reveal>
              <div className="hero-rings" aria-hidden="true">
                <span className="hero-ring hero-ring--one" />
                <span className="hero-ring hero-ring--two" />
                <span className="hero-ring hero-ring--three" />
                <span className="hero-voice-dot" />
              </div>
              <div className="window hero-window">
                <div className="browser-bar">
                  <div className="browser-dots" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="address-pill">app.cecilia.support/chats</span>
                  <span className="browser-spacer" />
                </div>
                <div className="window-body">
                  <aside className="tenant-sidebar">
                    <p className="ui-label">Tenants</p>
                    {(Object.keys(tenants) as TenantId[]).map((id) => (
                      <button
                        aria-pressed={tenantId === id}
                        className={`tenant tenant--${tenants[id].color}`}
                        key={id}
                        onClick={() => setTenantId(id)}
                        type="button"
                      >
                        <span className="tenant-dot" />
                        <span>{tenants[id].name}</span>
                      </button>
                    ))}
                  </aside>
                  <div className="chat-panel">
                    <div className="chat-heading">
                      <div>
                        <p className="ui-label">{tenant.name}</p>
                        <h2>Customer question</h2>
                      </div>
                      <span className="status-dot" aria-hidden="true" />
                      <span className="sr-only">Conversation active</span>
                    </div>
                    <div className="message-list" aria-live="polite">
                      <p className="msg msg--customer">{tenant.question}</p>
                      <div className="answer-block">
                        <p className="msg msg--assistant">{tenant.answer}</p>
                        <p className="source-line">
                          <Icon name="document" />
                          {tenant.source}
                        </p>
                      </div>
                      <div className="typing-indicator" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </div>
                      <p className="sr-only">Cecilia is typing...</p>
                    </div>
                    <div className="reply-box">
                      <span>Reply to customer…</span>
                      <Icon name="arrow" />
                    </div>
                    <p className="answer-caption">
                      <Icon name="check" />
                      Answered from 1 source
                    </p>
                  </div>
                </div>
              </div>
              <div className="badge-float">
                <Icon name="check" />
                Tenant verified
              </div>
            </div>
          </div>
          <div className="hero-bottom container">
            <p>Sample tenants and conversations</p>
            <a href="#isolation" aria-label="Explore tenant isolation">
              Explore Cecilia <Icon name="arrow" />
            </a>
          </div>
        </section>

        <section className="section surface-paper" id="isolation">
          <div className="container split-grid">
            <div className="section-copy" data-reveal>
              <p className="eyebrow eyebrow--light">The boundary comes first</p>
              <h2>One support desk. Many companies. No crossover.</h2>
              <p className="lead">
                Isolation is the product&apos;s core promise, so it is enforced
                where answers come from, not just in the interface.
              </p>
              <div className="facts">
                <article className="fact">
                  <span className="icon-tile">
                    <Icon name="key" />
                  </span>
                  <div>
                    <h3>Tenant first</h3>
                    <p>
                      Every authenticated request resolves to exactly one
                      tenant before rate limits, memory, or knowledge are
                      touched.
                    </p>
                  </div>
                </article>
                <article className="fact">
                  <span className="icon-tile">
                    <Icon name="lock" />
                  </span>
                  <div>
                    <h3>Filtered retrieval, no fallback</h3>
                    <p>
                      Vector search is tenant-filtered and never falls back to
                      unfiltered documents.
                    </p>
                  </div>
                </article>
                <article className="fact">
                  <span className="icon-tile">
                    <Icon name="message" />
                  </span>
                  <div>
                    <h3>Sessions with owners</h3>
                    <p>
                      Conversation history carries ownership checks and
                      tenant-scoped locks.
                    </p>
                  </div>
                </article>
              </div>
            </div>

            <div className="room-stage" data-reveal>
              <div className="room room--lavender">
                <span className="room-dot" />
                <span className="room-ripple" />
                <span className="room-ripple" />
                <span className="room-ripple" />
                <span className="document-tile document-tile--one">
                  <Icon name="document" />
                </span>
                <span className="document-tile document-tile--two">
                  <Icon name="document" />
                </span>
              </div>
              <div className="room room--rose">
                <span className="room-dot" />
                <span className="room-ripple" />
                <span className="room-ripple" />
                <span className="room-ripple" />
                <span className="document-tile document-tile--one">
                  <Icon name="document" />
                </span>
              </div>
              <div className="room room--gold">
                <span className="room-dot" />
                <span className="room-ripple" />
                <span className="room-ripple" />
                <span className="room-ripple" />
                <span className="document-tile document-tile--two">
                  <Icon name="document" />
                </span>
              </div>
              <div className="room-label room-label--one">Northwind</div>
              <div className="room-label room-label--two">Kite Foods</div>
              <div className="room-label room-label--three">Harbor &amp; Co</div>
              <p className="room-caption">
                Three sealed rooms. Each answer stays inside its own tenant.
              </p>
            </div>
          </div>
        </section>

        <section className="section surface-deep" id="how">
          <div className="container">
            <div className="section-heading section-heading--dark" data-reveal>
              <p className="eyebrow">From question to reply</p>
              <h2>How a conversation flows.</h2>
              <p className="lead">
                Six stages, each with one job, and a person waiting when Cecilia
                cannot answer.
              </p>
            </div>
            <div
              className="stepper"
              data-stepper
              role="tablist"
              aria-label="Conversation steps"
            >
              <div className="step-grid">
                {steps.map((step, index) => (
                  <button
                    aria-controls="step-panel"
                    aria-selected={activeStep === index}
                    className="step-button"
                    id={`step-tab-${step.id}`}
                    key={step.id}
                    onClick={() => selectStep(index)}
                    onKeyDown={(event) => handleStepKeyDown(event, index)}
                    role="tab"
                    tabIndex={activeStep === index ? 0 : -1}
                    type="button"
                  >
                    <span className="step-icon">
                      <Icon name={step.icon} />
                    </span>
                    <span className="step-title">{step.title}</span>
                    <span className="step-label">{step.label}</span>
                  </button>
                ))}
              </div>
              <div
                className="progress-track"
                role="progressbar"
                aria-label="Conversation progress"
                aria-valuemin={1}
                aria-valuemax={steps.length}
                aria-valuenow={activeStep + 1}
                style={
                  {
                    "--progress": `${((activeStep + 1) / steps.length) * 100}%`,
                  } as CustomProperties
                }
              >
                <span />
              </div>
              <div
                className="step-panel"
                id="step-panel"
                role="tabpanel"
                aria-labelledby={`step-tab-${currentStep.id}`}
                aria-live="polite"
                key={currentStep.id}
              >
                <div>
                  <p className="ui-label">Stage {activeStep + 1} of 6</p>
                  <h3>{currentStep.title}</h3>
                  <p>{currentStep.description}</p>
                </div>
                <ul className="check-list">
                  {currentStep.points.map((point) => (
                    <li key={point}>
                      <Icon name="check" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="handoff-note" data-reveal>
              <span className="icon-tile icon-tile--gold">
                <Icon name="people" />
              </span>
              <div>
                <h3>Know when to stop and ask a person.</h3>
                <p>
                  Agents propose actions; the dispatcher executes them. Writes
                  require verified approval and an Idempotency-Key.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="section surface-soft">
          <div className="container">
            <div className="section-heading" data-reveal>
              <p className="eyebrow eyebrow--light">Built in, not bolted on</p>
              <h2>Everything a reply depends on, built in.</h2>
              <p className="lead">
                The tools behind a useful answer are designed around clear
                ownership, safe retries, and human oversight.
              </p>
            </div>
            <div className="card-grid">
              {features.map((feature, index) => (
                <article
                  className="card feature-card"
                  data-reveal
                  key={feature.title}
                >
                  <span className={`icon-tile${index === 0 ? " icon-tile--gold" : ""}`}>
                    <Icon name={feature.icon} />
                  </span>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section surface-paper" id="usage">
          <div className="container split-grid usage-grid">
            <div className="section-copy" data-reveal>
              <p className="eyebrow eyebrow--light">No surprises in usage</p>
              <h2>Usage people can read at a glance.</h2>
              <p className="lead">
                Plan, daily requests, monthly tokens, and estimated cost, in one
                bar style and one number style. Tenants can see what remains
                before a request is rejected.
              </p>
              <p>
                When a monthly cap is reached, new requests stop. Chats already
                in flight can finish and take usage slightly over.
              </p>
              <p className="caption">Sample figures.</p>
            </div>
            <div className="dashboard window" data-reveal>
              <div className="dashboard-heading">
                <div>
                  <p className="ui-label">Northwind</p>
                  <h3>Paid plan</h3>
                </div>
                <span className="chip">Active</span>
              </div>
              <div className="stat-grid">
                <article className="stat-tile">
                  <p>Tokens this month</p>
                  <strong>3.8M</strong>
                </article>
                <article className="stat-tile">
                  <p>Estimated cost</p>
                  <strong>$214</strong>
                </article>
                <article className="stat-tile">
                  <p>Live chats</p>
                  <strong>7 <span>of 10</span></strong>
                </article>
              </div>
              <div className="meter-list">
                {meters.map((meter) => (
                  <div className="meter-row" key={meter.label}>
                    <span className="meter-label">{meter.label}</span>
                    <span className="meter-track">
                      <span
                        className={`meter-fill meter-fill--${meter.kind}`}
                        data-meter
                        style={{ "--w": meter.width } as CustomProperties}
                      />
                    </span>
                    <span className="meter-value">{meter.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="section surface-soft" id="customers">
          <div className="container split-grid">
            <div className="section-copy" data-reveal>
              <p className="eyebrow eyebrow--light">A familiar place to ask</p>
              <h2>The same room, on a customer&apos;s phone.</h2>
              <p className="lead">
                When a question falls outside what a store has taught Cecilia,
                she says so plainly and hands the chat to a person instead of
                guessing.
              </p>
              <div className="callout">
                <Icon name="shield" />
                <p>
                  Cecilia only sees the help articles for the store a customer
                  is talking to.
                </p>
              </div>
              <p className="caption">Sample tenants and conversations.</p>
            </div>
            <div className="phone-pair" data-reveal>
              <article className="phone">
                <div className="phone-screen">
                  <div className="phone-notch" />
                  <div className="phone-header phone-header--brand">
                    <div className="phone-brand">
                      <span className="phone-mark">
                        <svg aria-hidden="true">
                          <use href="#mark" />
                        </svg>
                      </span>
                      <div>
                        <strong>Northwind help</strong>
                        <span>Replies in seconds</span>
                      </div>
                    </div>
                  </div>
                  <div className="phone-chat">
                    <p className="msg msg--assistant">Hi, I&apos;m Cecilia. What do you need help with?</p>
                    <div className="quick-replies">
                      <span className="quick-reply">Track an order</span>
                      <span className="quick-reply">Returns</span>
                    </div>
                    <p className="msg msg--customer">Returns</p>
                    <div className="answer-block">
                      <p className="msg msg--assistant">
                        You can return items within 30 days. Do you have your
                        order number?
                      </p>
                      <p className="source-line">
                        <Icon name="document" /> Returns policy
                      </p>
                    </div>
                  </div>
                  <div className="phone-input">Type a message</div>
                </div>
              </article>
              <article className="phone phone--offset">
                <div className="phone-screen">
                  <div className="phone-notch" />
                  <div className="phone-header phone-header--alt">
                    <div className="phone-brand">
                      <span className="phone-mark">
                        <svg aria-hidden="true">
                          <use href="#mark" />
                        </svg>
                      </span>
                      <div>
                        <strong>Harbor &amp; Co</strong>
                        <span>Replies in seconds</span>
                      </div>
                    </div>
                  </div>
                  <div className="phone-chat">
                    <p className="msg msg--customer">Can I change my delivery address?</p>
                    <p className="msg msg--handoff">
                      I can only see your store&apos;s help articles, so
                      I&apos;m passing this to a person.
                    </p>
                    <p className="handoff-status">
                      <Icon name="people" /> A team member has joined the chat.
                    </p>
                  </div>
                  <div className="phone-input">Type a message</div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="section surface-deep" id="trust">
          <div className="container">
            <div className="section-heading section-heading--dark" data-reveal>
              <p className="eyebrow">Trust is a boundary</p>
              <h2>Fails closed, on purpose.</h2>
              <p className="lead">
                When something is not configured or cannot be verified,
                Cecilia refuses rather than guesses. We are just as plain about
                what is not built yet.
              </p>
            </div>
            <div className="trust-grid">
              <article className="card card--dark" data-reveal>
                <span className="icon-tile">
                  <Icon name="book" />
                </span>
                <h3>Answers</h3>
                <ul className="check-list">
                  <li><Icon name="check" /> Tenant-filtered retrieval, with no unfiltered fallback.</li>
                  <li><Icon name="check" /> Untagged legacy documents stay excluded until re-ingested with an owner.</li>
                  <li><Icon name="check" /> Escalation policies hand over to a person.</li>
                </ul>
              </article>
              <article className="card card--dark" data-reveal>
                <span className="icon-tile">
                  <Icon name="shield" />
                </span>
                <h3>Actions</h3>
                <ul className="check-list">
                  <li><Icon name="check" /> Only the dispatcher executes tools.</li>
                  <li><Icon name="check" /> Writes need verified approval and an Idempotency-Key.</li>
                  <li><Icon name="check" /> Results are remembered for 24 hours by default.</li>
                </ul>
              </article>
              <article className="card card--dark" data-reveal>
                <span className="icon-tile">
                  <Icon name="people" />
                </span>
                <h3>Honest about the edges</h3>
                <ul className="check-list">
                  <li><Icon name="clock" /> Approval providers are not wired in yet.</li>
                  <li><Icon name="clock" /> Webhook signing secrets are shared at service level.</li>
                  <li><Icon name="clock" /> No load test means no throughput claim.</li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section className="section surface-paper" id="webhooks">
          <div className="container split-grid">
            <div className="section-copy" data-reveal>
              <p className="eyebrow eyebrow--light">Durable by design</p>
              <h2>Events from your stack, delivered at least once.</h2>
              <p className="lead">
                Order updates and other signed events land on a durable Redis
                Stream before Cecilia says yes, then a separate worker
                processes them.
              </p>
              <div className="big-stats">
                <div><strong>5 min</strong><span>timestamp window</span></div>
                <div><strong>5 tries</strong><span>before dead-lettering</span></div>
                <div><strong>30 days</strong><span>event ID memory</span></div>
              </div>
            </div>
            <ol className="event-list" data-reveal>
              <li><strong>Signed POST</strong><span>HMAC-SHA256 over the timestamp and body.</span></li>
              <li><strong>Verified</strong><span>Stale timestamps are refused; previous secrets are honoured during rotation.</span></li>
              <li><strong>Deduplicated</strong><span>A stable event ID is checked atomically.</span></li>
              <li><strong>Persisted</strong><span>Written to the support:webhooks stream.</span></li>
              <li><strong>Accepted</strong><span>HTTP 202 only after the event is safely stored.</span></li>
              <li><strong>Processed</strong><span>Stale entries are recovered, with up to five deliveries.</span></li>
            </ol>
          </div>
        </section>

        <section className="section surface-deep" id="developers">
          <div className="container split-grid developer-grid">
            <div className="section-copy section-copy--dark" data-reveal>
              <p className="eyebrow">Built for developers</p>
              <h2>Small API. Safe retries.</h2>
              <p className="lead">
                Send an X-API-Key and Cecilia knows the tenant. Add an
                Idempotency-Key and a retry after a network failure replays the
                original answer; a request still running returns 409.
              </p>
              <div className="endpoint-list">
                {[
                  ["POST", "/api/v1/chat"],
                  ["POST", "/api/v1/chat/stream"],
                  ["POST", "/api/v1/sessions"],
                  ["GET", "/api/v1/sessions/{id}/history"],
                  ["GET", "/api/v1/usage"],
                  ["POST", "/api/v1/webhooks"],
                  ["GET", "/health/ready"],
                ].map(([method, path]) => (
                  <div className="endpoint" key={`${method}-${path}`}>
                    <span>{method}</span>
                    <code>{path}</code>
                  </div>
                ))}
              </div>
              <p className="developer-links">
                <a href="https://github.com/NiyiRoyce/Cecilia/blob/main/docs/technical_design.md">
                  Technical design
                </a>
                <a href="https://github.com/NiyiRoyce/Cecilia/blob/main/docs/deployment.md">
                  Deployment guide
                </a>
              </p>
            </div>
            <div className="code-window" data-reveal>
              <div className="code-toolbar">
                <div className="code-tabs" role="tablist" aria-label="Code example language">
                  <button
                    aria-selected={codeTab === "curl"}
                    aria-controls="code-panel"
                    id="code-tab-curl"
                    onKeyDown={(event) => handleCodeTabKeyDown(event, "curl")}
                    onClick={() => selectCodeTab("curl")}
                    role="tab"
                    tabIndex={codeTab === "curl" ? 0 : -1}
                    type="button"
                  >
                    cURL
                  </button>
                  <button
                    aria-selected={codeTab === "python"}
                    aria-controls="code-panel"
                    id="code-tab-python"
                    onKeyDown={(event) => handleCodeTabKeyDown(event, "python")}
                    onClick={() => selectCodeTab("python")}
                    role="tab"
                    tabIndex={codeTab === "python" ? 0 : -1}
                    type="button"
                  >
                    Python
                  </button>
                </div>
                <button className="copy-button" onClick={copyCode} type="button">
                  <Icon name="copy" />
                  {copyState === "copied" ? "Copied" : "Copy"}
                </button>
              </div>
              <pre
                className="code-block"
                id="code-panel"
                role="tabpanel"
                aria-labelledby={`code-tab-${codeTab}`}
                aria-live="polite"
              >
                <code>
                  <HighlightedCode code={currentCode} />
                </code>
              </pre>
              <p className="sr-only" aria-live="polite">{copyMessage}</p>
            </div>
          </div>
        </section>

        <section className="section surface-paper" id="plans">
          <div className="container">
            <div className="section-heading" data-reveal>
              <p className="eyebrow eyebrow--light">Plans that make sense</p>
              <h2>Three plans, in plain columns.</h2>
              <p className="lead">
                Monthly token and cost caps are set per plan. Leave one at zero
                and that dimension is unlimited.
              </p>
            </div>
            <div className="plan-grid">
              {plans.map((plan) => (
                <article
                  className={`card plan-card${plan.featured ? " card--featured" : ""}`}
                  data-reveal
                  key={plan.name}
                >
                  <p className="ui-label">{plan.name}</p>
                  <h3>{plan.description}</h3>
                  <dl className="plan-limits">
                    <div>
                      <dt>Requests per day</dt>
                      <dd>{plan.requests}</dd>
                    </div>
                    <div>
                      <dt>Concurrent chats</dt>
                      <dd>{plan.chats}</dd>
                    </div>
                  </dl>
                  <a
                    className={`btn plan-action${plan.featured ? "" : " btn--solid"}`}
                    href="#start"
                  >
                    {plan.name === "Enterprise" ? "Talk to us" : `Choose ${plan.name}`}
                    <Icon name="arrow" />
                  </a>
                </article>
              ))}
            </div>
            <p className="caption plan-caption">
              All plans share a global cap of 100 concurrent model requests by
              default.
            </p>
          </div>
        </section>

        <section className="cta-section surface-deep" id="start">
          <div className="container cta-panel" data-reveal>
            <div className="cta-rings" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div className="cta-content">
              <p className="eyebrow">A voice, held inside a boundary</p>
              <h2>Give every customer a room of their own.</h2>
              <p className="lead">
                Teach Cecilia your help articles, point her at your stack, and
                let her answer only from what is yours.
              </p>
              <div className="button-row">
                <a
                  className="btn"
                  href="https://github.com/NiyiRoyce/Cecilia/blob/main/docs/deployment.md"
                >
                  Read the setup guide <Icon name="arrow" />
                </a>
                <a
                  className="btn btn--ghost"
                  href="https://github.com/NiyiRoyce/Cecilia"
                >
                  View on GitHub
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Logo footer />
            <p>Tenant-aware AI support conversations. A voice, held inside a boundary.</p>
          </div>
          <div className="footer-column">
            <h2>Product</h2>
            <a href="#isolation">Isolation</a>
            <a href="#how">How it works</a>
            <a href="#usage">Usage</a>
            <a href="#plans">Plans</a>
          </div>
          <div className="footer-column">
            <h2>Developers</h2>
            <a href="#developers">API</a>
            <a href="#webhooks">Webhooks</a>
            <a href="https://github.com/NiyiRoyce/Cecilia/blob/main/docs/technical_design.md">
              Technical design
            </a>
            <a href="https://github.com/NiyiRoyce/Cecilia/blob/main/docs/deployment.md">
              Deployment
            </a>
          </div>
          <div className="footer-column">
            <h2>Operations</h2>
            <a href="https://github.com/NiyiRoyce/Cecilia/blob/main/docs/monitoring.md">
              Monitoring
            </a>
            <a href="https://github.com/NiyiRoyce/Cecilia/blob/main/docs/incident_response.md">
              Incident response
            </a>
            <a href="https://github.com/NiyiRoyce/Cecilia/blob/main/SECURITY.md">
              Security policy
            </a>
          </div>
        </div>
        <div className="container footer-bottom">
          <p>© Cecilia. Product mockups show sample tenants and figures.</p>
          <a href="#top">Back to top <Icon name="arrow" /></a>
        </div>
      </footer>
    </>
  );
}
