import React, { useState, useMemo } from 'react'
import { Calendar, ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import { CalendarCase, generateCasesForDateRange } from '../../data/mockCalendarData'
import { ViewNavigation } from './ViewNavigation'

interface MonthViewProps {
  selectedDate: Date
  onDateSelect: (date: Date) => void
  onViewChange?: (view: 'daily' | 'week' | 'month' | 'year') => void
}

export const MonthView: React.FC<MonthViewProps> = ({
  selectedDate,
  onDateSelect,
  onViewChange
}) => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date(selectedDate))

  const currentMonth = currentDate.getMonth()
  const currentYear = currentDate.getFullYear()

  // Generate calendar grid
  const calendarDates = useMemo(() => {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1)
    const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0)
    const firstDayWeekday = firstDayOfMonth.getDay()
    const daysInMonth = lastDayOfMonth.getDate()

    const dates: Date[] = []

    // Add previous month's trailing days
    const prevMonth = new Date(currentYear, currentMonth - 1, 0)
    for (let i = firstDayWeekday - 1; i >= 0; i--) {
      dates.push(new Date(currentYear, currentMonth - 1, prevMonth.getDate() - i))
    }

    // Add current month's days
    for (let day = 1; day <= daysInMonth; day++) {
      dates.push(new Date(currentYear, currentMonth, day))
    }

    // Add next month's leading days to complete the grid (42 days total)
    const remainingDays = 42 - dates.length
    for (let day = 1; day <= remainingDays; day++) {
      dates.push(new Date(currentYear, currentMonth + 1, day))
    }

    return dates
  }, [currentMonth, currentYear])

  // Generate cases for the entire month view
  const monthCases = useMemo(() => {
    const startDate = calendarDates[0]
    const endDate = calendarDates[calendarDates.length - 1]
    return generateCasesForDateRange(startDate, endDate)
  }, [calendarDates])

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1)
      } else {
        newDate.setMonth(prev.getMonth() + 1)
      }
      return newDate
    })
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  const isSelectedDate = (date: Date) => {
    return date.toDateString() === selectedDate.toDateString()
  }

  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === currentMonth
  }

  const getCasesForDate = (date: Date) => {
    const dateString = date.toISOString().split('T')[0]
    return monthCases[dateString] || []
  }

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
  ]

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const totalCasesInMonth = Object.entries(monthCases)
    .filter(([dateString]) => {
      const date = new Date(dateString)
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear
    })
    .reduce((total, [, cases]) => total + cases.length, 0)

  const getCaseStatusCounts = (cases: CalendarCase[]) => {
    const underTrial = cases.filter((c) => c.case_stage === 'Under Trial').length
    const disposed = cases.filter((c) => c.case_stage === 'Disposed').length
    return { underTrial, disposed }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              <h1 className="text-xl font-semibold text-gray-800">Month View</h1>
            </div>

            <div className="flex items-center space-x-4">
              {onViewChange && <ViewNavigation currentView="month" onViewChange={onViewChange} />}

              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Clock className="h-4 w-4" />
                <span>Total: {totalCasesInMonth} cases</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Month Navigation */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ChevronLeft className="h-5 w-5 text-gray-600" />
            </button>

            <h2 className="text-lg font-semibold text-gray-800">
              {monthNames[currentMonth]} {currentYear}
            </h2>

            <button
              onClick={() => navigateMonth('next')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ChevronRight className="h-5 w-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="container mx-auto px-6 py-8">
        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-2 mb-4">
          {dayNames.map((day) => (
            <div key={day} className="p-3 text-center">
              <span className="text-sm font-medium text-gray-600">{day}</span>
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-2">
          {calendarDates.map((date) => {
            const casesForDay = getCasesForDate(date)
            const { underTrial, disposed } = getCaseStatusCounts(casesForDay)
            const isCurrentMonthDate = isCurrentMonth(date)

            return (
              <div
                key={date.toISOString()}
                className={`
                  bg-white rounded-lg border border-gray-200 min-h-[120px] p-2 cursor-pointer
                  hover:shadow-md transition-all duration-200
                  ${isSelectedDate(date) ? 'ring-2 ring-blue-500 border-blue-300' : ''}
                  ${!isCurrentMonthDate ? 'bg-gray-50 opacity-60' : ''}
                `}
                onClick={() => onDateSelect(date)}
              >
                {/* Date Header */}
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`
                    text-sm font-medium
                    ${
                      isToday(date)
                        ? 'bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center'
                        : isCurrentMonthDate
                        ? 'text-gray-900'
                        : 'text-gray-400'
                    }
                  `}
                  >
                    {date.getDate()}
                  </span>

                  {casesForDay.length > 0 && (
                    <span className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full">
                      {casesForDay.length}
                    </span>
                  )}
                </div>

                {/* Case Indicators */}
                <div className="space-y-1">
                  {casesForDay.length === 0 ? (
                    <div className="text-center text-gray-300 text-xs mt-4">No cases</div>
                  ) : (
                    <>
                      {/* Show first 3 cases as mini bars */}
                      {casesForDay.slice(0, 3).map((caseItem) => (
                        <div
                          key={caseItem.id}
                          className={`
                            text-xs p-1 rounded truncate
                            ${
                              caseItem.case_stage === 'Under Trial'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-green-100 text-green-800'
                            }
                          `}
                        >
                          {caseItem.cnr_number.slice(-8)}
                        </div>
                      ))}

                      {/* Show more indicator */}
                      {casesForDay.length > 3 && (
                        <div className="text-xs text-blue-600 font-medium text-center">
                          +{casesForDay.length - 3} more
                        </div>
                      )}

                      {/* Status Summary */}
                      {(underTrial > 0 || disposed > 0) && (
                        <div className="flex justify-center space-x-1 mt-1">
                          {underTrial > 0 && (
                            <div className="text-xs bg-yellow-200 text-yellow-700 px-1 py-0.5 rounded">
                              {underTrial}U
                            </div>
                          )}
                          {disposed > 0 && (
                            <div className="text-xs bg-green-200 text-green-700 px-1 py-0.5 rounded">
                              {disposed}D
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
