import { DocPage } from "../doc-page";

const endpoints = [
  ["POST", "/api/v1/chat", "Submit a support message for a response."],
  ["POST", "/api/v1/chat/stream", "Submit a message using the streaming endpoint."],
  ["POST", "/api/v1/sessions", "Create a conversation session."],
  ["GET", "/api/v1/sessions/{id}/history", "Read history for an owned session."],
  ["GET", "/api/v1/usage", "Read plan and usage information for the API key."],
  ["POST", "/api/v1/webhooks", "Submit a signed event for asynchronous processing."],
  ["GET", "/health/ready", "Check service readiness."],
];

export default function ApiDocsPage() {
  return (
    <DocPage
      title="API reference"
      description="Cecilia exposes a versioned HTTP API for conversations, sessions, usage, and signed events."
    >
      <h2>Authentication and retries</h2>
      <p>
        Send an <code>X-API-Key</code> header. Each key is associated with one
        business, which establishes the ownership context for the request.
        Provide an <code>Idempotency-Key</code> when submitting a request that
        may be retried. A completed request can be replayed; a duplicate that
        is still running returns HTTP <code>409</code>.
      </p>
      <pre className="docs-code"><code>{`curl -X POST https://api.your-domain.com/api/v1/chat \\
  -H "X-API-Key: $CECILIA_API_KEY" \\
  -H "Idempotency-Key: support-request-0001" \\
  -H "Content-Type: application/json" \\
  -d '{
    "message": "Where is my order?",
    "user_id": "user_123",
    "session_id": "session_abc"
  }'`}</code></pre>
      <h2>Endpoints</h2>
      <div className="docs-table-wrap">
        <table className="docs-table">
          <thead>
            <tr><th>Method</th><th>Path</th><th>Purpose</th></tr>
          </thead>
          <tbody>
            {endpoints.map(([method, path, purpose]) => (
              <tr key={`${method}-${path}`}>
                <td><code>{method}</code></td>
                <td><code>{path}</code></td>
                <td>{purpose}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2>Webhooks</h2>
      <p>
        Webhook requests use HMAC-SHA256 signatures over the timestamp and
        request body. Stale timestamps are rejected. Accepted events are
        deduplicated and stored in Redis Streams for separate, at-least-once
        processing. Signing secrets are configured at service level rather
        than per business.
      </p>
      <p className="docs-note">
        Confirm the request and response schemas with the API version deployed
        in your environment before integrating.
      </p>
    </DocPage>
  );
}
