import { DocPage } from "../doc-page";

export default function ArchitectureDocsPage() {
  return (
    <DocPage
      title="Request architecture"
      description="The request path establishes ownership first, retrieves business-specific knowledge, and then routes the request to a configured model or escalation policy."
    >
      <h2>Request lifecycle</h2>
      <ol>
        <li>Resolve the API key to its associated business.</li>
        <li>Apply request quotas and concurrency controls.</li>
        <li>Classify the message and check for ambiguity.</li>
        <li>Retrieve only documents assigned to the resolved business.</li>
        <li>Use a configured language-model provider to generate a response.</li>
        <li>Escalate when policy or available evidence does not support an answer.</li>
      </ol>
      <h2>Conversation state</h2>
      <p>
        Session history is checked against its owner before use. Redis-backed
        session updates use scoped locks when Redis is enabled. Shared request
        limits and persistent session controls require Redis in production.
      </p>
      <h2>Model and tools</h2>
      <p>
        The router supports configured OpenAI and Anthropic providers; fallback
        behavior depends on provider configuration. Tool calls pass through a
        dispatcher. Write-capable integrations remain unavailable until their
        authorization and human-approval providers are configured.
      </p>
      <h2>Asynchronous events</h2>
      <p>
        Signed webhook events are verified, deduplicated, and written to a
        Redis Stream before the service accepts them. A separate worker
        processes stored events with at-least-once delivery semantics.
      </p>
      <p className="docs-note">
        This guide describes current request behavior, not a guarantee of
        availability, response time, or throughput.
      </p>
    </DocPage>
  );
}
