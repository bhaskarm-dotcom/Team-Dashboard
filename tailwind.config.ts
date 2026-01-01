import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './contexts/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        status: {
          'unassigned': '#6b7280',
          'quote': '#a855f7',
          'reference': '#6366f1',
          'backlog': '#475569',
          'todo': '#94a3b8',
          'doing': '#3b82f6',
          'qa': '#eab308',
          'client-review': '#06b6d4',
          'done': '#10b981',
          'closed': '#6b7280',
          'hold': '#ef4444',
          'awaiting-client-response': '#f97316',
          'change-order': '#ec4899',
        },
        priority: {
          'unassigned': '#6b7280',
          'minor': '#6b7280',
          'normal': '#3b82f6',
          'important': '#f59e0b',
          'critical': '#dc2626',
          'pending-approval': '#a855f7',
          'mvp': '#10b981',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
export default config

