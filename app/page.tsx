'use client'

import { useState, useEffect } from 'react'
import { Task, TaskFilters, SortConfig, TaskStatus, TaskPriority } from '@/types/task'
import { filterTasks, sortTasks, groupTasksByMember, getUniqueValues, filterTasksByMember } from '@/lib/utils'
import TaskTable from '@/components/TaskTable'
import TaskGroupedView from '@/components/TaskGroupedView'
import Filters from '@/components/Filters'
import LoadingSpinner from '@/components/LoadingSpinner'
import ErrorMessage from '@/components/ErrorMessage'
import ThemeToggle from '@/components/ThemeToggle'
import Sidebar from '@/components/Sidebar'
import TaskCharts from '@/components/TaskCharts'

type ViewMode = 'table' | 'grouped'

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('table')
  const [filters, setFilters] = useState<TaskFilters>({})
  const [sortConfig, setSortConfig] = useState<SortConfig>({ field: 'dueDate', direction: 'asc' })
  const [autoRefresh, setAutoRefresh] = useState(false)
  const [selectedMember, setSelectedMember] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Fetch tasks from API
  const fetchTasks = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch('/api/tasks')
      
      if (!response.ok) {
        throw new Error('Failed to fetch tasks')
      }
      
      const data = await response.json()
      if (data.success && data.tasks) {
        setTasks(data.tasks)
      } else {
        throw new Error(data.error || 'Failed to fetch tasks')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred'
      setError(errorMessage)
      console.error('Error fetching tasks:', err)
    } finally {
      setLoading(false)
    }
  }

  // Manual refresh
  const handleRefresh = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/tasks/refresh', { method: 'POST' })
      const data = await response.json()
      
      if (data.success && data.tasks) {
        setTasks(data.tasks)
        setError(null)
      } else {
        throw new Error(data.error || 'Failed to refresh tasks')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to refresh'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  // Initial fetch
  useEffect(() => {
    fetchTasks()
  }, [])

  // Auto-refresh effect
  useEffect(() => {
    if (!autoRefresh) return

    const interval = setInterval(() => {
      fetchTasks()
    }, 15 * 60 * 1000) // 15 minutes

    return () => clearInterval(interval)
  }, [autoRefresh])

  // Apply filters, member selection, and sorting
  useEffect(() => {
    let result = [...tasks]
    
    // First filter by selected member (assigned and completed tasks)
    if (selectedMember) {
      result = filterTasksByMember(result, selectedMember)
    }
    
    // Then apply other filters
    result = filterTasks(result, filters)
    
    // Finally sort
    result = sortTasks(result, sortConfig)
    
    setFilteredTasks(result)
  }, [tasks, filters, sortConfig, selectedMember])

  // Sync sidebar selection with filter
  useEffect(() => {
    if (selectedMember) {
      setFilters(prev => ({ ...prev, teamMember: selectedMember }))
    } else {
      setFilters(prev => {
        const { teamMember, ...rest } = prev
        return rest
      })
    }
  }, [selectedMember])

  // Get unique values for filter options
  const teamMembers = getUniqueValues(tasks, 'assignedTo')
  const projects = getUniqueValues(tasks, 'project')
  const statuses: TaskStatus[] = ['Unassigned', 'Quote', 'Reference', 'Backlog', 'To Do', 'Doing', 'QA', 'Client Review', 'Done', 'Closed', 'HOLD', 'Awaiting Client Response', 'Change Order']
  const priorities: TaskPriority[] = ['Unassigned', 'Critical', 'Important', 'Normal', 'Minor', 'Pending Approval', 'MVP']

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 transition-colors duration-200 sticky top-0 z-30">
        <div className="px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Mobile sidebar toggle */}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-md text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label="Toggle sidebar"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Team Task Dashboard</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {selectedMember ? `Tasks for ${selectedMember}` : 'View all team task assignments'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <label className="hidden sm:flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 dark:bg-gray-700"
                />
                <span>Auto-refresh</span>
              </label>
              <button
                onClick={handleRefresh}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium transition-colors duration-200 shadow-sm hover:shadow-md"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span className="hidden sm:inline">Refreshing...</span>
                  </span>
                ) : (
                  'Refresh'
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <Sidebar
          tasks={tasks}
          selectedMember={selectedMember}
          onMemberSelect={setSelectedMember}
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Main Content */}
        <main className="flex-1 lg:ml-0 min-w-0">
          <div className="px-4 sm:px-6 lg:px-8 py-8">
            {loading && tasks.length === 0 ? (
              <LoadingSpinner />
            ) : error && tasks.length === 0 ? (
              <ErrorMessage message={error} onRetry={fetchTasks} />
            ) : (
              <>
                {/* Charts Section */}
                <div className="mb-6 animate-fade-in">
                  <TaskCharts tasks={filteredTasks} selectedMember={selectedMember} />
                </div>

                {/* Filters Section */}
                <div className="mb-6 space-y-4 animate-fade-in">
                  <Filters
                    projects={projects}
                    statuses={statuses}
                    priorities={priorities}
                    filters={filters}
                    onFiltersChange={setFilters}
                    sortConfig={sortConfig}
                    onSortChange={setSortConfig}
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                    taskCount={filteredTasks.length}
                    totalTaskCount={tasks.length}
                  />
                </div>

                {error && tasks.length > 0 && (
                  <div className="mb-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg animate-slide-up">
                    <p className="text-sm text-yellow-800 dark:text-yellow-200">
                      ⚠️ Showing cached data. {error}
                    </p>
                  </div>
                )}

                {/* Tasks View */}
                <div className="animate-fade-in">
                  {viewMode === 'table' ? (
                    <TaskTable tasks={filteredTasks} />
                  ) : (
                    <TaskGroupedView tasks={filteredTasks} />
                  )}
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

