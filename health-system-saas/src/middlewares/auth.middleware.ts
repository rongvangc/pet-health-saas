import { verifyToken } from '@clerk/backend'
import { prisma } from '../lib/prisma'
import { USER_ROLES, getRolePermissions, isStaffRole } from '../constants/roles'
import type { ApiMiddleware } from 'motia'

/**
 * Shared Authentication Middleware
 * Token verification with caching for performance
 */

interface CachedToken {
  user: any
  expiresAt: number
}

const tokenCache = new Map<string, CachedToken>()
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

// Auto-cleanup expired tokens every 10 minutes
setInterval(() => {
  const now = Date.now()
  for (const [token, cached] of tokenCache.entries()) {
    if (cached.expiresAt < now) {
      tokenCache.delete(token)
    }
  }
}, 10 * 60 * 1000)

/**
 * Clerk JWT Authentication Middleware
 * Verifies Bearer token and attaches user to request
 * 
 * Usage:
 * ```typescript
 * import { clerkAuth } from '../middlewares/auth.middleware'
 * 
 * export const config = {
 *   middleware: [clerkAuth],
 *   // ...
 * }
 * ```
 */
export const clerkAuth: ApiMiddleware = async (req: any, ctx, next) => {
  try {
    // Extract token from Authorization header
    const authHeader = Array.isArray(req.headers.authorization)
      ? req.headers.authorization[0]
      : req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return {
        status: 401,
        body: { 
          error: 'Unauthorized', 
          message: 'Missing or invalid Authorization header. Expected: "Bearer <token>"' 
        },
      }
    }

    const token = authHeader.substring(7)

    if (!token || token.trim().length === 0) {
      return {
        status: 401,
        body: { error: 'Unauthorized', message: 'Empty token provided' },
      }
    }

    // Check cache first (performance optimization)
    const cached = tokenCache.get(token)
    if (cached && cached.expiresAt > Date.now()) {
      req.user = cached.user
      ctx.logger.info('User authenticated (cached)', { 
        userId: req.user.id, 
        role: req.user.role 
      })
      return await next()
    }

    // Verify token with Clerk
    if (!process.env.CLERK_SECRET_KEY) {
      ctx.logger.error('CLERK_SECRET_KEY not configured')
      return {
        status: 500,
        body: { error: 'Server Error', message: 'Authentication service not configured' },
      }
    }

    const payload = await verifyToken(token, {
      secretKey: process.env.CLERK_SECRET_KEY,
    })

    if (!payload || !payload.sub) {
      return {
        status: 401,
        body: { error: 'Unauthorized', message: 'Invalid or expired token' },
      }
    }

    // Extract user metadata
    const publicMeta = (payload.publicMetadata || {}) as any
    const role = publicMeta.role || USER_ROLES.PET_OWNER
    const permissions = getRolePermissions(role)

    // Build complete user object
    const user = {
      id: payload.sub,
      email: payload.email as string,
      emailVerified: payload.email_verified || false,
      phoneNumber: payload.phone_number as string | undefined,
      
      firstName: payload.first_name as string | undefined,
      lastName: payload.last_name as string | undefined,
      imageUrl: payload.image_url as string | undefined,
      
      role,
      permissions,
      isStaff: isStaffRole(role),
      
      organizationId: payload.org_id as string | undefined,
      organizationRole: payload.org_role as string | undefined,
      clinicId: publicMeta.clinicId,
      clinicIds: publicMeta.clinicIds || (publicMeta.clinicId ? [publicMeta.clinicId] : []),
      
      banned: publicMeta.banned || false,
      createdAt: new Date(payload.iat! * 1000).toISOString(),
      lastLoginAt: new Date().toISOString(),
    }

    // Check if user is banned
    if (user.banned) {
      ctx.logger.warn('Banned user attempted access', { userId: user.id })
      return {
        status: 403,
        body: { error: 'Forbidden', message: 'Account has been banned' },
      }
    }

    // Sync user to database if not exists (auto-create on first login)
    let dbUserId = user.id // Default to clerkId, will update if found/created
    try {
      const existingUser = await prisma.user.findUnique({
        where: { clerkId: user.id },
      })

      if (existingUser) {
        dbUserId = existingUser.id
        ctx.logger.info('User found in database', { 
          clerkId: user.id,
          dbUserId: existingUser.id,
          email: user.email 
        })
      } else {
        ctx.logger.info('Creating new user from Clerk', { 
          clerkId: user.id, 
          email: user.email 
        })

        const newUser = await prisma.user.create({
          data: {
            clerkId: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
          },
        })

        dbUserId = newUser.id
        ctx.logger.info('User synced to database', { 
          clerkId: user.id,
          dbUserId: newUser.id,
          email: user.email 
        })
      }
    } catch (syncError: any) {
      // Log but don't fail - user auth should still succeed
      ctx.logger.error('Failed to sync user to database', {
        clerkId: user.id,
        error: syncError.message,
      })
    }

    // Attach database user ID to user object for use in handlers
    user.dbId = dbUserId

    // Cache verified token
    tokenCache.set(token, {
      user,
      expiresAt: Date.now() + CACHE_TTL,
    })

    // Attach user to request
    req.user = user
    ctx.logger.info('User authenticated', { 
      userId: user.id, 
      role: user.role,
      email: user.email 
    })

    return await next()
    
  } catch (error: any) {
    ctx.logger.error('Authentication error:', { 
      error: error.message,
      stack: error.stack 
    })
    
    // Handle specific Clerk errors
    if (error.message?.includes('token')) {
      return {
        status: 401,
        body: { error: 'Unauthorized', message: 'Token verification failed' },
      }
    }
    
    return {
      status: 500,
      body: { error: 'Server Error', message: 'Authentication failed' },
    }
  }
}

/**
 * Optional: Clear token cache manually
 * Useful for testing or forced logout scenarios
 */
export function clearTokenCache(token?: string) {
  if (token) {
    tokenCache.delete(token)
  } else {
    tokenCache.clear()
  }
}

/**
 * Get cache statistics (for monitoring)
 */
export function getCacheStats() {
  return {
    size: tokenCache.size,
    tokens: Array.from(tokenCache.keys()).map(key => ({
      token: key.substring(0, 20) + '...',
      expiresAt: tokenCache.get(key)?.expiresAt,
    })),
  }
}
