// Subscription plans and limits
export const SUBSCRIPTION_PLANS = {
  FREE: 'FREE',
  BUSINESS: 'BUSINESS',
  ENTERPRISE: 'ENTERPRISE',
} as const;

export type SubscriptionPlan = typeof SUBSCRIPTION_PLANS[keyof typeof SUBSCRIPTION_PLANS];

// Organization limits per plan
export const ORG_LIMITS: Record<SubscriptionPlan, number> = {
  FREE: 1,
  BUSINESS: 5,
  ENTERPRISE: 15,
};

// Plan prices (in USD cents, monthly)
export const PLAN_PRICES: Record<SubscriptionPlan, number> = {
  FREE: 0,
  BUSINESS: 4900, // $49/month
  ENTERPRISE: 19900, // $199/month
};

// Stripe Price IDs (set these from your Stripe dashboard)
export const STRIPE_PRICE_IDS: Record<SubscriptionPlan, string | null> = {
  FREE: null,
  BUSINESS: process.env.STRIPE_PRICE_ID_BUSINESS || null,
  ENTERPRISE: process.env.STRIPE_PRICE_ID_ENTERPRISE || null,
};

export const SUBSCRIPTION_STATUS = {
  ACTIVE: 'ACTIVE',
  PAST_DUE: 'PAST_DUE',
  CANCELED: 'CANCELED',
  TRIALING: 'TRIALING',
} as const;

export type SubscriptionStatus = typeof SUBSCRIPTION_STATUS[keyof typeof SUBSCRIPTION_STATUS];

// Helper: Check if user can create more organizations
export function canCreateOrganization(currentCount: number, plan: SubscriptionPlan): boolean {
  return currentCount < ORG_LIMITS[plan];
}

// Helper: Get remaining organization slots
export function getRemainingOrgSlots(currentCount: number, plan: SubscriptionPlan): number {
  return Math.max(0, ORG_LIMITS[plan] - currentCount);
}

// Helper: Check if plan upgrade is needed
export function needsPlanUpgrade(currentPlan: SubscriptionPlan, targetOrgCount: number): boolean {
  return targetOrgCount > ORG_LIMITS[currentPlan];
}

// Helper: Get recommended plan for desired org count
export function getRecommendedPlan(desiredOrgCount: number): SubscriptionPlan {
  if (desiredOrgCount <= ORG_LIMITS.FREE) return SUBSCRIPTION_PLANS.FREE;
  if (desiredOrgCount <= ORG_LIMITS.BUSINESS) return SUBSCRIPTION_PLANS.BUSINESS;
  return SUBSCRIPTION_PLANS.ENTERPRISE;
}
