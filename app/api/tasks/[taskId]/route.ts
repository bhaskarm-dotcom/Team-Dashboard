import { NextResponse } from 'next/server'
import { fetchTaskDetails } from '@/lib/pm-api'
import { getValidToken, getWorkspaceId } from '@/lib/auth'

/**
 * API Route: GET /api/tasks/[taskId]
 * Fetches detailed task information on-demand
 */
export async function GET(
  request: Request,
  { params }: { params: { taskId: string } }
) {
  console.log('🌐 [API-ROUTE] GET /api/tasks/[taskId] called', { taskId: params.taskId })
  const startTime = Date.now()
  
  try {
    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get('projectId')
    const workspaceIdParam = searchParams.get('workspaceId')
    
    if (!projectId) {
      return NextResponse.json(
        { error: 'projectId query parameter is required', success: false },
        { status: 400 }
      )
    }
    
    // Get token and workspace ID
    const token = await getValidToken()
    const workspaceId = workspaceIdParam || await getWorkspaceId()
    
    console.log(`🔍 [API-ROUTE] Fetching details for task ${params.taskId}, project ${projectId}, workspace ${workspaceId}`)
    
    // Fetch task details
    const details = await fetchTaskDetails(
      params.taskId,
      projectId,
      workspaceId,
      token
    )
    
    const duration = Date.now() - startTime
    console.log(`✅ [API-ROUTE] GET /api/tasks/[taskId] completed in ${duration}ms`)
    
    return NextResponse.json({
      success: true,
      details: {
        startDate: details.startDate,
        dueDate: details.dueDate,
        quotedHours: details.quotedHours,
        usedHours: details.usedHours,
      }
    })
  } catch (error) {
    const duration = Date.now() - startTime
    console.error(`❌ [API-ROUTE] GET /api/tasks/[taskId] failed after ${duration}ms:`, error)
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    
    return NextResponse.json(
      { error: 'Failed to fetch task details', success: false, details: errorMessage },
      { status: 500 }
    )
  }
}

// Ensure this is a server-side only route
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

