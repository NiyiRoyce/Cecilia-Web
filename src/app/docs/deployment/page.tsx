import { DocPage } from "../doc-page";

export default function DeploymentDocsPage() {
  return (
    <DocPage
      title="Deployment checklist"
      description="Prepare the service dependencies and integration settings before routing customer traffic to Cecilia."
    >
      <h2>Required configuration areas</h2>
      <ul>
        <li>
          Configure the language-model provider credentials and the providers
          enabled for routing.
        </li>
        <li>
          Create API keys and map each key to the business it is allowed to
          represent.
        </li>
        <li>
          Configure Redis for shared request limits, persistent session
          controls, and webhook streams.
        </li>
        <li>
          Set the service-level webhook signing secret when accepting external
          events.
        </li>
        <li>
          Configure authorization and human-approval providers before enabling
          write-capable integrations.
        </li>
      </ul>
      <h2>Before enabling traffic</h2>
      <ol>
        <li>Verify the deployed service reports ready at <code>/health/ready</code>.</li>
        <li>Test that an API key can retrieve only its business&apos;s help content.</li>
        <li>Confirm session ownership checks and idempotent retry behavior.</li>
        <li>Test webhook signature verification and event processing in the target environment.</li>
        <li>Review usage limits and the service-wide concurrency cap.</li>
      </ol>
      <h2>Environment-specific operations</h2>
      <p>
        Keep credentials in your deployment platform&apos;s secret manager,
        restrict production access to authorized operators, and use encrypted
        transport for service traffic. Exact commands and infrastructure
        settings depend on your hosting environment and the version deployed.
      </p>
      <p className="docs-note">
        Do not enable external writes until the corresponding authorization
        checks and approval flow have been configured and tested.
      </p>
    </DocPage>
  );
}
