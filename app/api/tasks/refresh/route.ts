import { NextResponse } from 'next/server'
import { fetchTasksFromPM, clearTaskCache } from '@/lib/pm-api'
import { clearAuthCache } from '@/lib/auth'

/**
 * API Route: POST /api/tasks/refresh
 * Manually refreshes the cache by clearing it and fetching fresh data
 */
export async function POST() {
  console.log('🔄 [API-ROUTE] POST /api/tasks/refresh called')
  const startTime = Date.now()
  
  try {
    // Clear both task cache and auth cache to force fresh login
    console.log('🗑️  [API-ROUTE] Clearing caches...')
    clearTaskCache()
    clearAuthCache()
    
    // Fetch fresh data (will trigger new login)
    console.log('📥 [API-ROUTE] Fetching fresh data...')
    const tasks = await fetchTasksFromPM()
    const duration = Date.now() - startTime
    console.log(`✅ [API-ROUTE] POST /api/tasks/refresh completed in ${duration}ms, returning ${tasks.length} tasks`)
    return NextResponse.json({ tasks, success: true, message: 'Cache refreshed' })
  } catch (error) {
    const duration = Date.now() - startTime
    console.error(`❌ [API-ROUTE] POST /api/tasks/refresh failed after ${duration}ms:`, error)
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      { error: 'Failed to refresh tasks', message: errorMessage, success: false },
      { status: 500 }
    )
  }
}

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

