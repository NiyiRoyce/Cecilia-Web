import { DocPage } from "../doc-page";

export default function MonitoringDocsPage() {
  return (
    <DocPage
      title="Monitoring and operational visibility"
      description="Use readiness and usage information alongside the logs and infrastructure metrics provided by your hosting environment."
    >
      <h2>Service checks</h2>
      <ul>
        <li>
          Query <code>GET /health/ready</code> to check application readiness.
        </li>
        <li>
          Use <code>GET /api/v1/usage</code> to inspect business-level request,
          token, and estimated-cost reporting.
        </li>
        <li>
          Observe Redis availability when relying on shared limits, persistent
          sessions, or webhook queues.
        </li>
      </ul>
      <h2>Webhook processing</h2>
      <p>
        Accepted events are persisted to Redis Streams and processed
        asynchronously. Monitor the event stream and worker through the
        infrastructure observability tools available in your deployment, and
        verify that failed events receive the intended operational attention.
      </p>
      <h2>Set expectations</h2>
      <p>
        Usage estimates are not payment records. No load-test result or
        throughput commitment is published here; establish capacity targets
        using tests that match your deployment and traffic profile.
      </p>
      <p className="docs-note">
        This public guide does not include internal incident-response
        procedures or operational contact details.
      </p>
    </DocPage>
  );
}
