import type { Handlers } from 'motia'
import { Webhook } from 'svix'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

// Role constants (inline to avoid import issues)
const DEFAULT_ROLE = 'pet_owner'

/**
 * Prisma Client for webhook handler
 * Simple instantiation following Prisma quickstart pattern
 */
const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  throw new Error('DATABASE_URL not configured')
}

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

/**
 * Clerk Webhook Handler
 * Syncs Clerk user events to your database
 * 
 * Supported events:
 * - user.created
 * - user.updated
 * - user.deleted
 * - organization.created
 * - organization.updated
 * - organizationMembership.created
 * - organizationMembership.deleted
 */
export const config = {
  name: 'ClerkWebhook',
  type: 'api',
  method: 'POST',
  path: '/api/webhooks/clerk',
  emits: [],
}

export const handler: Handlers['ClerkWebhook'] = async (req, { logger }) => {
  const { body, headers } = req
  const webhookSecret = process.env.CLERK_WEBHOOK_SECRET

  if (!webhookSecret) {
    throw new Error('CLERK_WEBHOOK_SECRET not configured')
  }

  try {
    // Verify webhook signature with Svix
    const wh = new Webhook(webhookSecret)
    
    const svixId = Array.isArray(headers['svix-id']) ? headers['svix-id'][0] : headers['svix-id']
    const svixTimestamp = Array.isArray(headers['svix-timestamp']) ? headers['svix-timestamp'][0] : headers['svix-timestamp']
    const svixSignature = Array.isArray(headers['svix-signature']) ? headers['svix-signature'][0] : headers['svix-signature']
    
    const evt = wh.verify(JSON.stringify(body), {
      'svix-id': svixId,
      'svix-timestamp': svixTimestamp,
      'svix-signature': svixSignature,
    }) as any

    logger.info('Clerk webhook event:', { type: evt.type })

    // Handle different event types
    switch (evt.type) {
      case 'user.created':
        await handleUserCreated(evt.data, logger)
        break

      case 'user.updated':
        await handleUserUpdated(evt.data, logger)
        break

      case 'user.deleted':
        await handleUserDeleted(evt.data, logger)
        break

      case 'organization.created':
        await handleOrganizationCreated(evt.data, logger)
        break

      case 'organizationMembership.created':
        await handleMembershipCreated(evt.data, logger)
        break

      case 'organizationMembership.deleted':
        await handleMembershipDeleted(evt.data, logger)
        break

      default:
        logger.info('Unhandled webhook event:', { type: evt.type })
    }

    return {
      status: 200,
      body: {
        success: true,
        eventType: evt.type,
        message: 'Webhook processed successfully',
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Webhook verification failed'
    logger.error('Webhook verification failed:', error)
    return {
      status: 400,
      body: {
        error: 'Webhook verification failed',
        message,
      },
    }
  }
}

// Event handlers - Database sync logic

async function handleUserCreated(data: any, logger: any) {
  const email = data.email_addresses?.[0]?.email_address || data.primary_email_address || ''
  const role = data.public_metadata?.role || DEFAULT_ROLE
  
  // Validate required fields
  if (!email) {
    logger.error('Cannot create user: email is required', data)
    return // Skip if no email
  }
  
  logger.info('Creating user:', {
    clerkId: data.id,
    email,
    firstName: data.first_name,
    lastName: data.last_name,
    role,
  })

  try {
    await prisma.user.create({
      data: {
        clerkId: data.id,
        email,
        firstName: data.first_name || null,
        lastName: data.last_name || null,
        role,
      },
    })
    logger.info('User created in database:', { email })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create user'
    logger.error('Failed to create user:', message)
    // Don't throw - return will still be sent
  }
}

async function handleUserUpdated(data: any, logger: any) {
  const email = data.email_addresses?.[0]?.email_address || data.primary_email_address
  
  logger.info('Updating user:', { clerkId: data.id })

  try {
    await prisma.user.update({
      where: { clerkId: data.id },
      data: {
        email,
        firstName: data.first_name || null,
        lastName: data.last_name || null,
        role: data.public_metadata?.role,
      },
    })
    logger.info('User updated in database:', { email })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update user'
    logger.error('Failed to update user:', message)
    // Don't throw - return will still be sent
  }
}

async function handleUserDeleted(data: any, logger: any) {
  logger.info('Deleting user:', { clerkId: data.id })

  try {
    // Soft delete: could also set active: false if you add that field
    await prisma.user.delete({
      where: { clerkId: data.id },
    })
    logger.info('User deleted from database:', { clerkId: data.id })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete user'
    logger.error('Failed to delete user:', message)
    // Don't throw - user might already be deleted
  }
}

async function handleOrganizationCreated(data: any, logger: any) {
  logger.info('Creating organization/clinic:', {
    clerkOrgId: data.id,
    name: data.name,
    slug: data.slug,
  })

  try {
    await prisma.clinic.create({
      data: {
        organizationId: '', // Placeholder - need to link this to actual Organization
        name: data.name,
        email: data.public_metadata?.email || null,
        phone: data.public_metadata?.phone || null,
        address: data.public_metadata?.address || null,
      },
    })
    logger.info('Clinic created in database:', { name: data.name })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create clinic'
    logger.error('Failed to create clinic:', message)
    // Don't throw - return will still be sent
  }
}

async function handleMembershipCreated(data: any, logger: any) {
  const userId = data.public_user_data?.user_id
  const organizationId = data.organization.id
  const role = data.role // admin, basic_member, etc.
  
  logger.info('Adding user to organization:', {
    userId,
    organizationId,
    role,
  })

  try {
    // Find clinic by organization ID (need to look up relationship)
    const clinic = await prisma.clinic.findFirst({
      where: { organizationId: organizationId },
    })

    if (!clinic) {
      logger.warn('Clinic not found for organization:', { organizationId })
      return
    }

    // Update user's clinic association
    await prisma.user.update({
      where: { clerkId: userId },
      data: {
        role: data.role === 'admin' ? 'CLINIC_OWNER' : 'VET',
      },
    })
    logger.info('User added to clinic:', { clinicName: clinic.name })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to add user to clinic'
    logger.error('Failed to add user to clinic:', message)
    // Don't throw - return will still be sent
  }
}

async function handleMembershipDeleted(data: any, logger: any) {
  const userId = data.public_user_data?.user_id
  const organizationId = data.organization.id
  
  logger.info('Removing user from organization:', {
    userId,
    organizationId,
  })

  try {
    await prisma.user.update({
      where: { clerkId: userId },
      data: {
        role: 'PET_OWNER',
      },
    })
    logger.info('User removed from clinic')
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to remove user from clinic'
    logger.error('Failed to remove user from clinic:', message)
    // Don't throw - user might already be removed
  }
}
