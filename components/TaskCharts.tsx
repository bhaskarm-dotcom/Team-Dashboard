'use client'

import { Task } from '@/types/task'
import { useTheme } from '@/contexts/ThemeContext'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts'

interface TaskChartsProps {
  tasks: Task[]
  selectedMember: string | null
}

export default function TaskCharts({ tasks, selectedMember }: TaskChartsProps) {
  const { isDark } = useTheme()

  // Calculate statistics
  const statusCounts = {
    'Unassigned': tasks.filter(t => t.status === 'Unassigned').length,
    'Quote': tasks.filter(t => t.status === 'Quote').length,
    'Reference': tasks.filter(t => t.status === 'Reference').length,
    'Backlog': tasks.filter(t => t.status === 'Backlog').length,
    'To Do': tasks.filter(t => t.status === 'To Do').length,
    'Doing': tasks.filter(t => t.status === 'Doing').length,
    'QA': tasks.filter(t => t.status === 'QA').length,
    'Client Review': tasks.filter(t => t.status === 'Client Review').length,
    'Done': tasks.filter(t => t.status === 'Done').length,
    'Closed': tasks.filter(t => t.status === 'Closed').length,
    'HOLD': tasks.filter(t => t.status === 'HOLD').length,
    'Awaiting Client Response': tasks.filter(t => t.status === 'Awaiting Client Response').length,
    'Change Order': tasks.filter(t => t.status === 'Change Order').length,
  }

  const priorityCounts = {
    'Unassigned': tasks.filter(t => t.priority === 'Unassigned').length,
    'Minor': tasks.filter(t => t.priority === 'Minor').length,
    'Normal': tasks.filter(t => t.priority === 'Normal').length,
    'Important': tasks.filter(t => t.priority === 'Important').length,
    'Critical': tasks.filter(t => t.priority === 'Critical').length,
    'Pending Approval': tasks.filter(t => t.priority === 'Pending Approval').length,
    'MVP': tasks.filter(t => t.priority === 'MVP').length,
  }

  // Prepare data for charts (only include statuses/priorities with count > 0)
  const statusData = Object.entries(statusCounts)
    .filter(([_, count]) => count > 0)
    .map(([status, count], index) => ({
      name: status,
      value: count,
      index: index + 1,
    }))

  const priorityData = Object.entries(priorityCounts)
    .filter(([_, count]) => count > 0)
    .map(([priority, count], index) => ({
      name: priority,
      value: count,
      index: index + 1,
    }))

  // Color palettes for charts - using vibrant colors for 3D effect
  const statusColors = [
    '#FF6B35', // Reddish-orange
    '#F7931E', // Orange
    '#4A90E2', // Blue
    '#9013FE', // Purple
    '#50C878', // Green
    '#FFD700', // Gold
    '#FF1493', // Pink
    '#00CED1', // Cyan
    '#FF6347', // Tomato
    '#9370DB', // Medium purple
    '#32CD32', // Lime green
    '#FF4500', // Orange red
    '#1E90FF', // Dodger blue
  ]

  const priorityColors = [
    '#FF6B35', // Reddish-orange
    '#F7931E', // Orange
    '#4A90E2', // Blue
    '#9013FE', // Purple
    '#50C878', // Green
    '#FFD700', // Gold
    '#FF1493', // Pink
  ]

  // Calculate totals for percentage calculations
  const statusTotal = statusData.reduce((sum, item) => sum + item.value, 0)
  const priorityTotal = priorityData.reduce((sum, item) => sum + item.value, 0)

  // Custom 3D Bar Shape Component with enhanced 3D effect
  const createCustom3DBar = (isStatusChart: boolean) => {
    const Custom3DBarComponent = (props: any) => {
    const { x, y, width, height, payload } = props
    const colors = isStatusChart ? statusColors : priorityColors
    const dataIndex = payload.index - 1
    const baseColor = colors[dataIndex % colors.length]
    
    // Enhanced 3D effect dimensions - more pronounced
    const depth = 12
    const topOffset = 6
    const shadowOffset = 2
    
    // Create unique IDs for gradients and filters
    const gradientId = `gradient-${isStatusChart ? 'status' : 'priority'}-${payload.name}-${dataIndex}`
    const topGradientId = `topGradient-${isStatusChart ? 'status' : 'priority'}-${payload.name}-${dataIndex}`
    const rightGradientId = `rightGradient-${isStatusChart ? 'status' : 'priority'}-${payload.name}-${dataIndex}`
    const shadowId = `shadow-${isStatusChart ? 'status' : 'priority'}-${payload.name}-${dataIndex}`
    
    // Calculate lighter and darker shades for 3D effect
    const hexToRgb = (hex: string) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
      return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      } : null
    }
    
    const rgb = hexToRgb(baseColor)
    const lightColor = rgb ? `rgb(${Math.min(255, rgb.r + 40)}, ${Math.min(255, rgb.g + 40)}, ${Math.min(255, rgb.b + 40)})` : baseColor
    const darkColor = rgb ? `rgb(${Math.max(0, rgb.r - 40)}, ${Math.max(0, rgb.g - 40)}, ${Math.max(0, rgb.b - 40)})` : baseColor
    
    return (
      <g>
        {/* Define gradients and filters */}
        <defs>
          {/* Main face gradient - vertical gradient for depth */}
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={lightColor} stopOpacity={1} />
            <stop offset="50%" stopColor={baseColor} stopOpacity={1} />
            <stop offset="100%" stopColor={darkColor} stopOpacity={1} />
          </linearGradient>
          
          {/* Top face gradient - lighter for lighting effect */}
          <linearGradient id={topGradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={lightColor} stopOpacity={0.9} />
            <stop offset="100%" stopColor={baseColor} stopOpacity={0.7} />
          </linearGradient>
          
          {/* Right face gradient - darker for shadow effect */}
          <linearGradient id={rightGradientId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={darkColor} stopOpacity={0.8} />
            <stop offset="100%" stopColor={darkColor} stopOpacity={0.6} />
          </linearGradient>
          
          {/* Drop shadow filter */}
          <filter id={shadowId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2"/>
            <feOffset dx="2" dy="2" result="offsetblur"/>
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.3"/>
            </feComponentTransfer>
            <feMerge>
              <feMergeNode/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {/* Drop shadow */}
        <rect
          x={x + shadowOffset}
          y={y + shadowOffset}
          width={width}
          height={height}
          fill="rgba(0,0,0,0.2)"
          rx={4}
        />
        
        {/* 3D Bar - Main face (front) */}
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          fill={`url(#${gradientId})`}
          rx={4}
          style={{ filter: `url(#${shadowId})` }}
        />
        
        {/* 3D Bar - Top face (angled top) */}
        <polygon
          points={`${x},${y} ${x + depth},${y - topOffset} ${x + width + depth},${y - topOffset} ${x + width},${y}`}
          fill={`url(#${topGradientId})`}
          opacity={0.95}
        />
        
        {/* 3D Bar - Right face (side) */}
        <polygon
          points={`${x + width},${y} ${x + width + depth},${y - topOffset} ${x + width + depth},${y - topOffset + height} ${x + width},${y + height}`}
          fill={`url(#${rightGradientId})`}
          opacity={0.85}
        />
        
        {/* Highlight on top edge for more 3D effect */}
        <line
          x1={x}
          y1={y}
          x2={x + width}
          y2={y}
          stroke={lightColor}
          strokeWidth="2"
          opacity={0.6}
        />
        
        {/* Highlight on left edge */}
        <line
          x1={x}
          y1={y}
          x2={x}
          y2={y + height}
          stroke={lightColor}
          strokeWidth="2"
          opacity={0.4}
        />
        
        {/* Number on front face with better styling */}
        {height > 25 && (
          <text
            x={x + width / 2}
            y={y + height / 2}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="white"
            fontSize="16"
            fontWeight="bold"
            style={{ 
              textShadow: '2px 2px 4px rgba(0,0,0,0.7), 0 0 8px rgba(0,0,0,0.5)',
              filter: 'drop-shadow(1px 1px 2px rgba(0,0,0,0.8))'
            }}
          >
            {String(payload.index || dataIndex + 1).padStart(2, '0')}
          </text>
        )}
      </g>
    )
    }
    Custom3DBarComponent.displayName = `Custom3DBar-${isStatusChart ? 'status' : 'priority'}`
    return Custom3DBarComponent
  }

  // Custom Label Component for percentage above bars
  const createCustomLabel = (isStatusChart: boolean) => {
    const CustomLabelComponent = (props: any) => {
    const { x, y, width, value, payload } = props
    const total = isStatusChart ? statusTotal : priorityTotal
    const percentage = total > 0 ? Math.round((value / total) * 100) : 0
    
    return (
      <g>
        {/* Percentage text above bar */}
        <text
          x={x + width / 2}
          y={y - 10}
          textAnchor="middle"
          fill={isDark ? '#1f2937' : '#111827'}
          fontSize="16"
          fontWeight="bold"
        >
          {percentage}%
        </text>
        
        {/* Connecting line from bar to text */}
        <line
          x1={x + width / 2}
          y1={y - 5}
          x2={x + width / 2}
          y2={y - 30}
          stroke={isDark ? '#6b7280' : '#9ca3af'}
          strokeWidth="1"
          strokeDasharray="2,2"
          opacity={0.5}
        />
      </g>
    )
    }
    CustomLabelComponent.displayName = `CustomLabel-${isStatusChart ? 'status' : 'priority'}`
    return CustomLabelComponent
  }

  const totalTasks = tasks.length
  const completedTasks = statusCounts.Done + statusCounts.Closed // Both Done and Closed are considered completed
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
      {/* Status Distribution Chart */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-200" style={{
        boxShadow: isDark 
          ? '0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)' 
          : '0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
        transform: 'perspective(1000px) rotateX(2deg)',
        transformStyle: 'preserve-3d'
      }}>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Task Status Distribution
        </h3>
        {statusData.length > 0 ? (
          <div className="w-full">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart
                data={statusData}
                margin={{ top: 50, right: 30, left: 20, bottom: 80 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} opacity={0.3} />
                <XAxis
                  dataKey="name"
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  tick={{ fill: isDark ? '#d1d5db' : '#6b7280', fontSize: 11 }}
                />
                <YAxis
                  tick={{ fill: isDark ? '#d1d5db' : '#6b7280', fontSize: 12 }}
                  hide
                />
                <Tooltip 
                  contentStyle={{ display: 'none' }}
                  cursor={false}
                />
                <Bar
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={1000}
                  shape={createCustom3DBar(true)}
                  label={createCustomLabel(true)}
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            {/* Additional info text blocks below chart */}
            <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-3">
              {statusData.slice(0, 6).map((item, index) => {
                const percentage = statusTotal > 0 ? Math.round((item.value / statusTotal) * 100) : 0
                return (
                  <div
                    key={item.name}
                    className="text-xs text-gray-600 dark:text-gray-400 p-2 bg-gray-50 dark:bg-gray-700/50 rounded"
                  >
                    <span className="font-semibold">{String(index + 1).padStart(2, '0')}.</span> {item.name} ({percentage}%)
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-[300px] text-gray-500 dark:text-gray-400">
            No status data available
          </div>
        )}
      </div>

      {/* Priority Distribution Chart */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-200" style={{
        boxShadow: isDark 
          ? '0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)' 
          : '0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
        transform: 'perspective(1000px) rotateX(2deg)',
        transformStyle: 'preserve-3d'
      }}>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Priority Distribution
        </h3>
        {priorityData.length > 0 ? (
          <div className="w-full">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart
                data={priorityData}
                margin={{ top: 50, right: 30, left: 20, bottom: 80 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} opacity={0.3} />
                <XAxis
                  dataKey="name"
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  tick={{ fill: isDark ? '#d1d5db' : '#6b7280', fontSize: 11 }}
                />
                <YAxis
                  tick={{ fill: isDark ? '#d1d5db' : '#6b7280', fontSize: 12 }}
                  hide
                />
                <Tooltip 
                  contentStyle={{ display: 'none' }}
                  cursor={false}
                />
                <Bar
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={1000}
                  shape={createCustom3DBar(false)}
                  label={createCustomLabel(false)}
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            {/* Additional info text blocks below chart */}
            <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-3">
              {priorityData.slice(0, 6).map((item, index) => {
                const percentage = priorityTotal > 0 ? Math.round((item.value / priorityTotal) * 100) : 0
                return (
                  <div
                    key={item.name}
                    className="text-xs text-gray-600 dark:text-gray-400 p-2 bg-gray-50 dark:bg-gray-700/50 rounded"
                  >
                    <span className="font-semibold">{String(index + 1).padStart(2, '0')}.</span> {item.name} ({percentage}%)
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-[300px] text-gray-500 dark:text-gray-400">
            No priority data available
          </div>
        )}
      </div>

      {/* Completion Rate Card */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-200" style={{
        boxShadow: isDark 
          ? '0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)' 
          : '0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
        transform: 'perspective(1000px) rotateX(2deg)',
        transformStyle: 'preserve-3d'
      }}>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Completion Rate
        </h3>
        <div className="flex items-center justify-center">
          <div className="relative w-32 h-32">
            <svg className="transform -rotate-90 w-32 h-32">
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke={isDark ? '#374151' : '#e5e7eb'}
                strokeWidth="12"
                fill="none"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="#10b981"
                strokeWidth="12"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 56}`}
                strokeDashoffset={`${2 * Math.PI * 56 * (1 - completionRate / 100)}`}
                strokeLinecap="round"
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{completionRate}%</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {completedTasks}/{totalTasks}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

