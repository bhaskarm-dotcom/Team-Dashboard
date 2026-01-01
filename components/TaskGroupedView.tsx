'use client'

import { useState } from 'react'
import { Task } from '@/types/task'
import { groupTasksByMember } from '@/lib/utils'
import { formatDate, isOverdue } from '@/lib/utils'

interface TaskGroupedViewProps {
  tasks: Task[]
}

export default function TaskGroupedView({ tasks }: TaskGroupedViewProps) {
  const [expandedMembers, setExpandedMembers] = useState<Set<string>>(new Set())
  const grouped = groupTasksByMember(tasks)

  const toggleMember = (member: string) => {
    const newExpanded = new Set(expandedMembers)
    if (newExpanded.has(member)) {
      newExpanded.delete(member)
    } else {
      newExpanded.add(member)
    }
    setExpandedMembers(newExpanded)
  }

  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'Unassigned':
        return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
      case 'Quote':
        return 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300'
      case 'Reference':
        return 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300'
      case 'Backlog':
        return 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200'
      case 'To Do':
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
      case 'Doing':
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'
      case 'QA':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
      case 'Client Review':
        return 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-800 dark:text-cyan-300'
      case 'Done':
        return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
      case 'Closed':
        return 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
      case 'HOLD':
        return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
      case 'Awaiting Client Response':
        return 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300'
      case 'Change Order':
        return 'bg-pink-100 dark:bg-pink-900/30 text-pink-800 dark:text-pink-300'
      default:
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
    }
  }

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'Unassigned':
        return 'text-gray-500 dark:text-gray-400'
      case 'Minor':
        return 'text-gray-600 dark:text-gray-400'
      case 'Normal':
        return 'text-blue-600 dark:text-blue-400'
      case 'Important':
        return 'text-orange-600 dark:text-orange-400'
      case 'Critical':
        return 'text-red-600 dark:text-red-400 font-semibold'
      case 'Pending Approval':
        return 'text-purple-600 dark:text-purple-400'
      case 'MVP':
        return 'text-green-600 dark:text-green-400 font-semibold'
      default:
        return 'text-gray-600 dark:text-gray-400'
    }
  }

  if (tasks.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 text-center transition-colors duration-200">
        <p className="text-gray-500 dark:text-gray-400">No tasks found matching your filters.</p>
      </div>
    )
  }

  const sortedMembers = Object.keys(grouped).sort()

  return (
    <div className="space-y-4">
      {sortedMembers.map((member) => {
        const memberTasks = grouped[member]
        const isExpanded = expandedMembers.has(member)
        const taskCount = memberTasks.length
        const inProgressCount = memberTasks.filter(t => t.status === 'Doing').length
        const blockedCount = memberTasks.filter(t => t.status === 'HOLD').length
        const doneCount = memberTasks.filter(t => t.status === 'Done').length

        return (
          <div key={member} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors duration-200">
            <button
              onClick={() => toggleMember(member)}
              className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-150"
            >
              <div className="flex items-center gap-4">
                <div className="text-lg font-semibold text-gray-900 dark:text-white">{member}</div>
                <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                  <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full font-medium">
                    {taskCount} {taskCount === 1 ? 'task' : 'tasks'}
                  </span>
                  {inProgressCount > 0 && (
                    <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full font-medium">
                      {inProgressCount} in progress
                    </span>
                  )}
                  {blockedCount > 0 && (
                    <span className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 rounded-full font-medium">
                      {blockedCount} blocked
                    </span>
                  )}
                  {doneCount > 0 && (
                    <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded-full font-medium">
                      {doneCount} done
                    </span>
                  )}
                </div>
              </div>
              <svg
                className={`w-5 h-5 text-gray-400 dark:text-gray-500 transition-transform duration-200 ${isExpanded ? 'transform rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isExpanded && (
              <div className="border-t border-gray-200 dark:border-gray-700">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-900/50">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                          Task Name
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                          Priority
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                          Due Date
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                          Project
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                      {memberTasks.map((task) => (
                        <tr key={task.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-150">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{task.title}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(task.status)}`}>
                              {task.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`text-sm font-medium ${getPriorityColor(task.priority)}`}>
                              {task.priority}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className={`text-sm ${isOverdue(task.dueDate) ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-gray-900 dark:text-gray-200'}`}>
                              {formatDate(task.dueDate)}
                              {isOverdue(task.dueDate) && ' ⚠️'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900 dark:text-gray-200">{task.project}</div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

