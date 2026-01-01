import { NextResponse } from 'next/server'
import { getValidToken, getWorkspaceId, getAccessibleWorkspaceIds } from '@/lib/auth'

const PM_API_BASE_URL = process.env.PM_API_BASE_URL || 'https://whitelabeliqpm.whitelabeliq.net'

export async function GET() {
  try {
    console.log('🔍 [DEBUG] Debug endpoint called')
    
    // Get token
    const token = await getValidToken()
    console.log('🔍 [DEBUG] Token obtained')
    
    // Get workspace info
    const workspaceId = await getWorkspaceId()
    const accessibleWorkspaceIds = await getAccessibleWorkspaceIds()
    console.log('🔍 [DEBUG] Workspace info:', { workspaceId, accessibleWorkspaceIds })
    
    const url = `${PM_API_BASE_URL}/api/v1/dashboard/all-task?page=1&url_workspace_id=${workspaceId}`
    
    const requestBody = {
      workspace_id: accessibleWorkspaceIds,
      sort_value: '',
      is_preview: 0,
      order_by: '',
      task_priority: [],
      task_status: [],
      task_assignee: [],
      created_by: [],
      group_id: [15],
      work_type: [],
      project_id: [],
      client_id: [],
      sub_client_id: [],
      due_date_filter: 'this_month',
      search_term: null,
      start_date: null,
      end_date: null,
    }
    
    console.log('🔍 [DEBUG] Making request to:', url)
    console.log('🔍 [DEBUG] Request body:', JSON.stringify(requestBody, null, 2))
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: AbortSignal.timeout(15000),
    })
    console.log('🔍 [DEBUG] Response:', response)
    console.log('🔍 [DEBUG] Response status:', response.status, response.statusText)
    console.log('🔍 [DEBUG] Response headers:', Object.fromEntries(response.headers.entries()))
    
    const data = await response.json()
    
    return NextResponse.json({
      success: true,
      url,
      requestBody,
      responseStatus: response.status,
      responseStatusText: response.statusText,
      responseData: data,
      responseKeys: Object.keys(data),
      dataType: typeof data,
      isArray: Array.isArray(data),
      hasData: !!data.data,
      dataIsArray: Array.isArray(data.data),
      dataLength: Array.isArray(data.data) ? data.data.length : 'N/A',
      sampleItem: Array.isArray(data.data) && data.data.length > 0 ? data.data[0] : null,
    })
  } catch (error) {
    console.error('🔍 [DEBUG] Error:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    }, { status: 500 })
  }
}

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

