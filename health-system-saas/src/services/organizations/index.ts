/**
 * Organization Service
 * Business logic for organization management with Clerk integration
 */
import { createClerkClient } from '@clerk/backend';
import { prisma } from '../prisma';

const ORG_LIMITS = { FREE: 1, BUSINESS: 5, ENTERPRISE: 15 };

export const organizationService = {
  /**
   * Create organization with subscription limit check
   */
  async createOrganization(
    clerkUserId: string,
    data: { name: string; slug: string }
  ) {
    const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });

    // Get user and subscription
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
        },
      });
    }

    // Check subscription status
    if (subscription.status !== 'ACTIVE' && subscription.status !== 'TRIALING') {
      const error: any = new Error(
        `Subscription not active: Your subscription is ${subscription.status}. Please update your payment method.`
      );
      error.cause = 'PAYMENT_REQUIRED';
      throw error;
    }

    // Check organization limit
    if (subscription.currentOrgCount >= subscription.maxOrganizations) {
      const error: any = new Error(
        `Organization limit reached: You've reached your ${subscription.plan} plan limit of ${subscription.maxOrganizations} organization(s). Please upgrade your plan to create more organizations.`
      );
      error.cause = 'LIMIT_REACHED';
      error.details = {
        currentPlan: subscription.plan,
        currentOrgCount: subscription.currentOrgCount,
        maxOrganizations: subscription.maxOrganizations,
        upgradeRequired: true,
      };
      throw error;
    }

    // Create organization in Clerk
    const clerkOrg = await clerk.organizations.createOrganization({
      name: data.name,
      slug: data.slug,
      createdBy: clerkUserId,
    });

    // Create organization in database
    const organization = await prisma.organization.create({
      data: {
        clerkOrgId: clerkOrg.id,
        subscriptionId: subscription.id,
        name: data.name,
        slug: data.slug,
        ownerId: user.id,
        ownerClerkId: user.clerkId,
      },
    });

    // Increment organization count
    const updatedSubscription = await prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        currentOrgCount: { increment: 1 },
      },
    });

    const remainingSlots = Math.max(
      0,
      updatedSubscription.maxOrganizations - updatedSubscription.currentOrgCount
    );

    return {
      organization: {
        id: organization.id,
        clerkOrgId: organization.clerkOrgId,
        name: organization.name,
        slug: organization.slug,
      },
      subscription: {
        plan: updatedSubscription.plan,
        currentOrgCount: updatedSubscription.currentOrgCount,
        maxOrganizations: updatedSubscription.maxOrganizations,
        remainingSlots,
      },
    };
  },

  /**
   * Delete organization and decrement subscription count
   */
  async deleteOrganization(clerkUserId: string, orgId: string) {
    const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });

    // Get organization
    const organization = await prisma.organization.findUnique({
      where: { id: orgId },
      include: {
        subscription: true,
        _count: {
          select: { clinics: true },
        },
      },
    });

    if (!organization) {
      throw new Error('Organization not found');
    }

    // Check ownership
    if (organization.ownerClerkId !== clerkUserId) {
      throw new Error('Forbidden: You are not the owner of this organization');
    }

    // Check if organization has clinics
    if (organization._count.clinics > 0) {
      const error: any = new Error(
        'Cannot delete organization with active clinics. Please delete all clinics first.'
      );
      error.clinicsCount = organization._count.clinics;
      throw error;
    }

    // Delete from Clerk
    await clerk.organizations.deleteOrganization(organization.clerkOrgId);

    // Delete from database
    await prisma.organization.delete({
      where: { id: orgId },
    });

    // Decrement organization count
    const updatedSubscription = await prisma.subscription.update({
      where: { id: organization.subscriptionId },
      data: {
        currentOrgCount: { decrement: 1 },
      },
    });

    const remainingSlots = Math.max(
      0,
      updatedSubscription.maxOrganizations - updatedSubscription.currentOrgCount
    );

    return {
      success: true,
      message: 'Organization deleted successfully',
      subscription: {
        currentOrgCount: updatedSubscription.currentOrgCount,
        remainingSlots,
      },
    };
  },
};
