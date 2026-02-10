import { z } from 'zod'
import { createClerkClient } from '@clerk/backend'
import { USER_ROLES, type UserRole } from '../constants/roles'
import type { Handlers } from 'motia'
import { emitEvent } from '../utils/emit'

/**
 * Signup API Step
 * Creates new user in Clerk with enhanced role system
 */
export const config = {
  name: 'Signup',
  type: 'api',
  method: 'POST',
  path: '/auth/signup',
  bodySchema: z.object({
    email: z.string().email(),
    password: z.string().min(8),
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    phoneNumber: z.string().optional(),
    role: z.enum([
      USER_ROLES.SYSTEM_ADMIN,
      USER_ROLES.CLINIC_OWNER,
      USER_ROLES.VET,
      USER_ROLES.RECEPTIONIST,
      USER_ROLES.PET_OWNER,
    ]).optional(),
    clinicId: z.string().optional(), // Assign user to clinic
    organizationId: z.string().optional(), // Clerk organization
  }),
  emits: ['user.created'],
}

export const handler: Handlers['Signup'] = async (req, { emit, logger }) => {
  const { body } = req
  const clerkClient = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY! })
  
  try {
    const { 
      email, 
      password, 
      firstName, 
      lastName, 
      phoneNumber,
      role, 
      clinicId, 
      organizationId 
    } = body

    // Default role is PET_OWNER
    const userRole = role || USER_ROLES.PET_OWNER

    // Create user in Clerk with enhanced metadata
    const user = await clerkClient.users.createUser({
      emailAddress: [email],
      password,
      firstName,
      lastName,
      phoneNumber: phoneNumber ? [phoneNumber] : undefined,
      publicMetadata: {
        role: userRole,
        clinicId: clinicId,
        clinicIds: clinicId ? [clinicId] : [],
        banned: false,
      },
    })

    logger.info('User created successfully', {
      userId: user.id,
      email,
      role: userRole,
      clinicId,
    })

    // Emit event for other services (e.g., create user record in DB)
    await emitEvent(emit, {
      topic: 'user.created',
      data: {
        userId: user.id,
        email,
        firstName,
        lastName,
        phoneNumber,
        role: userRole,
        clinicId,
        organizationId,
      },
    })

    return {
      status: 201,
      body: {
        success: true,
        message: 'Account created successfully',
        user: {
          id: user.id,
          email: user.emailAddresses[0]?.emailAddress,
          firstName: user.firstName,
          lastName: user.lastName,
          phoneNumber: user.phoneNumbers[0]?.phoneNumber,
          role: userRole,
          clinicId,
          emailVerified: user.emailAddresses[0]?.verification?.status === 'verified',
          createdAt: new Date(user.createdAt).toISOString(),
        },
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Signup failed'
    const code = error instanceof Error ? (error as { errors?: Array<{ code?: string }> }).errors?.[0]?.code : undefined
    logger.error('Signup error:', {
      error: message,
      code,
    })
    
    if (code === 'form_identifier_exists') {
      return {
        status: 409,
        body: {
          success: false,
          error: 'Email already exists',
          message: 'An account with this email already exists',
        },
      }
    }

    return {
      status: 400,
      body: {
        success: false,
        error: message,
      },
    }
  }
}
