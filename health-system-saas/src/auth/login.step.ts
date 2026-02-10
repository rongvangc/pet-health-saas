import { z } from 'zod'
import { createClerkClient } from '@clerk/backend'
import type { Handlers } from 'motia'

/**
 * Login API Step
 * 
 * Note: Primary authentication happens via Clerk client SDK (@clerk/clerk-expo)
 * This endpoint can be used for server-side verification or custom flows
 * 
 * For mobile/web clients:
 * 1. Use Clerk's signIn() from client SDK
 * 2. Client receives JWT token automatically
 * 3. Include token in Authorization header for protected endpoints
 */
export const config = {
  name: 'Login',
  type: 'api',
  method: 'POST',
  path: '/auth/login',
  bodySchema: z.object({
    identifier: z.string(), // email or username
    password: z.string().min(6),
  }),
  emits: ['user.logged_in'],
}

export const handler: Handlers['Login'] = async (req, { logger }) => {
  const { body } = req
  try {
    const { identifier, password } = body

    // Note: Clerk doesn't provide direct password verification in backend SDK
    // Authentication should happen via Clerk client SDK
    
    logger.info('Login attempt', { identifier })

    return {
      status: 200,
      body: {
        success: false,
        message: 'Use Clerk client SDK for authentication',
        instructions: {
          mobile: 'Use signIn() from @clerk/clerk-expo',
          web: 'Use signIn() from @clerk/clerk-react',
          flow: [
            '1. Client calls Clerk signIn()',
            '2. Clerk returns JWT token',
            '3. Client includes token in Authorization: Bearer <token>',
            '4. Backend verifies token via middleware',
          ],
        },
        authEndpoint: 'https://api.clerk.dev/v1/client/sign_ins',
      },
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Login failed'
    logger.error('Login error:', error)
    return {
      status: 500,
      body: {
        success: false,
        error: message,
      },
    }
  }
}
