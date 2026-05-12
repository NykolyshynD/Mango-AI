import { createClient, type RedisClientType } from 'redis'
import dotenv from 'dotenv'

dotenv.config()

export const redisClient: RedisClientType = createClient({
  url: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
})

redisClient.on('error', (err: unknown) => {
  if (err instanceof Error) console.error('Redis error:', err.message)
  else console.error('Redis unknown error:', err)
})

export async function connectRedis(): Promise<void> {
  if (!redisClient.isOpen) {
    await redisClient.connect()
    console.log('Redis connected')
  }
}