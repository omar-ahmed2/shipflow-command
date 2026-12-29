import { cache } from '@/lib/cache';

/**
 * طبقة الشبكة: إعادة المحاولة عند مشاكل الاتصال، والكاش القصير.
 * كل نداء لقاعدة البيانات بيمر من هنا.
 */

// Error handling types
type ConnectionError = {
  message: string;
  code?: string;
  isConnectionError: boolean;
}

// Check if error is connection-related
export function isConnectionError(error: any): boolean {
  if (!error) return false
  const message = error.message?.toLowerCase() || ''
  const code = error.code?.toLowerCase() || ''
  
  return (
    message.includes('too many connections') ||
    message.includes('connection') ||
    message.includes('pool') ||
    message.includes('timeout') ||
    code === '08006' || // connection_failure
    code === '08000' || // connection_exception
    code === '53300'   // too_many_connections
  )
}

// Retry logic with exponential backoff
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: any
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error
      
      // Don't retry if not a connection error
      if (!isConnectionError(error)) {
        throw error
      }
      
      // Clear cache on connection error to prevent stale data
      if (attempt === 0) {
        cache.clear()
      }
      
      // Exponential backoff: 1s, 2s, 4s
      const delay = baseDelay * Math.pow(2, attempt)
      console.warn(`Connection error, retrying in ${delay}ms... (attempt ${attempt + 1}/${maxRetries})`)
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }
  
  throw lastError
}

// Optimized query wrapper with caching
export async function withCacheAndRetry<T>(
  fn: () => Promise<T>,
  cacheKey: string,
  ttl: number = 30000,
  maxRetries: number = 3
): Promise<T> {
  // Try cache first
  const cached = cache.get<T>(cacheKey)
  if (cached !== null) {
    return cached
  }
  
  // Execute with retry
  const result = await withRetry(fn, maxRetries)
  
  // Store in cache
  cache.set(cacheKey, result, ttl)
  
  return result
}

// Invalidate cache helper
export function invalidateCache(key: string | string[]): void {
  if (Array.isArray(key)) {
    key.forEach(k => cache.delete(k))
  } else {
    cache.delete(key)
  }
}
