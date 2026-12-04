import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../../generated/prisma/client'

function getPostgresUrl(url: string): string {
  if (url.startsWith('prisma+postgres://')) {
    const urlObj = new URL(url)
    const apiKey = urlObj.searchParams.get('api_key')
    return `postgres://${urlObj.host}?api_key=${apiKey}`
  }
  return url
}

const connectionString = getPostgresUrl(process.env.DATABASE_URL || '')
const adapter = new PrismaPg({ connectionString })

export const prisma = new PrismaClient({ adapter })
