import React from 'react'
import { Calendar, Grid, BarChart3, TrendingUp } from 'lucide-react'

type ViewMode = 'daily' | 'week' | 'month' | 'year'

interface ViewNavigationProps {
  currentView: ViewMode
  onViewChange: (view: ViewMode) => void
}

export const ViewNavigation: React.FC<ViewNavigationProps> = ({ currentView, onViewChange }) => {
  const views = [
    { mode: 'daily' as ViewMode, label: 'Day', icon: Calendar },
    { mode: 'week' as ViewMode, label: 'Week', icon: Grid },
    { mode: 'month' as ViewMode, label: 'Month', icon: BarChart3 },
    { mode: 'year' as ViewMode, label: 'Year', icon: TrendingUp }
  ]

  return (
    <div className="flex items-center bg-gray-100 rounded-lg p-1">
      {views.map(({ mode, label, icon: Icon }) => (
        <button
          key={mode}
          onClick={() => onViewChange(mode)}
          className={`
            flex items-center space-x-1 px-3 py-1.5 rounded-md text-sm font-medium transition-all
            ${
              currentView === mode
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
            }
          `}
        >
          <Icon className="h-4 w-4" />
          <span>{label}</span>
        </button>
      ))}
    </div>
  )
}
