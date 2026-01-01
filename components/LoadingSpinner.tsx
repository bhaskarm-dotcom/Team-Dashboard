export default function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-200 dark:border-blue-900 border-t-blue-600 dark:border-t-blue-400"></div>
        <p className="mt-4 text-gray-600 dark:text-gray-400 font-medium">Loading tasks...</p>
      </div>
    </div>
  )
}

