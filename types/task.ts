export type TaskStatus = 'Unassigned' | 'Quote' | 'Reference' | 'Backlog' | 'To Do' | 'Doing' | 'QA' | 'Client Review' | 'Done' | 'Closed' | 'HOLD' | 'Awaiting Client Response' | 'Change Order'
export type TaskPriority = 'Unassigned' | 'Critical' | 'Important' | 'Normal' | 'Minor' | 'Pending Approval' | 'MVP'

export interface Task {
  id: string
  title: string
  assignedTo: string
  status: TaskStatus
  priority: TaskPriority
  dueDate: string | null
  startDate: string | null
  quotedHours: number | null
  usedHours: number | null
  project: string
  lastUpdated: string
  // Internal fields for API calls (not displayed in UI)
  taskId?: number | string
  projectId?: string
  workspaceId?: string
}

export interface TaskFilters {
  teamMember?: string
  status?: TaskStatus
  priority?: TaskPriority
  project?: string
}

export type SortField = 'title' | 'assignedTo' | 'status' | 'priority' | 'project' | 'dueDate' | 'lastUpdated'
export type SortDirection = 'asc' | 'desc'

export interface SortConfig {
  field: SortField
  direction: SortDirection
}

