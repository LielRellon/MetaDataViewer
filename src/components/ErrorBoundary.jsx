import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info)
  }

  reset = () => this.setState({ error: null })

  render() {
    if (!this.state.error) return this.props.children

    return (
      <div className="flex flex-col items-center justify-center h-full p-8 gap-4 text-center bg-white dark:bg-gray-950">
        <svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-red-400"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>

        <div>
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Something went wrong
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-md">
            {this.state.error?.message || 'An unexpected error occurred.'}
          </p>
        </div>

        <details className="text-[10px] text-gray-400 dark:text-gray-500 max-w-md">
          <summary className="cursor-pointer">Show details</summary>
          <pre className="mt-2 text-left whitespace-pre-wrap bg-gray-50 dark:bg-gray-900 p-2 rounded overflow-auto max-h-40">
            {this.state.error?.stack || String(this.state.error)}
          </pre>
        </details>

        <div className="flex gap-2">
          <button
            onClick={this.reset}
            className="px-3 py-1.5 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Try again
          </button>
          <button
            onClick={() => window.location.reload()}
            className="px-3 py-1.5 text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            Reload page
          </button>
        </div>
      </div>
    )
  }
}
