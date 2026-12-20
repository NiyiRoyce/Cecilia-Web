const productFeatures = [
  {
    title: "Tenant-scoped knowledge",
    description:
      "Ingest, chunk, and embed documents with their owner. Rebuild or backfill one tenant at a time.",
  },
  {
    title: "Conversation memory",
    description:
      "Sessions carry ownership checks, summaries, and tenant-scoped locks so concurrent requests do not overwrite each other.",
  },
  {
    title: "Safe retries",
    description:
      "An Idempotency-Key replays a completed response instead of running the request again.",
  },
  {
    title: "Provider fallback",
    description:
      "OpenAI and Anthropic adapters sit behind one router, with fallback when a provider struggles.",
  },
  {
    title: "A tool boundary",
    description:
      "A registry-based dispatcher validates, limits, retries, and times every tool call.",
  },
  {
    title: "Human approval for writes",
    description:
      "Anything that changes data needs a verified approval before it runs.",
  },
  {
    title: "Readable usage",
    description:
      "One endpoint reports plan, limits, daily requests, monthly tokens, and estimated cost.",
  },
  {
    title: "Observability",
    description:
      "Structured logs, tracing, Prometheus metrics, cost tracking, and health, readiness, and liveness probes.",
  },
];

const plans = [
  {
    name: "Free",
    description: "For trying Cecilia on one help centre.",
    requests: "100 requests per day",
    chats: "2 concurrent chats",
    action: "Start free",
  },
  {
    name: "Paid",
    description: "For a live support desk with real traffic.",
    requests: "1,000 requests per day",
    chats: "10 concurrent chats",
    action: "Choose paid",
  },
  {
    name: "Enterprise",
    description: "For many brands, with your own caps.",
    requests: "Unlimited requests",
    chats: "Unlimited concurrent chats",
    action: "Talk to us",
  },
];

export default function Home() {
  return (
    <>
      <header id="top">
        <a href="#top" aria-label="Cecilia home">
          Cecilia
        </a>
        <nav aria-label="Main navigation">
          <ul>
            <li>
              <a href="#isolation">Isolation</a>
            </li>
            <li>
              <a href="#how">How it works</a>
            </li>
            <li>
              <a href="#trust">Trust</a>
            </li>
            <li>
              <a href="#developers">Developers</a>
            </li>
            <li>
              <a href="#plans">Plans</a>
            </li>
          </ul>
        </nav>
        <a href="#start">Get started</a>
      </header>

      <main>
        <section aria-labelledby="intro-title">
          <h1 id="intro-title">Every customer talks in a room of their own.</h1>
          <p>
            Cecilia answers support questions using only what your team has
            taught her. Every request resolves to one tenant first, and nothing
            from one tenant ever reaches another.
          </p>
          <p>
            <a href="#start">Start with Cecilia</a>{" "}
            <a href="#how">See how a reply is made</a>
          </p>
          <p>Built on FastAPI, Redis Streams, Chroma, OpenAI, and Anthropic.</p>
        </section>

        <section id="isolation" aria-labelledby="isolation-title">
          <h2 id="isolation-title">One support desk. Many companies. No crossover.</h2>
          <p>
            Isolation is the product&apos;s core promise, so it is enforced
            where answers come from, not just in the interface.
          </p>
          <ul>
            <li>
              <strong>Tenant first.</strong> Every authenticated request
              resolves to exactly one tenant before rate limits, memory, or
              knowledge are touched.
            </li>
            <li>
              <strong>Filtered retrieval, no fallback.</strong> Knowledge
              lookups require the tenant. Vector search is filtered by it and
              never falls back to unfiltered documents.
            </li>
            <li>
              <strong>Sessions with owners.</strong> Conversation history
              carries tenant ownership checks and tenant-scoped locks.
            </li>
          </ul>
        </section>

        <section id="how" aria-labelledby="how-title">
          <h2 id="how-title">How a conversation flows.</h2>
          <p>
            Question, tenant check, knowledge lookup, reply. Six stages, each
            with one job, and a person waiting when Cecilia cannot answer.
          </p>
          <ol>
            <li>
              <strong>Authenticate:</strong> resolve the API key to a tenant.
            </li>
            <li>
              <strong>Limit:</strong> apply quotas and concurrency limits.
            </li>
            <li>
              <strong>Understand:</strong> identify intent and ambiguity.
            </li>
            <li>
              <strong>Look up:</strong> retrieve tenant-filtered knowledge.
            </li>
            <li>
              <strong>Answer:</strong> use a routed model, with fallback.
            </li>
            <li>
              <strong>Hand off:</strong> escalate when a person is needed.
            </li>
          </ol>
          <h3>Know when to stop and ask a person</h3>
          <p>
            Escalation and fallback policies pass the chat to a person. Actions
            that change data go through the dispatcher and need verified
            approval.
          </p>
          <ul>
            <li>Agents propose actions; the dispatcher executes them.</li>
            <li>Writes require approval and an Idempotency-Key.</li>
            <li>Customers are told plainly when a person takes over.</li>
          </ul>
        </section>

        <section aria-labelledby="features-title">
          <h2 id="features-title">Everything a reply depends on, built in.</h2>
          <ul>
            {productFeatures.map((feature) => (
              <li key={feature.title}>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="usage" aria-labelledby="usage-title">
          <h2 id="usage-title">Usage people can read at a glance.</h2>
          <p>
            Plan, daily requests, monthly tokens, and estimated cost, in one
            bar style and one number style. Monthly limits and daily quotas show
            the same way, so a tenant sees what is left before a request is
            rejected.
          </p>
          <p>
            Usage is recorded after each reply. When a monthly cap is reached,
            new requests stop, but chats already in flight can finish and take
            usage slightly over.
          </p>
          <h3>Sample usage</h3>
          <p>Northwind — Paid plan</p>
          <ul>
            <li>Requests today: 642 / 1,000</li>
            <li>Tokens this month: 3.8M</li>
            <li>Estimated cost: $214</li>
            <li>Live chats: 7 of 10</li>
          </ul>
          <p>Sample figures.</p>
        </section>

        <section aria-labelledby="widget-title">
          <h2 id="widget-title">The same room, on a customer&apos;s phone.</h2>
          <p>
            The chat widget takes each tenant&apos;s colour and keeps
            Cecilia&apos;s mark in the corner. When a question falls outside
            what a store has taught her, Cecilia says so plainly and hands the
            chat to a person instead of guessing.
          </p>
          <h3>Northwind help</h3>
          <blockquote>
            <p>Hi, I&apos;m Cecilia. What do you need help with?</p>
            <p>Track an order · Returns · Talk to a person</p>
            <p>
              You can return items within 30 days. Do you have your order
              number?
            </p>
            <p>Source: Returns policy</p>
          </blockquote>
          <h3>Harbor &amp; Co</h3>
          <blockquote>
            <p>Can I change my delivery address?</p>
            <p>
              I can only see your store&apos;s help articles, so I&apos;m
              passing this to a person. They&apos;ll reply here shortly.
            </p>
            <p>A team member has joined the chat.</p>
          </blockquote>
        </section>

        <section id="trust" aria-labelledby="trust-title">
          <h2 id="trust-title">Fails closed, on purpose.</h2>
          <p>
            When something is not configured or cannot be verified, Cecilia
            refuses rather than guesses. We are just as plain about what is not
            built yet.
          </p>
          <h3>Answers</h3>
          <ul>
            <li>Retrieval is tenant-filtered, with no unfiltered fallback.</li>
            <li>
              Untagged legacy documents are excluded until re-ingested with an
              owner.
            </li>
            <li>Index clearing is limited to the tenant you name.</li>
            <li>Escalation and fallback policies hand over to a person.</li>
          </ul>
          <h3>Actions</h3>
          <ul>
            <li>Agents propose work; only the dispatcher executes tools.</li>
            <li>
              Tools that need it require tenant context and an authorization
              policy. Read-only is never treated as permission.
            </li>
            <li>
              Writes need verified approval, an Idempotency-Key, and Redis-backed
              idempotency storage.
            </li>
            <li>
              Results are remembered for 24 hours by default, so a retry never
              runs twice.
            </li>
          </ul>
          <h3>Honest about the edges</h3>
          <ul>
            <li>
              Authorization and human-approval providers are not wired in yet,
              so external integrations stay off until they are.
            </li>
            <li>
              Webhook signing secrets are shared at the service level, not per
              tenant.
            </li>
            <li>
              There is no load test behind a throughput number, so we do not
              quote one.
            </li>
            <li>
              Redis holds tenant records; back it with persistence and a
              separate tenant database.
            </li>
          </ul>
        </section>

        <section id="webhooks" aria-labelledby="webhooks-title">
          <h2 id="webhooks-title">Events from your stack, delivered at least once.</h2>
          <p>
            Order updates and other signed events land on a durable Redis
            Stream before Cecilia says yes, then a separate worker processes
            them.
          </p>
          <ol>
            <li>
              <strong>Signed POST:</strong> HMAC-SHA256 over the timestamp and
              body.
            </li>
            <li>
              <strong>Verified:</strong> stale timestamps over five minutes are
              refused; a previous secret is honoured during rotation.
            </li>
            <li>
              <strong>Deduplicated:</strong> a stable event ID is checked
              atomically.
            </li>
            <li>
              <strong>Persisted:</strong> written to the support:webhooks
              stream.
            </li>
            <li>
              <strong>Accepted:</strong> HTTP 202 is returned only after the
              event is safely stored.
            </li>
            <li>
              <strong>Processed:</strong> stale entries are recovered, with up
              to five deliveries before dead-lettering.
            </li>
          </ol>
          <ul>
            <li>5 minutes: webhook timestamp acceptance window.</li>
            <li>5 tries: deliveries before an event is dead-lettered.</li>
            <li>30 days: default memory of event IDs for deduplication.</li>
          </ul>
        </section>

        <section id="developers" aria-labelledby="developers-title">
          <h2 id="developers-title">Small API. Safe retries.</h2>
          <p>
            Send an X-API-Key and Cecilia knows the tenant. Add an
            Idempotency-Key and a retry after a network failure replays the
            original answer; a request still running returns 409.
          </p>
          <ul>
            <li>POST /api/v1/chat</li>
            <li>POST /api/v1/chat/stream</li>
            <li>POST /api/v1/sessions</li>
            <li>GET /api/v1/sessions/{"{id}"}/history</li>
            <li>GET /api/v1/usage</li>
            <li>POST /api/v1/webhooks</li>
            <li>GET /health/ready and /metrics</li>
          </ul>
          <pre>
            <code>{`curl -X POST https://api.your-domain.com/api/v1/chat \\
  -H "X-API-Key: $CECILIA_API_KEY" \\
  -H "Idempotency-Key: 6f1c2a90-chat-0001" \\
  -H "Content-Type: application/json" \\
  -d '{
    "message": "Where is my order #48213?",
    "user_id": "user_123",
    "session_id": "session_abc"
  }'`}</code>
          </pre>
          <p>
            <a href="https://github.com/NiyiRoyce/Cecilia/blob/main/docs/technical_design.md">
              Technical design
            </a>{" "}
            ·{" "}
            <a href="https://github.com/NiyiRoyce/Cecilia/blob/main/docs/deployment.md">
              Deployment guide
            </a>
          </p>
        </section>

        <section id="plans" aria-labelledby="plans-title">
          <h2 id="plans-title">Three plans, in plain columns.</h2>
          <p>
            Default limits below. Monthly token and cost caps are set per plan;
            leave one at zero and that dimension is unlimited.
          </p>
          <ul>
            {plans.map((plan) => (
              <li key={plan.name}>
                <h3>{plan.name}</h3>
                <p>{plan.description}</p>
                <p>{plan.requests}</p>
                <p>{plan.chats}</p>
                <a href="#start">{plan.action}</a>
              </li>
            ))}
          </ul>
          <p>
            All plans share a global cap of 100 concurrent model requests by
            default.
          </p>
        </section>

        <section id="start" aria-labelledby="start-title">
          <h2 id="start-title">Give every customer a room of their own.</h2>
          <p>
            Teach Cecilia your help articles, point her at your stack, and let
            her answer only from what is yours.
          </p>
          <p>
            <a href="https://github.com/NiyiRoyce/Cecilia/blob/main/docs/deployment.md">
              Read the setup guide
            </a>{" "}
            ·{" "}
            <a href="https://github.com/NiyiRoyce/Cecilia">
              View Cecilia on GitHub
            </a>
          </p>
        </section>
      </main>

      <footer>
        <p>
          Cecilia. Tenant-aware AI support conversations. A voice, held inside a
          boundary.
        </p>
        <nav aria-label="Footer navigation">
          <ul>
            <li>
              <a href="#isolation">Isolation</a>
            </li>
            <li>
              <a href="#how">How it works</a>
            </li>
            <li>
              <a href="#usage">Usage</a>
            </li>
            <li>
              <a href="#plans">Plans</a>
            </li>
            <li>
              <a href="#developers">API</a>
            </li>
            <li>
              <a href="#webhooks">Webhooks</a>
            </li>
          </ul>
        </nav>
        <p>
          <a href="https://github.com/NiyiRoyce/Cecilia">
            Cecilia backend repository
          </a>
        </p>
      </footer>
    </>
  );
}
