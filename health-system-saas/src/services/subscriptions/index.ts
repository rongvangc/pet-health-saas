/**
 * Subscription Service
 * Business logic for subscription management
 */
import { prisma } from '../prisma';

// Constants
const ORG_LIMITS = { FREE: 1, BUSINESS: 5, ENTERPRISE: 15 };

export const subscriptionService = {
  /**
   * Get user subscription with organization details
   */
  async getSubscription(clerkUserId: string) {
    const user = await prisma.user.findUnique({
      where: { clerkId: clerkUserId },
      include: {
        subscription: {
          include: {
            organizations: {
              include: {
                _count: {
                  select: { clinics: true },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      return null;
    }

    // Create FREE subscription if doesn't exist
    let subscription = user.subscription;
    if (!subscription) {
      subscription = await prisma.subscription.create({
        data: {
          userId: user.id,
          clerkUserId: user.clerkId,
          plan: 'FREE',
          status: 'ACTIVE',
          maxOrganizations: ORG_LIMITS.FREE,
          currentOrgCount: 0,
        },
        include: {
          organizations: {
            include: {
              _count: {
                select: { clinics: true },
              },
            },
          },
        },
      });
    }

    const remainingSlots = Math.max(0, subscription.maxOrganizations - subscription.currentOrgCount);
    const canCreateOrg = remainingSlots > 0 && subscription.status === 'ACTIVE';

    return {
      subscription: {
        id: subscription.id,
        plan: subscription.plan,
        status: subscription.status,
        maxOrganizations: subscription.maxOrganizations,
        currentOrgCount: subscription.currentOrgCount,
        remainingSlots,
        canCreateOrg,
        currentPeriodEnd: subscription.currentPeriodEnd?.toISOString() || null,
        trialEndsAt: subscription.trialEndsAt?.toISOString() || null,
      },
      organizations: subscription.organizations.map((org) => ({
        id: org.id,
        clerkOrgId: org.clerkOrgId,
        name: org.name,
        slug: org.slug,
        clinicsCount: org._count.clinics,
      })),
    };
  },

  /**
   * Upgrade user subscription plan
   */
  async upgradeSubscription(clerkUserId: string, plan: 'FREE' | 'BUSINESS' | 'ENTERPRISE') {
    const user = await prisma.user.findUnique({
      where: { clerkId: clerkUserId },
      include: { subscription: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Create FREE subscription if doesn't exist
    let subscription = user.subscription;
    if (!subscription) {
      subscription = await prisma.subscription.create({
        data: {
          userId: user.id,
          clerkUserId: user.clerkId,
          plan: 'FREE',
          status: 'ACTIVE',
          maxOrganizations: ORG_LIMITS.FREE,
          currentOrgCount: 0,
        },
      });
    }

    // Check if downgrade (not allowed if over limit)
    const newLimit = ORG_LIMITS[plan];
    if (newLimit < subscription.currentOrgCount) {
      throw new Error(
        `Cannot downgrade: You have ${subscription.currentOrgCount} organizations. To downgrade to ${plan} (limit: ${newLimit}), please delete ${subscription.currentOrgCount - newLimit} organization(s) first.`
      );
    }

    // Check if same plan
    if (subscription.plan === plan) {
      throw new Error(`Already on the ${plan} plan`);
    }

    // Update subscription
    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const updatedSubscription = await prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        plan,
        maxOrganizations: ORG_LIMITS[plan],
        status: plan === 'FREE' ? 'ACTIVE' : 'TRIALING',
        currentPeriodStart: plan === 'FREE' ? null : now,
        currentPeriodEnd: plan === 'FREE' ? null : periodEnd,
        trialEndsAt: plan === 'FREE' ? null : new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
      },
    });

    const remainingSlots = Math.max(0, updatedSubscription.maxOrganizations - updatedSubscription.currentOrgCount);

    return {
      subscription: {
        id: updatedSubscription.id,
        plan: updatedSubscription.plan,
        status: updatedSubscription.status,
        maxOrganizations: updatedSubscription.maxOrganizations,
        currentOrgCount: updatedSubscription.currentOrgCount,
        remainingSlots,
      },
      message:
        plan === 'FREE'
          ? 'Downgraded to FREE plan successfully'
          : `Upgraded to ${plan} plan successfully. You have a 14-day trial period.`,
    };
  },

  /**
   * Check if user can create more organizations
   */
  async canCreateOrganization(clerkUserId: string): Promise<boolean> {
    const subscription = await prisma.subscription.findUnique({
      where: { clerkUserId },
    });

    if (!subscription) return true; // Allow first org (will create FREE subscription)

    return (
      subscription.currentOrgCount < subscription.maxOrganizations &&
      subscription.status === 'ACTIVE'
    );
  },
};
