import { DocPage } from "../doc-page";
import {
  formatPlanLimit,
  formatPlanPrice,
  formatPlanPricePeriod,
  globalModelConcurrencyLimit,
  pricingPlans,
} from "../../../data/pricing";

export default function UsageDocsPage() {
  return (
    <DocPage
      title="Pricing and usage"
      description="The website and this guide use one shared plan model. Prices are monthly; usage reporting is not subscription billing."
    >
      <h2>Plans</h2>
      <div className="docs-table-wrap">
        <table className="docs-table">
          <thead>
            <tr>
              <th>Plan</th>
              <th>Price</th>
              <th>Requests per day</th>
              <th>Concurrent chats</th>
            </tr>
          </thead>
          <tbody>
            {pricingPlans.map((plan) => (
              <tr key={plan.id}>
                <th scope="row">{plan.name}</th>
                <td>
                  {formatPlanPrice(plan)}
                  {formatPlanPricePeriod(plan) ? ` ${formatPlanPricePeriod(plan)}` : ""}
                </td>
                <td>{formatPlanLimit(plan.requestsPerDay)}</td>
                <td>{formatPlanLimit(plan.concurrentChats)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        The service also applies a default global cap of{" "}
        {globalModelConcurrencyLimit} concurrent model requests. Enterprise
        plan-level limits are agreed separately.
      </p>
      <h2>What usage reporting includes</h2>
      <p>
        <code>GET /api/v1/usage</code> reports the business plan, configured
        limits, daily request count, monthly token usage, and estimated model
        cost. Estimated cost is an operational estimate, not an invoice or a
        payment transaction.
      </p>
      <h2>Limit behavior</h2>
      <p>
        Monthly token and cost limits default to unlimited unless configured.
        Requests already in flight may finish after a limit is reached, so
        observed usage can exceed the configured threshold. Shared limits
        require Redis in production.
      </p>
      <p className="docs-note">
        Cecilia does not create subscriptions, collect payments, or guarantee
        that an estimated model cost exactly matches a provider invoice.
      </p>
    </DocPage>
  );
}
