/**
 * Prisma Client Instance for Prisma ORM v7
 * 
 * Simple, straightforward instantiation following official Prisma quickstart:
 * https://www.prisma.io/docs/getting-started/prisma-orm/quickstart/postgresql
 * 
 * For long-running applications:
 * - Single instance is automatically cached by Node.js module system
 * - Connection pool managed by pg driver
 * - No need to explicitly disconnect
 */

import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is not set')
}

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

export { prisma }
export default prisma

