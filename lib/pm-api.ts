import { Task } from '@/types/task'
import { cache } from './cache'
import { getValidToken, clearAuthCache, getWorkspaceId, getAccessibleWorkspaceIds } from './auth'

// API Configuration - Use environment variables for production
const PM_API_BASE_URL = process.env.PM_API_BASE_URL || 'https://whitelabeliqpm.whitelabeliq.net'
const CACHE_TTL = parseInt(process.env.CACHE_TTL || '300', 10)

const CACHE_KEY = 'pm-tasks'

/**
 * Fetches a single page of tasks from the PM tool API
 */
async function fetchTasksPage(
  token: string,
  workspaceId: string,
  accessibleWorkspaceIds: string[],
  page: number
): Promise<{ tasks: Task[], pagination: { current_page: number, last_page: number, total: number } }> {
  const url = `${PM_API_BASE_URL}/api/v1/dashboard/all-task?page=${page}&url_workspace_id=${workspaceId}`
  
  // Prepare POST body - explicitly include all statuses to fetch all tasks
  const requestBody = {
    workspace_id: accessibleWorkspaceIds,
    sort_value: '',
    is_preview: 0,
    order_by: '',
    task_priority: [],
    task_status: [
      'Unassigned',
      'Quote',
      'Reference',
      'Backlog',
      'To Do',
      'Doing',
      'QA',
      'Client Review',
      'Done',
      'Closed',
      'HOLD',
      'Awaiting Client Response',
      'Change Order'
    ],
    task_assignee: [],
    created_by: [],
    group_id: [
      15
    ],
    work_type: [],
    project_id: [],
    client_id: [],
    sub_client_id: [],
    due_date_filter: 'this_month', // Empty string to fetch all tasks regardless of due date
    search_term: '', // Empty string, not null
    start_date: '', // Empty string, not null
    end_date: '', // Empty string, not null
  }

  console.log(`📤 [PM-API] Fetching page ${page}...`)
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify(requestBody),
    signal: AbortSignal.timeout(15000), // 15 second timeout
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`PM API error on page ${page}: ${response.status} ${response.statusText}. Body: ${errorText.substring(0, 200)}`)
  }

  const data = await response.json()
  const tasks = extractTasks(data, workspaceId)
  
  // Extract pagination info
  const pagination = {
    current_page: data.data?.current_page || page,
    last_page: data.data?.last_page || 1,
    total: data.data?.total || tasks.length,
  }

  return { tasks, pagination }
}

/**
 * Fetches detailed task information from the PM tool API
 * Used to get start date, quoted hours, and used hours if not available in main endpoint
 */
export async function fetchTaskDetails(
  taskId: number | string,
  projectId: string,
  workspaceId: string,
  token: string
): Promise<{ startDate: string | null, dueDate: string | null, quotedHours: number | null, usedHours: number | null }> {
  // Convert taskId to number if it's a string
  const numericTaskId = typeof taskId === 'string' ? parseInt(taskId, 10) : taskId
  
  // Add url_workspace_id as query parameter
  const url = `${PM_API_BASE_URL}/api/v1/project/task/view?url_workspace_id=${workspaceId}`
  
  const payload = {
    workspace_id: workspaceId,
    project_id: projectId,
    task_id: numericTaskId,
    full_project_access: true,
  }
  
  console.log(`🔍 [PM-API] Fetching task details for task_id: ${numericTaskId}, project_id: ${projectId}`)
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000), // 10 second timeout
    })
    
    if (!response.ok) {
      const errorText = await response.text()
      console.error(`❌ [PM-API] Task details API error: ${response.status} ${response.statusText}. Body: ${errorText.substring(0, 200)}`)
      return { startDate: null, dueDate: null, quotedHours: null, usedHours: null }
    }
    
    const data = await response.json()
    
    // Log request payload and response structure for debugging
    console.log(`🔍 [PM-API] Request payload:`, JSON.stringify(payload, null, 2))
    console.log(`🔍 [PM-API] Response structure:`, {
      hasData: !!data.data,
      dataKeys: data.data && typeof data.data === 'object' && !Array.isArray(data.data) ? Object.keys(data.data) : 'N/A',
      hasTaskStartDate: !!data.data?.task_start_date,
      hasTaskDueDate: !!data.data?.task_due_date,
      hasEstimatedHours: !!data.data?.estimated_hours,
      hasTotalUtilizedHour: !!data.data?.totalUtilizedHour,
    })
    
    // Extract fields from response
    let startDate: string | null = null
    let dueDate: string | null = null
    let quotedHours: number | null = null
    let usedHours: number | null = null
    
    // Navigate through response structure
    // Response structure: {status, code, message, data: {id, task_title, task_start_date, task_due_date, estimated_hours, totalUtilizedHour, ...}, error}
    // Task data is directly in data.data
    const taskData = data.data
    
    if (taskData && typeof taskData === 'object') {
      // Check for start date
      if (taskData.task_start_date) {
        startDate = taskData.task_start_date
      } else if (taskData.start_date) {
        startDate = taskData.start_date
      }
      
      // Check for due date
      if (taskData.task_due_date) {
        dueDate = taskData.task_due_date
      } else if (taskData.due_date) {
        dueDate = taskData.due_date
      }
      
      // Check for estimated hours
      if (taskData.estimated_hours !== undefined && taskData.estimated_hours !== null) {
        quotedHours = typeof taskData.estimated_hours === 'number' 
          ? taskData.estimated_hours 
          : parseFloat(String(taskData.estimated_hours))
      } else if (taskData.quoted_hours !== undefined && taskData.quoted_hours !== null) {
        quotedHours = typeof taskData.quoted_hours === 'number' 
          ? taskData.quoted_hours 
          : parseFloat(String(taskData.quoted_hours))
      }
      
      // Check for used hours - totalUtilizedHour is in format "26:00" (hours:minutes)
      if (taskData.totalUtilizedHour !== undefined && taskData.totalUtilizedHour !== null) {
        const utilizedStr = String(taskData.totalUtilizedHour)
        // Parse "26:00" format to hours (decimal)
        if (utilizedStr.includes(':')) {
          const [hours, minutes] = utilizedStr.split(':').map(Number)
          usedHours = hours + (minutes / 60)
        } else {
          // If it's already a number or plain string, parse it
          usedHours = typeof taskData.totalUtilizedHour === 'number' 
            ? taskData.totalUtilizedHour 
            : parseFloat(utilizedStr)
        }
      } else if (taskData.used_hours !== undefined && taskData.used_hours !== null) {
        usedHours = typeof taskData.used_hours === 'number' 
          ? taskData.used_hours 
          : parseFloat(String(taskData.used_hours))
      } else if (taskData.utilized_hours !== undefined && taskData.utilized_hours !== null) {
        usedHours = typeof taskData.utilized_hours === 'number' 
          ? taskData.utilized_hours 
          : parseFloat(String(taskData.utilized_hours))
      } else if (taskData.hoursUtilizedInHour) {
        // Also check hoursUtilizedInHour which is in "26:00" format
        const utilizedStr = String(taskData.hoursUtilizedInHour)
        if (utilizedStr.includes(':')) {
          const [hours, minutes] = utilizedStr.split(':').map(Number)
          usedHours = hours + (minutes / 60)
        }
      }
    } else {
      console.warn(`⚠️  [PM-API] No task data found in details response`)
    }
    
    // Log extracted values for debugging
    console.log(`🔍 [PM-API] Extracted values:`, {
      startDate,
      dueDate,
      quotedHours,
      usedHours
    })
    
    return { startDate, dueDate, quotedHours, usedHours }
  } catch (error) {
    console.error(`❌ [PM-API] Error fetching task details for task ${taskId}:`, error)
    return { startDate: null, dueDate: null, quotedHours: null, usedHours: null }
  }
}

/**
 * Fetches tasks from the PM tool API
 * Fetches all pages to get all tasks across all statuses
 * Uses Bearer token authentication and implements caching
 */
export async function fetchTasksFromPM(): Promise<Task[]> {
  console.log('📋 [PM-API] fetchTasksFromPM called')
  
  // Check cache first
  const cached = cache.get<Task[]>(CACHE_KEY)
  if (cached) {
    console.log('✅ [PM-API] Returning cached tasks, count:', cached.length)
    return cached
  }
  
  console.log('📋 [PM-API] No cache found, fetching from API...')

  // Get valid token (will auto-login if needed)
  let token: string
  try {
    console.log('🔑 [PM-API] Getting valid token...')
    token = await getValidToken()
    console.log('✅ [PM-API] Token obtained successfully')
  } catch (authError) {
    console.error('❌ [PM-API] Authentication failed:', authError)
    throw new Error('Authentication failed. Cannot fetch tasks without valid authentication.')
  }

  // Get workspace_id and accessible workspace IDs
  let workspaceId: string
  let accessibleWorkspaceIds: string[]
  try {
    console.log('🏢 [PM-API] Getting workspace information...')
    workspaceId = await getWorkspaceId()
    accessibleWorkspaceIds = await getAccessibleWorkspaceIds()
    console.log('✅ [PM-API] Workspace info obtained:', { workspaceId, accessibleWorkspaceIds })
  } catch (error) {
    console.error('❌ [PM-API] Failed to get workspace_id:', error)
    throw new Error('Failed to get workspace_id. Cannot fetch tasks.')
  }

  try {
    // Fetch first page to get pagination info
    console.log('📄 [PM-API] Fetching first page to get pagination info...')
    const firstPageResult = await fetchTasksPage(token, workspaceId, accessibleWorkspaceIds, 1)
    const allTasks: Task[] = [...firstPageResult.tasks]
    const { last_page, total } = firstPageResult.pagination

    console.log(`📊 [PM-API] Pagination info: ${total} total tasks across ${last_page} pages`)

    // Fetch remaining pages if there are more
    if (last_page > 1) {
      console.log(`📄 [PM-API] Fetching remaining ${last_page - 1} pages (this may take a while for large datasets)...`)
      
      // Fetch pages in parallel batches to speed up (but limit concurrency to avoid overwhelming the API)
      const batchSize = 5 // Fetch 5 pages at a time
      for (let batchStart = 2; batchStart <= last_page; batchStart += batchSize) {
        const batchEnd = Math.min(batchStart + batchSize - 1, last_page)
        const batchPages = Array.from({ length: batchEnd - batchStart + 1 }, (_, i) => batchStart + i)
        
        console.log(`📄 [PM-API] Fetching pages ${batchStart}-${batchEnd} of ${last_page} (${Math.round((batchStart / last_page) * 100)}% complete)...`)
        
        const batchPromises = batchPages.map(page => 
          fetchTasksPage(token, workspaceId, accessibleWorkspaceIds, page).catch(error => {
            console.error(`❌ [PM-API] Error fetching page ${page}:`, error)
            // Return empty tasks but don't fail completely
            return { tasks: [], pagination: { current_page: page, last_page, total: 0 } }
          })
        )
        
        const batchResults = await Promise.all(batchPromises)
        const batchTasks = batchResults.flatMap(result => result.tasks)
        allTasks.push(...batchTasks)
        
        console.log(`✅ [PM-API] Fetched pages ${batchStart}-${batchEnd}, total tasks so far: ${allTasks.length} / ${total}`)
        
        // Small delay between batches to avoid overwhelming the API
        if (batchEnd < last_page) {
          await new Promise(resolve => setTimeout(resolve, 100)) // 100ms delay
        }
      }
    }

    console.log(`✅ [PM-API] Fetched all ${allTasks.length} tasks from ${last_page} pages`)
    console.log(`ℹ️  [PM-API] Task details (start date, hours) will be fetched on-demand when viewing task details`)

    // Cache the result
    cache.set(CACHE_KEY, allTasks, CACHE_TTL)
    console.log(`💾 [PM-API] Cached ${allTasks.length} tasks for ${CACHE_TTL} seconds`)

    return allTasks
  } catch (error) {
    console.error('❌ [PM-API] Error fetching tasks from PM tool:', error)
    if (error instanceof Error) {
      console.error('❌ [PM-API] Error details:', {
        message: error.message,
        stack: error.stack?.substring(0, 500)
      })
    }
    throw error
  }
}

/**
 * Extracts tasks from API response
 */
function extractTasks(data: any, workspaceId?: string): Task[] {
  // API response structure: {status: true, code: 200, data: {task_list: [...], current_page: 1, ...}}
  // Tasks are in data.data.task_list
  if (data && data.data && typeof data.data === 'object' && !Array.isArray(data.data)) {
    if (data.data.task_list && Array.isArray(data.data.task_list)) {
      console.log(`📦 [PM-API] Found ${data.data.task_list.length} tasks in data.data.task_list array`)
      
      try {
        const tasks = data.data.task_list.map((item: any, index: number) => {
          try {
            return transformTask(item, workspaceId)
          } catch (error) {
            console.error(`❌ [PM-API] Error transforming task at index ${index}:`, error)
            console.error(`❌ [PM-API] Task item:`, JSON.stringify(item).substring(0, 500))
            throw error
          }
        })
        console.log(`✅ [PM-API] Successfully transformed ${tasks.length} tasks`)
        return tasks
      } catch (error) {
        console.error('❌ [PM-API] Error during task transformation:', error)
        throw error
      }
    }
  }
  
  // If no tasks found, log the structure for debugging
  console.warn('⚠️  [PM-API] No tasks found in API response. Response structure:', {
    type: typeof data,
    isArray: Array.isArray(data),
    keys: data && typeof data === 'object' ? Object.keys(data) : 'N/A',
    hasData: !!data.data,
    dataType: data.data ? typeof data.data : 'N/A',
    dataKeys: data.data && typeof data.data === 'object' ? Object.keys(data.data) : 'N/A',
    sample: data && typeof data === 'object' ? JSON.stringify(data).substring(0, 1000) : data
  })
  
  return []
}

/**
 * Transforms PM tool API response to our Task interface
 */
function transformTask(item: any, workspaceId?: string): Task {
  // Handle assignee - API uses user_name or task_assignee_details
  let assignedTo = 'Unassigned'
  if (item.user_name) {
    assignedTo = item.user_name
  } else if (item.task_assignee_details && Array.isArray(item.task_assignee_details) && item.task_assignee_details.length > 0) {
    const assignee = item.task_assignee_details[0]
    assignedTo = assignee.name || assignee.text || assignee.email || 'Unassigned'
  } else if (item.assignee) {
    assignedTo = typeof item.assignee === 'string' 
      ? item.assignee 
      : (item.assignee.name || item.assignee.email || item.assignee.full_name || item.assignee.short_name || 'Unassigned')
  } else if (item.assigned_to) {
    assignedTo = typeof item.assigned_to === 'string'
      ? item.assigned_to
      : (item.assigned_to.name || item.assigned_to.email || item.assigned_to.full_name || item.assigned_to.short_name || 'Unassigned')
  }
  
  // Handle project - API uses project_name or display_project_title
  let project = 'Unassigned'
  if (item.project_name) {
    project = item.project_name
  } else if (item.display_project_title) {
    project = item.display_project_title
  } else if (item.project) {
    project = typeof item.project === 'string'
      ? item.project
      : (item.project.name || item.project.title || item.project.project_name || 'Unassigned')
  } else if (item.project_client_details?.company_name) {
    project = item.project_client_details.company_name
  }
  
  // Handle due date - API uses due_date or task_due_date
  let dueDate: string | null = null
  if (item.due_date) {
    dueDate = item.due_date
  } else if (item.task_due_date) {
    dueDate = item.task_due_date
  } else if (item.deadline) {
    dueDate = item.deadline
  }
  
  // Handle last updated - API uses created_date
  let lastUpdated = new Date().toISOString()
  if (item.created_date) {
    lastUpdated = item.created_date
  } else if (item.updated_at) {
    lastUpdated = item.updated_at
  } else if (item.lastUpdated) {
    lastUpdated = item.lastUpdated
  } else if (item.updated) {
    lastUpdated = item.updated
  }
  
  // Handle status - API uses task_status
  let status = 'To Do'
  if (item.task_status) {
    status = item.task_status
  } else if (item.status) {
    status = item.status
  } else if (item.state) {
    status = item.state
  }
  
  // Handle priority - API uses project_task_severity array
  let priority = 'Medium'
  if (item.project_task_severity && Array.isArray(item.project_task_severity) && item.project_task_severity.length > 0) {
    const severity = item.project_task_severity[0]
    priority = severity.severity_name || severity.text || 'Medium'
  } else if (item.priority) {
    priority = item.priority
  } else if (item.task_priority) {
    priority = item.task_priority
  }
  
  // Extract task_id and project_id for detailed endpoint calls
  const taskId = item.task_id || item.id
  const projectId = item.project_id
  
  // Try to extract new fields from main API response
  let startDate: string | null = null
  let quotedHours: number | null = null
  let usedHours: number | null = null
  
  // Check for task_start_date
  if (item.task_start_date) {
    startDate = item.task_start_date
  } else if (item.start_date) {
    startDate = item.start_date
  }
  
  // Check for estimated_hours
  if (item.estimated_hours !== undefined && item.estimated_hours !== null) {
    quotedHours = typeof item.estimated_hours === 'number' ? item.estimated_hours : parseFloat(item.estimated_hours)
  } else if (item.quoted_hours !== undefined && item.quoted_hours !== null) {
    quotedHours = typeof item.quoted_hours === 'number' ? item.quoted_hours : parseFloat(item.quoted_hours)
  }
  
  // Check for totalUtilizedHour
  if (item.totalUtilizedHour !== undefined && item.totalUtilizedHour !== null) {
    usedHours = typeof item.totalUtilizedHour === 'number' ? item.totalUtilizedHour : parseFloat(item.totalUtilizedHour)
  } else if (item.used_hours !== undefined && item.used_hours !== null) {
    usedHours = typeof item.used_hours === 'number' ? item.used_hours : parseFloat(item.used_hours)
  } else if (item.utilized_hours !== undefined && item.utilized_hours !== null) {
    usedHours = typeof item.utilized_hours === 'number' ? item.utilized_hours : parseFloat(item.utilized_hours)
  }
  
  const task: Task = {
    id: String(item.id || item.task_id || Math.random().toString(36).substr(2, 9)),
    title: item.task_title || item.title || item.name || item.task_name || 'Untitled Task',
    assignedTo: assignedTo,
    status: normalizeStatus(status),
    priority: normalizePriority(priority),
    dueDate: dueDate,
    startDate: startDate,
    quotedHours: quotedHours,
    usedHours: usedHours,
    project: project,
    lastUpdated: lastUpdated,
    taskId: taskId ? (typeof taskId === 'number' ? taskId : parseInt(String(taskId), 10)) : undefined,
    projectId: projectId ? String(projectId) : undefined,
    workspaceId: workspaceId || item.workspace_id || undefined,
  }
  
  return task
}

function normalizeStatus(status: string): Task['status'] {
  const normalized = status.toLowerCase().trim()
  
  // Map API statuses to our status types
  if (normalized.includes('unassigned')) return 'Unassigned'
  if (normalized.includes('quote')) return 'Quote'
  if (normalized.includes('reference')) return 'Reference'
  if (normalized.includes('backlog')) return 'Backlog'
  if (normalized.includes('todo') || normalized.includes('to do')) return 'To Do'
  if (normalized.includes('doing')) return 'Doing'
  if (normalized === 'qa' || normalized.includes('qa')) return 'QA'
  if (normalized.includes('client review') || normalized.includes('client_review')) return 'Client Review'
  if (normalized.includes('done') || normalized.includes('complete')) return 'Done'
  if (normalized.includes('closed')) return 'Closed'
  if (normalized.includes('hold')) return 'HOLD'
  if (normalized.includes('awaiting client response') || normalized.includes('awaiting_client_response')) return 'Awaiting Client Response'
  if (normalized.includes('change order') || normalized.includes('change_order')) return 'Change Order'
  
  // Fallback mappings for old status names (if any)
  if (normalized.includes('progress') || normalized.includes('in progress')) return 'Doing'
  if (normalized.includes('block')) return 'HOLD'
  
  // Default to Unassigned if no match
  return 'Unassigned'
}

function normalizePriority(priority: string): Task['priority'] {
  const normalized = priority.toLowerCase().trim()
  
  // Map API priorities to our priority types
  if (normalized.includes('unassigned')) return 'Unassigned'
  if (normalized.includes('critical')) return 'Critical'
  if (normalized.includes('important')) return 'Important'
  if (normalized.includes('normal')) return 'Normal'
  if (normalized.includes('minor')) return 'Minor'
  if (normalized.includes('pending') && normalized.includes('approval')) return 'Pending Approval'
  if (normalized.includes('mvp')) return 'MVP'
  
  // Fallback mappings for old priority names (if any)
  if (normalized.includes('urgent') || normalized.includes('high')) return 'Critical'
  if (normalized.includes('medium')) return 'Normal'
  if (normalized.includes('low')) return 'Minor'
  
  // Default to Unassigned if no match
  return 'Unassigned'
}

/**
 * Clears the cache (useful for manual refresh)
 */
export function clearTaskCache(): void {
  cache.invalidate(CACHE_KEY)
}

