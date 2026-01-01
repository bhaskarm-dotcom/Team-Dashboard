import { Task, TaskFilters, SortConfig } from '@/types/task'

/**
 * Filters tasks based on provided filters
 */
export function filterTasks(tasks: Task[], filters: TaskFilters): Task[] {
  return tasks.filter(task => {
    if (filters.teamMember && task.assignedTo !== filters.teamMember) {
      return false
    }
    if (filters.status && task.status !== filters.status) {
      return false
    }
    if (filters.priority && task.priority !== filters.priority) {
      return false
    }
    if (filters.project && task.project !== filters.project) {
      return false
    }
    return true
  })
}

/**
 * Filters tasks by team member (shows both assigned and completed tasks)
 */
export function filterTasksByMember(tasks: Task[], member: string | null): Task[] {
  if (!member) {
    return tasks
  }
  
  // Filter to show all tasks for the selected member (both assigned and completed)
  return tasks.filter(task => task.assignedTo === member)
}

/**
 * Sorts tasks based on sort configuration
 */
export function sortTasks(tasks: Task[], sortConfig: SortConfig): Task[] {
  const sorted = [...tasks]
  
  sorted.sort((a, b) => {
    let aValue: any
    let bValue: any

    switch (sortConfig.field) {
      case 'title':
        aValue = (a.title || '').toLowerCase()
        bValue = (b.title || '').toLowerCase()
        break
      case 'assignedTo':
        aValue = (a.assignedTo || '').toLowerCase()
        bValue = (b.assignedTo || '').toLowerCase()
        break
      case 'status':
        aValue = (a.status || '').toLowerCase()
        bValue = (b.status || '').toLowerCase()
        break
      case 'priority':
        const priorityOrder: Record<string, number> = { 
          'Critical': 6, 
          'Important': 5, 
          'Normal': 4, 
          'Minor': 3, 
          'Pending Approval': 2, 
          'MVP': 1, 
          'Unassigned': 0 
        }
        aValue = priorityOrder[a.priority] ?? 0
        bValue = priorityOrder[b.priority] ?? 0
        break
      case 'project':
        aValue = (a.project || '').toLowerCase()
        bValue = (b.project || '').toLowerCase()
        break
      case 'dueDate':
        aValue = a.dueDate ? new Date(a.dueDate).getTime() : Infinity
        bValue = b.dueDate ? new Date(b.dueDate).getTime() : Infinity
        break
      case 'lastUpdated':
        aValue = new Date(a.lastUpdated).getTime()
        bValue = new Date(b.lastUpdated).getTime()
        break
      default:
        return 0
    }

    if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1
    if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1
    return 0
  })

  return sorted
}

/**
 * Groups tasks by team member
 */
export function groupTasksByMember(tasks: Task[]): Record<string, Task[]> {
  return tasks.reduce((acc, task) => {
    const member = task.assignedTo || 'Unassigned'
    if (!acc[member]) {
      acc[member] = []
    }
    acc[member].push(task)
    return acc
  }, {} as Record<string, Task[]>)
}

/**
 * Gets unique values for filter options
 */
export function getUniqueValues(tasks: Task[], field: keyof Task): string[] {
  const values = new Set<string>()
  tasks.forEach(task => {
    const value = task[field]
    if (value && typeof value === 'string') {
      values.add(value)
    }
  })
  return Array.from(values).sort()
}

/**
 * Formats date for display
 */
export function formatDate(dateString: string | null): string {
  if (!dateString) return 'No due date'
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    })
  } catch {
    return 'Invalid date'
  }
}

/**
 * Checks if a task is overdue
 */
export function isOverdue(dueDate: string | null): boolean {
  if (!dueDate) return false
  try {
    const date = new Date(dueDate)
    return date < new Date() && date.toDateString() !== new Date().toDateString()
  } catch {
    return false
  }
}

