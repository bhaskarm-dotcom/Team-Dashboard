'use client'

import { useState, useEffect } from 'react'
import { Task } from '@/types/task'
import { getUniqueValues } from '@/lib/utils'
import { useTheme } from '@/contexts/ThemeContext'

interface SidebarProps {
  tasks: Task[]
  selectedMember: string | null
  onMemberSelect: (member: string | null) => void
  isOpen: boolean
  onToggle: () => void
}

export default function Sidebar({ tasks, selectedMember, onMemberSelect, isOpen, onToggle }: SidebarProps) {
  const { theme, isDark } = useTheme()
  const teamMembers = getUniqueValues(tasks, 'assignedTo').sort()
  
  // Get task counts for each member
  const getMemberStats = (member: string) => {
    const memberTasks = tasks.filter(t => t.assignedTo === member)
    const assigned = memberTasks.filter(t => t.status !== 'Done').length
    const completed = memberTasks.filter(t => t.status === 'Done').length
    return { assigned, completed, total: memberTasks.length }
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity duration-200"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:sticky top-0 left-0 z-50
          h-screen lg:h-[calc(100vh-4rem)]
          w-64 lg:w-72
          bg-white dark:bg-gray-800
          border-r border-gray-200 dark:border-gray-700
          shadow-lg lg:shadow-none
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          flex flex-col
        `}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Team Members</h2>
          <button
            onClick={onToggle}
            className="lg:hidden p-1 rounded-md text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Close sidebar"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* All Members Option */}
        <button
          onClick={() => onMemberSelect(null)}
          className={`
            w-full px-4 py-3 text-left
            border-b border-gray-200 dark:border-gray-700
            transition-colors duration-150
            ${selectedMember === null
              ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-l-4 border-l-blue-600 dark:border-l-blue-400'
              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
            }
          `}
        >
          <div className="flex items-center justify-between">
            <span className="font-medium">All Members</span>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {tasks.length}
            </span>
          </div>
        </button>

        {/* Team Members List */}
        <div className="flex-1 overflow-y-auto">
          {teamMembers.length === 0 ? (
            <div className="p-4 text-center text-gray-500 dark:text-gray-400 text-sm">
              No team members found
            </div>
          ) : (
            <div className="py-2">
              {teamMembers.map((member) => {
                const stats = getMemberStats(member)
                const isSelected = selectedMember === member

                return (
                  <button
                    key={member}
                    onClick={() => onMemberSelect(member)}
                    className={`
                      w-full px-4 py-3 text-left
                      border-b border-gray-100 dark:border-gray-700/50
                      transition-colors duration-150
                      ${isSelected
                        ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-l-4 border-l-blue-600 dark:border-l-blue-400'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                      }
                    `}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium truncate">{member}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                        {stats.total}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
                        {stats.assigned} assigned
                      </span>
                      <span className="px-2 py-0.5 rounded bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300">
                        {stats.completed} done
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center justify-between">
            <span>Total Tasks</span>
            <span className="font-semibold text-gray-700 dark:text-gray-300">{tasks.length}</span>
          </div>
        </div>
      </aside>
    </>
  )
}

