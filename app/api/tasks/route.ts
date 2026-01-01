import { NextResponse } from 'next/server'
import { fetchTasksFromPM } from '@/lib/pm-api'

/**
 * API Route: GET /api/tasks
 * Proxies requests to PM tool API with Bearer token authentication
 * Implements caching and error handling
 */
export async function GET() {
  console.log('🌐 [API-ROUTE] GET /api/tasks called')
  const startTime = Date.now()
  
  try {
    const tasks = await fetchTasksFromPM()
    const duration = Date.now() - startTime
    console.log(`✅ [API-ROUTE] GET /api/tasks completed in ${duration}ms, returning ${tasks.length} tasks`)
    return NextResponse.json({ tasks, success: true })
  } catch (error) {
    const duration = Date.now() - startTime
    console.error(`❌ [API-ROUTE] GET /api/tasks failed after ${duration}ms:`, error)
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    
    // Return appropriate status code with detailed error message
    if (errorMessage.includes('configuration')) {
      return NextResponse.json(
        { error: 'Server configuration error', success: false, details: errorMessage },
        { status: 500 }
      )
    }
    
    if (errorMessage.includes('timeout') || errorMessage.includes('network')) {
      return NextResponse.json(
        { error: 'PM tool API is currently unavailable', success: false, details: errorMessage },
        { status: 503 }
      )
    }
    
    if (errorMessage.includes('non-JSON') || errorMessage.includes('web page')) {
      return NextResponse.json(
        { 
          error: 'API endpoint configuration issue', 
          success: false, 
          details: 'The provided URL appears to be a web page, not an API endpoint. Please provide the correct API endpoint URL (e.g., /api/tasks).',
          message: errorMessage
        },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { error: 'Failed to fetch tasks', success: false, details: errorMessage },
      { status: 500 }
    )
  }
}

// Ensure this is a server-side only route
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

