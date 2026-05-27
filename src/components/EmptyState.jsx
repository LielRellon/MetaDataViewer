export default function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 text-center p-8">
      <svg
        width="48"
        height="48"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="text-gray-300 dark:text-gray-600"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
      <p className="text-gray-400 dark:text-gray-500 text-sm">
        Select a conversation to view messages
      </p>
    </div>
  )
}
