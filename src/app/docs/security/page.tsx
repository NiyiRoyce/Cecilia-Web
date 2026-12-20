import { DocPage } from "../doc-page";

export default function SecurityDocsPage() {
  return (
    <DocPage
      title="Security overview"
      description="Cecilia applies business ownership checks throughout request handling. Safe production operation also depends on deployment and integration configuration."
    >
      <h2>Data ownership</h2>
      <ul>
        <li>API keys resolve requests to an associated business.</li>
        <li>Knowledge retrieval filters documents to that business.</li>
        <li>Session history is checked against its owner before it is read.</li>
        <li>Documents without an owner are not used as a fallback source.</li>
      </ul>
      <h2>Actions and retries</h2>
      <p>
        Tool execution passes through a dispatcher. Write-capable integrations
        require authorization and verified human approval; they remain
        unavailable until those providers are configured. Idempotency keys
        support safe retries for completed requests.
      </p>
      <h2>Deployment responsibilities</h2>
      <p>
        Protect API keys and provider credentials with your deployment
        platform&apos;s secret management, use encrypted network connections,
        and restrict operational access. Redis is required for shared quotas,
        persistent session controls, and webhook event streams.
      </p>
      <h2>Webhook signing scope</h2>
      <p>
        Webhook payloads are authenticated using HMAC-SHA256. Signing secrets
        are configured at service level, not independently for each business;
        account for that scope when deciding whether to enable the endpoint.
      </p>
      <p className="docs-note">
        This is a product security overview, not a certification, penetration
        test report, or incident-response runbook.
      </p>
    </DocPage>
  );
}
