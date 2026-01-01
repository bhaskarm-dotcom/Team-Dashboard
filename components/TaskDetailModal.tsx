'use client'

import { Task } from '@/types/task'
import { formatDate } from '@/lib/utils'
import { useEffect, useState } from 'react'

interface TaskDetailModalProps {
  task: Task
  isOpen: boolean
  onClose: () => void
}

interface TaskDetails {
  startDate: string | null
  dueDate: string | null
  quotedHours: number | null
  usedHours: number | null
}

export default function TaskDetailModal({ task, isOpen, onClose }: TaskDetailModalProps) {
  const [details, setDetails] = useState<TaskDetails | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Fetch task details when modal opens
  useEffect(() => {
    if (!isOpen) {
      // Reset state when modal closes
      setDetails(null)
      setError(null)
      setLoading(false)
      return
    }

    // Always fetch fresh data when modal opens (on-demand)
    setLoading(true)
    setError(null)

    const fetchDetails = async () => {
      try {
        if (!task.taskId || !task.projectId) {
          throw new Error('Task ID or Project ID is missing')
        }

        const response = await fetch(
          `/api/tasks/${task.taskId}?projectId=${task.projectId}`
        )
        
        if (!response.ok) {
          const data = await response.json()
          console.error('Error fetching task details:', data)
          throw new Error(data.error || 'Failed to fetch task details')
        }

        const data = await response.json()
        if (data.success && data.details) {
          setDetails(data.details)
        } else {
          throw new Error('Invalid response format')
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred'
        setError(errorMessage)
        console.error('Error fetching task details:', err)
        // Fallback to existing task data if available
        if (task.startDate || task.dueDate || task.quotedHours !== null || task.usedHours !== null) {
          setDetails({
            startDate: task.startDate,
            dueDate: task.dueDate,
            quotedHours: task.quotedHours,
            usedHours: task.usedHours,
          })
        }
      } finally {
        setLoading(false)
      }
    }

    fetchDetails()
  }, [isOpen, task])

  // Handle ESC key to close
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  // Use fetched details or fallback to task data
  const displayDetails = details || {
    startDate: task.startDate,
    dueDate: task.dueDate,
    quotedHours: task.quotedHours,
    usedHours: task.usedHours,
  }
  
  // Use fetched dueDate if available, otherwise fallback to task dueDate
  const displayDueDate = displayDetails.dueDate || task.dueDate

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        // Close on backdrop click
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 dark:bg-black/70 transition-opacity duration-200" />

      {/* Modal */}
      <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 w-full max-w-2xl max-h-[90vh] overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Task Details</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{task.project}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Close"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-4 overflow-y-auto max-h-[calc(90vh-120px)]">
          {/* Task Title */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{task.title}</h3>
            <div className="mt-2 flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
              <span>Assigned to: <span className="font-medium text-gray-900 dark:text-gray-200">{task.assignedTo}</span></span>
              <span className="px-2 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-xs font-medium">
                {task.status}
              </span>
              <span className="px-2 py-1 rounded-full text-xs font-medium text-gray-700 dark:text-gray-300">
                {task.priority}
              </span>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-200 dark:border-blue-900 border-t-blue-600 dark:border-t-blue-400"></div>
              <span className="ml-3 text-gray-600 dark:text-gray-400">Loading task details...</span>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm text-red-800 dark:text-red-300">
                <span className="font-semibold">Error:</span> {error}
              </p>
            </div>
          )}

          {/* Details */}
          {!loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Start Date */}
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Start Date</div>
                <div className="text-base font-semibold text-gray-900 dark:text-white">
                  {displayDetails.startDate ? formatDate(displayDetails.startDate) : 'Not set'}
                </div>
              </div>

              {/* Due Date */}
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Due Date</div>
                <div className="text-base font-semibold text-gray-900 dark:text-white">
                  {displayDueDate ? formatDate(displayDueDate) : 'Not set'}
                </div>
              </div>

              {/* Quoted Hours */}
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Quoted Hours</div>
                <div className="text-base font-semibold text-gray-900 dark:text-white">
                  {displayDetails.quotedHours !== null && displayDetails.quotedHours !== undefined
                    ? `${displayDetails.quotedHours}h`
                    : 'N/A'}
                </div>
              </div>

              {/* Used Hours */}
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Used Hours</div>
                <div className="text-base font-semibold text-gray-900 dark:text-white">
                  {displayDetails.usedHours !== null && displayDetails.usedHours !== undefined
                    ? `${displayDetails.usedHours}h`
                    : 'N/A'}
                </div>
              </div>
            </div>
          )}

          {/* Additional Info */}
          {!loading && (
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Last updated: {formatDate(task.lastUpdated)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

