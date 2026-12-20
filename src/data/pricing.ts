export type PricingPlan = {
  id: "free" | "paid" | "enterprise";
  name: string;
  description: string;
  price:
    | { kind: "fixed"; amountUsd: number }
    | { kind: "contact" };
  requestsPerDay: number | null;
  concurrentChats: number | null;
  featured: boolean;
};

export const globalModelConcurrencyLimit = 100;

export const pricingPlans: readonly PricingPlan[] = [
  {
    id: "free",
    name: "Free",
    description: "For evaluating Cecilia with one help centre.",
    price: { kind: "fixed", amountUsd: 0 },
    requestsPerDay: 50,
    concurrentChats: 2,
    featured: false,
  },
  {
    id: "paid",
    name: "Paid",
    description: "For a live support desk.",
    price: { kind: "fixed", amountUsd: 200 },
    requestsPerDay: 1_000,
    concurrentChats: 10,
    featured: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "For larger deployments with agreed limits.",
    price: { kind: "contact" },
    requestsPerDay: null,
    concurrentChats: null,
    featured: false,
  },
];

export function formatPlanPrice(plan: PricingPlan) {
  if (plan.price.kind === "contact") {
    return "Contact us";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(plan.price.amountUsd);
}

export function formatPlanPricePeriod(plan: PricingPlan) {
  return plan.price.kind === "fixed" ? "per month" : "";
}

export function formatPlanLimit(limit: number | null) {
  return limit === null ? "No plan-level cap" : limit.toLocaleString("en-US");
}
