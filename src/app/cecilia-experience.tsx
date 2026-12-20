"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import {
  formatPlanLimit,
  formatPlanPrice,
  formatPlanPricePeriod,
  globalModelConcurrencyLimit,
  pricingPlans,
} from "../data/pricing";

type StepId = "authenticate" | "limit" | "understand" | "lookup" | "answer" | "handoff";
type CodeTab = "curl" | "python";
type HeroChatPhase = "thinking" | "answer" | "source";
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
  "--progress"?: string;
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
    label: "API key to business",
    description:
      "The API key is resolved to one business before the request is processed.",
    points: ["Each key maps to one business.", "Unknown keys are rejected."],
    icon: "key",
  },
  {
    id: "limit",
    title: "Limit",
    label: "Quotas and concurrency",
    description:
      "Daily request quotas and concurrency limits are checked before orchestration.",
    points: ["Plan limits apply before processing.", "A shared concurrency cap also applies."],
    icon: "gauge",
  },
  {
    id: "understand",
    title: "Understand",
    label: "Intent and ambiguity",
    description:
      "The request is classified and checked for ambiguity before an answer is planned.",
    points: ["Unclear requests can be escalated.", "The service avoids unsupported answers."],
    icon: "spark",
  },
  {
    id: "lookup",
    title: "Look up",
    label: "Business-specific knowledge",
    description:
      "Knowledge search is filtered to documents owned by the resolved business.",
    points: ["Only owned documents are retrieved.", "There is no unfiltered fallback."],
    icon: "book",
  },
  {
    id: "answer",
    title: "Answer",
    label: "Configured language model",
    description:
      "Configured language-model providers generate an answer from the retrieved context.",
    points: ["Provider fallback depends on configuration.", "Completed retries can be replayed."],
    icon: "message",
  },
  {
    id: "handoff",
    title: "Hand off",
    label: "Escalation and approvals",
    description:
      "Requests that cannot be answered can be escalated; external writes remain gated.",
    points: ["Escalation follows configured policy.", "Write actions fail closed without approval."],
    icon: "people",
  },
];

const features: {
  title: string;
  description: string;
  icon: IconName;
}[] = [
  {
    title: "Answers grounded in your help content",
    description:
      "Documents are tagged to their owner and retrieved with a matching business filter.",
    icon: "book",
  },
  {
    title: "Conversation context with ownership checks",
    description:
      "Session history is checked against its owner; Redis-backed updates use scoped locks.",
    icon: "message",
  },
  {
    title: "Retries that avoid duplicate chat work",
    description:
      "A completed request can be replayed with its Idempotency-Key instead of processed again.",
    icon: "rotate",
  },
  {
    title: "Configured model routing",
    description:
      "The router supports configured OpenAI and Anthropic providers, with fallback when available.",
    icon: "route",
  },
  {
    title: "A controlled tool-execution boundary",
    description:
      "Tool calls pass through a dispatcher; write-capable integrations remain disabled until authorization and approval providers are configured.",
    icon: "shield",
  },
  {
    title: "Usage reporting, not payment processing",
    description:
      "The usage endpoint reports plan limits, requests, tokens, and estimated model cost; it does not collect subscription payments.",
    icon: "chart",
  },
  {
    title: "Signed events for asynchronous processing",
    description:
      "Signed webhook events are stored in Redis Streams for a separate, at-least-once worker.",
    icon: "pulse",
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

function HeroChatReply({
  answer,
  business,
  phase,
}: {
  answer: string;
  business: "A" | "B";
  phase: HeroChatPhase;
}) {
  return (
    <>
      <div
        aria-hidden="true"
        className={`hero-chat-sequence hero-chat-sequence--${phase}`}
      >
        {phase === "thinking" ? (
          <span className="hero-chat-thinking">
            Cecilia is thinking
            <span className="hero-chat-thinking-dots">
              <span />
              <span />
              <span />
            </span>
          </span>
        ) : (
          <p className="hero-chat-answer-copy">{answer}</p>
        )}
        {phase === "source" && (
          <span className="hero-chat-source">
            <Icon name="document" />
            Business {business} help content
          </span>
        )}
      </div>
      <div className="hero-chat-static">
        <p>{answer}</p>
        <span className="hero-chat-source">
          <Icon name="document" />
          Business {business} help content
        </span>
      </div>
    </>
  );
}

function Logo({ footer = false }: { footer?: boolean }) {
  return (
    <Link className={`logo${footer ? " logo--footer" : ""}`} href="/">
      <Image
        className="logo-image"
        src="/cecilia-logo.png"
        alt="Cecilia AI"
        width={1060}
        height={390}
        priority
      />
    </Link>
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [codeTab, setCodeTab] = useState<CodeTab>("curl");
  const [heroChatPhase, setHeroChatPhase] = useState<HeroChatPhase>("thinking");
  const [copyMessage, setCopyMessage] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const copyTimer = useRef<number | null>(null);

  const currentCode = codeSamples[codeTab];

  useEffect(
    () => () => {
      if (copyTimer.current !== null) {
        window.clearTimeout(copyTimer.current);
      }
    },
    [],
  );

  useEffect(() => {
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: no-preference)",
    );
    const phases: { phase: HeroChatPhase; duration: number }[] = [
      { phase: "thinking", duration: 1800 },
      { phase: "answer", duration: 1800 },
      { phase: "source", duration: 2200 },
    ];
    let phaseIndex = 0;
    let timer: number | undefined;

    const clearTimer = () => {
      if (timer !== undefined) {
        window.clearTimeout(timer);
        timer = undefined;
      }
    };

    const advance = () => {
      phaseIndex = (phaseIndex + 1) % phases.length;
      const nextPhase = phases[phaseIndex];
      setHeroChatPhase(nextPhase.phase);
      timer = window.setTimeout(advance, nextPhase.duration);
    };

    const restart = () => {
      clearTimer();
      if (!motionPreference.matches) {
        setHeroChatPhase("source");
        return;
      }
      phaseIndex = 0;
      setHeroChatPhase(phases[phaseIndex].phase);
      timer = window.setTimeout(advance, phases[phaseIndex].duration);
    };

    motionPreference.addEventListener("change", restart);
    restart();
    return () => {
      clearTimer();
      motionPreference.removeEventListener("change", restart);
    };
  }, []);

  async function copyCode() {
    if (copyTimer.current !== null) {
      window.clearTimeout(copyTimer.current);
      copyTimer.current = null;
    }
    setCopyState("idle");
    setCopyMessage("");
    try {
      await window.navigator.clipboard.writeText(currentCode);
    } catch {
      setCopyState("failed");
      setCopyMessage("Copy failed. Select and copy the code manually.");
      return;
    }

    setCopyState("copied");
    setCopyMessage("Copied to clipboard.");
    copyTimer.current = window.setTimeout(
      () => {
        setCopyState("idle");
        setCopyMessage("");
        copyTimer.current = null;
      },
      1800,
    );
  }

  function selectStep(index: number) {
    setActiveStep(index);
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
            <a href="#how" onClick={() => setMenuOpen(false)}>
              How it works
            </a>
            <a href="#boundaries" onClick={() => setMenuOpen(false)}>
              Security
            </a>
            <a href="#developers" onClick={() => setMenuOpen(false)}>
              Developers
            </a>
            <a href="#plans" onClick={() => setMenuOpen(false)}>
              Pricing
            </a>
            <Link href="/docs" onClick={() => setMenuOpen(false)}>
              Docs
            </Link>
          </nav>
          <div className="nav-actions">
            <Link className="btn btn--sm" href="/docs/api">
              API guide <Icon name="arrow" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="hero surface-deep" id="top">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">
                <span aria-hidden="true" className="eyebrow-mark" />
                AI CUSTOMER SUPPORT
              </p>
              <h1>
                Customer support,{" "}
                <span className="hero-heading-accent">
                  grounded in your knowledge.
                </span>
              </h1>
              <p className="lead hero-lead">
                Cecilia answers from help content assigned to each business. If
                the information is unclear or incomplete, configured
                escalation can route the conversation to a person.
              </p>
              <div className="button-row">
                <a className="btn" href="#how">
                  See how it works <Icon name="arrow" />
                </a>
                <Link className="btn btn--ghost" href="/docs/api">
                  Read the API guide
                </Link>
              </div>
              <ul
                aria-label="Key service capabilities"
                className="hero-proof-list"
              >
                <li>
                  <Icon name="lock" /> Separate business knowledge
                </li>
                <li>
                  <Icon name="message" /> Concurrent conversations
                </li>
                <li>
                  <Icon name="people" /> Configured escalation
                </li>
              </ul>
            </div>

            <div className="hero-visual">
              <figure className="hero-chat-card" aria-labelledby="hero-chat-title">
                <figcaption className="hero-chat-header">
                  <div className="hero-chat-brand">
                    <Image
                      alt=""
                      aria-hidden="true"
                      height={72}
                      src="/cecilia-mark.png"
                      width={72}
                    />
                    <div>
                      <span className="hero-chat-eyebrow">
                        ILLUSTRATIVE / SIMULATED CHAT
                      </span>
                      <strong id="hero-chat-title">
                        Two conversations. Separate business knowledge.
                      </strong>
                    </div>
                  </div>
                  <span className="hero-chat-example-label">
                    <Icon name="message" />
                    Parallel requests
                  </span>
                </figcaption>
                <div
                  aria-label="Two independent business conversations"
                  className="hero-chat-lanes"
                  role="group"
                >
                  <section className="hero-chat-lane hero-chat-lane--one">
                    <h3 className="hero-chat-lane-heading">
                      <span className="hero-chat-business"><Icon name="shield" /> Business A</span>
                      <span className="hero-chat-scope">Separate context</span>
                    </h3>
                    <div className="hero-chat-message hero-chat-message--customer">
                      <span>Customer</span>
                      <p>How can I return an item?</p>
                    </div>
                    <div className="hero-chat-message hero-chat-message--assistant">
                      <span>Cecilia</span>
                      <HeroChatReply
                        answer="I can answer using the return guidance assigned to this business."
                        business="A"
                        phase={heroChatPhase}
                      />
                    </div>
                  </section>
                  <section className="hero-chat-lane hero-chat-lane--two">
                    <h3 className="hero-chat-lane-heading">
                      <span className="hero-chat-business"><Icon name="shield" /> Business B</span>
                      <span className="hero-chat-scope">Separate context</span>
                    </h3>
                    <div className="hero-chat-message hero-chat-message--customer">
                      <span>Customer</span>
                      <p>What shipping options are available?</p>
                    </div>
                    <div className="hero-chat-message hero-chat-message--assistant">
                      <span>Cecilia</span>
                      <HeroChatReply
                        answer="I can answer using the shipping guidance assigned to this business."
                        business="B"
                        phase={heroChatPhase}
                      />
                    </div>
                  </section>
                </div>
                <p className="hero-chat-note">
                  <Icon name="shield" />
                  Requests can run concurrently while each reply stays within
                  its business&apos;s assigned help content.
                </p>
              </figure>
            </div>
          </div>
        </section>

        <section className="section surface-paper" id="boundaries">
          <div className="container split-grid">
            <div className="section-copy">
              <p className="eyebrow eyebrow--light">Business data stays separate</p>
              <h2>Every request is tied to the right business.</h2>
              <p className="lead">
                Cecilia resolves a business from the API key before it reads
                conversation history or searches help content.
              </p>
              <div className="facts">
                <article className="fact">
                  <span className="icon-tile">
                    <Icon name="key" />
                  </span>
                  <div>
                    <h3>Resolve the business first</h3>
                    <p>
                      Each API key maps to one business before limits, memory,
                      or knowledge retrieval are applied.
                    </p>
                  </div>
                </article>
                <article className="fact">
                  <span className="icon-tile">
                    <Icon name="lock" />
                  </span>
                  <div>
                    <h3>Filter every knowledge search</h3>
                    <p>
                      Retrieval uses the resolved business identifier and
                      never falls back to unfiltered documents.
                    </p>
                  </div>
                </article>
                <article className="fact">
                  <span className="icon-tile">
                    <Icon name="message" />
                  </span>
                  <div>
                    <h3>Check session ownership</h3>
                    <p>
                      Session history is checked against its owner; Redis
                      locks protect concurrent updates when Redis is enabled.
                    </p>
                  </div>
                </article>
              </div>
            </div>

            <aside className="boundary-summary">
              <p className="ui-label">Request safeguards</p>
              <ol>
                <li><span>01</span> API key resolves to one business</li>
                <li><span>02</span> Search is filtered to its documents</li>
                <li><span>03</span> Session history is checked by owner</li>
              </ol>
              <p>
                Shared request limits and persistent session controls require
                Redis in production.
              </p>
            </aside>
          </div>
        </section>

        <section className="section surface-deep" id="how">
          <div className="container">
            <div className="section-heading section-heading--dark">
              <p className="eyebrow">From request to response</p>
              <h2>How Cecilia handles a support request.</h2>
              <p className="lead">
                Each stage has a defined responsibility. If a request cannot
                be answered safely, configured escalation rules can hand it to
                a person.
              </p>
            </div>
            <div
              className="stepper"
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
            <div className="handoff-note">
              <span className="icon-tile icon-tile--gold">
                <Icon name="people" />
              </span>
              <div>
                <h3>External write actions remain gated.</h3>
                <p>
                  The dispatcher requires authorization and verified approval
                  for write-capable integrations. Those providers must be
                  configured before such actions can run.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="section surface-soft" id="capabilities">
          <div className="container">
            <div className="section-heading">
              <p className="eyebrow eyebrow--light">Service capabilities</p>
              <h2>Built around clear request boundaries.</h2>
              <p className="lead">
                The service combines knowledge retrieval, conversation
                management, model routing, and usage controls.
              </p>
            </div>
            <div className="feature-grid">
              {features.map((feature, index) => (
                <article className="card feature-card" key={feature.title}>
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
          <div className="container split-grid">
            <div className="section-copy">
              <p className="eyebrow eyebrow--light">Usage visibility</p>
              <h2>Usage metering is separate from billing.</h2>
              <p className="lead">
                The usage endpoint reports a business&apos;s plan, limits,
                daily request count, monthly tokens, and estimated model cost.
              </p>
              <p>
                It tracks usage; it does not charge subscription payments.
                Monthly limits are configurable, and in-flight requests can
                finish after a limit is reached.
              </p>
              <Link className="text-link" href="/docs/usage">
                Read pricing and usage details <Icon name="arrow" />
              </Link>
            </div>
            <dl className="usage-facts">
              <div>
                <dt>Daily requests</dt>
                <dd>Counted against the plan limit</dd>
              </div>
              <div>
                <dt>Monthly tokens and estimated cost</dt>
                <dd>Tracked per business; limits are configurable</dd>
              </div>
              <div>
                <dt>Payment processing</dt>
                <dd>Not provided by the service</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="section surface-soft" id="handoff">
          <div className="container split-grid">
            <div className="section-copy">
              <p className="eyebrow eyebrow--light">Human escalation</p>
              <h2>When the evidence is missing, don&apos;t guess.</h2>
              <p className="lead">
                Cecilia can identify ambiguity and apply configured escalation
                policies. Connecting an escalation result to a live support
                queue depends on the surrounding integration.
              </p>
            </div>
            <aside className="handoff-summary">
              <h3>What the service does</h3>
              <ul>
                <li>Checks requests for ambiguity before planning work.</li>
                <li>Applies the configured escalation policy.</li>
                <li>Does not claim a live-agent queue is included.</li>
              </ul>
            </aside>
          </div>
        </section>

        <section className="section surface-deep" id="trust">
          <div className="container">
            <div className="section-heading section-heading--dark">
              <p className="eyebrow">Security and deployment boundaries</p>
              <h2>Controls are explicit. Configuration matters.</h2>
              <p className="lead">
                The service enforces business ownership in the request path.
                Production behavior also depends on the deployment and
                integration configuration.
              </p>
            </div>
            <div className="limit-grid">
              <div>
                <h3>Enforced by the service</h3>
                <ul>
                  <li>API keys resolve requests to one business.</li>
                  <li>Knowledge lookups filter by that business.</li>
                  <li>Session ownership and idempotent retries are checked.</li>
                </ul>
              </div>
              <div>
                <h3>Requires configuration</h3>
                <ul>
                  <li>Shared quotas and persistent sessions require Redis.</li>
                  <li>Write integrations require authorization and approval providers.</li>
                  <li>Webhook signing currently uses a service-level secret.</li>
                  <li>No throughput target is published without load testing.</li>
                </ul>
              </div>
            </div>
            <Link className="text-link text-link--dark" href="/docs/security">
              Read the security overview <Icon name="arrow" />
            </Link>
          </div>
        </section>

        <section className="section surface-paper" id="webhooks">
          <div className="container split-grid">
            <div className="section-copy">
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
            <ol className="event-list">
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
            <div className="section-copy section-copy--dark">
              <p className="eyebrow">Built for developers</p>
              <h2>Integrate with clear request contracts.</h2>
              <p className="lead">
                Authenticate with an API key assigned to a business. An
                Idempotency-Key replays a completed result after a retry; a
                duplicate request that is still running returns 409.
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
                <Link href="/docs/architecture">Architecture</Link>
                <Link href="/docs/deployment">Deployment guide</Link>
                <Link href="/docs/api">API reference</Link>
              </p>
            </div>
            <div className="code-window">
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
                  <Icon
                    name={
                      copyState === "copied"
                        ? "check"
                        : copyState === "failed"
                          ? "x"
                          : "copy"
                    }
                  />
                  {copyState === "copied"
                    ? "Copied"
                    : copyState === "failed"
                      ? "Retry"
                      : "Copy"}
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
            <div className="section-heading">
              <p className="eyebrow eyebrow--light">Pricing</p>
              <h2>One clear starting point for each team.</h2>
              <p className="lead">
                Plan limits below are the default request and concurrency
                allowances. Subscription payments are not processed by the API.
              </p>
            </div>
            <div className="plan-grid">
              {pricingPlans.map((plan) => (
                <article
                  className={`card plan-card${plan.featured ? " card--featured" : ""}${plan.id === "enterprise" ? " plan-card--enterprise" : ""}`}
                  key={plan.id}
                >
                  <p className="ui-label">{plan.name}</p>
                  <p className="plan-price">
                    <span className="plan-price-amount">{formatPlanPrice(plan)}</span>
                    {formatPlanPricePeriod(plan) && (
                      <span className="plan-price-period">
                        {formatPlanPricePeriod(plan)}
                      </span>
                    )}
                  </p>
                  <h3>{plan.description}</h3>
                  <dl className="plan-limits">
                    <div>
                      <dt>Requests per day</dt>
                      <dd>{formatPlanLimit(plan.requestsPerDay)}</dd>
                    </div>
                    <div>
                      <dt>Concurrent chats</dt>
                      <dd>{formatPlanLimit(plan.concurrentChats)}</dd>
                    </div>
                  </dl>
                  <Link
                    className={`btn plan-action${plan.featured ? "" : " btn--solid"}`}
                    href={plan.id === "enterprise" ? "#start" : "/docs/usage"}
                  >
                    {plan.id === "enterprise" ? "Contact us" : `${plan.name} plan details`}
                    <Icon name="arrow" />
                  </Link>
                </article>
              ))}
            </div>
            <p className="caption plan-caption">
              A shared service-wide limit of {globalModelConcurrencyLimit} concurrent
              model requests applies by default. See the usage guide for how
              configurable limits and estimates work.
            </p>
            <p className="caption plan-caption">
              <Link href="/docs/usage">Read the full pricing and usage guide</Link>
            </p>
          </div>
        </section>

        <section className="cta-section surface-deep" id="start">
          <div className="container cta-panel">
            <div className="cta-content">
              <p className="eyebrow">Cecilia for your support operation</p>
              <h2>Start with the integration and deployment guides.</h2>
              <p className="lead">
                Review the API, configure your knowledge sources, and verify
                the controls your deployment needs before connecting customers.
              </p>
              <div className="button-row">
                <Link className="btn" href="/docs/deployment">
                  Read the setup guide <Icon name="arrow" />
                </Link>
                <Link className="btn btn--ghost" href="/docs/api">
                  Open API guide
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Logo footer />
            <p>Customer support answers grounded in business knowledge.</p>
          </div>
          <div className="footer-column">
            <h2>Product</h2>
            <a href="#boundaries">Data boundaries</a>
            <a href="#how">Request flow</a>
            <a href="#usage">Usage</a>
            <a href="#plans">Pricing</a>
          </div>
          <div className="footer-column">
            <h2>Developers</h2>
            <Link href="/docs/api">API reference</Link>
            <Link href="/docs/architecture">Architecture</Link>
            <Link href="/docs/deployment">Deployment</Link>
            <a href="#webhooks">Webhooks</a>
          </div>
          <div className="footer-column">
            <h2>Operations</h2>
            <Link href="/docs/usage">Pricing and usage</Link>
            <Link href="/docs/monitoring">Monitoring</Link>
            <Link href="/docs/security">Security overview</Link>
            <Link href="/docs">All documentation</Link>
          </div>
        </div>
        <div className="container footer-bottom">
          <p>© Cecilia. Product capabilities and plan limits are described in the documentation.</p>
          <a href="#top">Back to top <Icon name="arrow" /></a>
        </div>
      </footer>
    </>
  );
}
