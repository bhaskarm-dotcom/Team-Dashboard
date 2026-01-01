import { NextResponse } from 'next/server'
import { getValidToken, getWorkspaceId } from '@/lib/auth'

const PM_API_BASE_URL = process.env.PM_API_BASE_URL || 'https://whitelabeliqpm.whitelabeliq.net'

export async function GET() {
  try {
    console.log('🔍 [DEBUG-DETAIL] Debug detail endpoint called')
    
    // Get token
    const token = await getValidToken()
    console.log('🔍 [DEBUG-DETAIL] Token obtained')
    
    // Get workspace info
    const workspaceId = await getWorkspaceId()
    console.log('🔍 [DEBUG-DETAIL] Workspace info:', { workspaceId })
    
    // Use a sample task ID and project ID - you can modify these
    const taskId = 85733
    const projectId = '72506395967'
    
    const url = `${PM_API_BASE_URL}/api/v1/project/task/view?url_workspace_id=${workspaceId}`
    
    const payload = {
      workspace_id: workspaceId,
      project_id: projectId,
      task_id: taskId,
      full_project_access: true,
    }
    
    console.log('🔍 [DEBUG-DETAIL] Making request to:', url)
    console.log('🔍 [DEBUG-DETAIL] Request payload:', JSON.stringify(payload, null, 2))
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    })
    
    console.log('🔍 [DEBUG-DETAIL] Response status:', response.status, response.statusText)
    
    const data = await response.json()
    
    return NextResponse.json({
      success: true,
      url,
      requestPayload: payload,
      responseStatus: response.status,
      responseStatusText: response.statusText,
      responseData: data,
      responseKeys: data && typeof data === 'object' ? Object.keys(data) : 'N/A',
      hasData: !!data.data,
      dataType: data.data ? typeof data.data : 'N/A',
      dataKeys: data.data && typeof data.data === 'object' && !Array.isArray(data.data) ? Object.keys(data.data) : 'N/A',
      hasTask: !!data.data?.task,
      taskKeys: data.data?.task && typeof data.data.task === 'object' ? Object.keys(data.data.task) : 'N/A',
      fullResponse: data,
    })
  } catch (error) {
    console.error('🔍 [DEBUG-DETAIL] Error:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    }, { status: 500 })
  }
}

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

