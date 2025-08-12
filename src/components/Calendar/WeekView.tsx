import React, { useState, useMemo } from 'react'
import { Calendar, ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import { generateCasesForDateRange } from '../../data/mockCalendarData'
import { ViewNavigation } from './ViewNavigation'

interface WeekViewProps {
  selectedDate: Date
  onDateSelect: (date: Date) => void
  onViewChange?: (view: 'daily' | 'week' | 'month' | 'year') => void
}

export const WeekView: React.FC<WeekViewProps> = ({ selectedDate, onDateSelect, onViewChange }) => {
  const [currentWeek, setCurrentWeek] = useState<Date>(() => {
    // Start from the beginning of the week containing the selected date
    const date = new Date(selectedDate)
    const day = date.getDay()
    const diff = date.getDate() - day
    return new Date(date.setDate(diff))
  })

  // Carousel state - show 3 days at a time, can scroll through all 7 days
  const [currentViewIndex, setCurrentViewIndex] = useState<number>(0)
  const columnsToShow = 3

  // Generate week dates
  const weekDates = useMemo(() => {
    const dates = []
    const startDate = new Date(currentWeek)

    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate)
      date.setDate(startDate.getDate() + i)
      dates.push(date)
    }
    return dates
  }, [currentWeek])

  // Calculate max view index after weekDates is available
  const maxViewIndex = Math.max(0, weekDates.length - columnsToShow)

  // Carousel navigation functions
  const navigateCarousel = (direction: 'prev' | 'next') => {
    setCurrentViewIndex((prev) => {
      if (direction === 'prev') {
        return Math.max(0, prev - 1)
      } else {
        return Math.min(maxViewIndex, prev + 1)
      }
    })
  }

  // Generate cases for the entire week
  const weekCases = useMemo(() => {
    const startDate = weekDates[0]
    const endDate = weekDates[6]
    return generateCasesForDateRange(startDate, endDate)
  }, [weekDates])

  const navigateWeek = (direction: 'prev' | 'next') => {
    setCurrentWeek((prev) => {
      const newDate = new Date(prev)
      const days = direction === 'prev' ? -7 : 7
      newDate.setDate(prev.getDate() + days)
      return newDate
    })
    // Reset carousel to first position when changing weeks
    setCurrentViewIndex(0)
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  const isSelectedDate = (date: Date) => {
    return date.toDateString() === selectedDate.toDateString()
  }

  const getCasesForDate = (date: Date) => {
    const dateString = date.toISOString().split('T')[0]
    return weekCases[dateString] || []
  }

  const formatWeekRange = () => {
    const firstDate = weekDates[0]
    const lastDate = weekDates[6]

    if (firstDate.getMonth() === lastDate.getMonth()) {
      // Same month: "Mar 1 - 7, 2024"
      return `${firstDate.toLocaleDateString('en-US', {
        month: 'short'
      })} ${firstDate.getDate()} - ${lastDate.getDate()}, ${firstDate.getFullYear()}`
    } else {
      // Different months: "Mar 30 - Apr 5, 2024"
      return `${firstDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      })} - ${lastDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })}`
    }
  }

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const totalCasesInWeek = Object.values(weekCases).reduce(
    (total, cases) => total + cases.length,
    0
  )

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              <h1 className="text-xl font-semibold text-gray-800">Week View</h1>
            </div>

            <div className="flex items-center space-x-4">
              {onViewChange && <ViewNavigation currentView="week" onViewChange={onViewChange} />}

              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Clock className="h-4 w-4" />
                <span>Total: {totalCasesInWeek} cases</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Week Navigation */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigateWeek('prev')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ChevronLeft className="h-5 w-5 text-gray-600" />
            </button>

            <h2 className="text-lg font-semibold text-gray-800">{formatWeekRange()}</h2>

            <button
              onClick={() => navigateWeek('next')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ChevronRight className="h-5 w-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Week Carousel */}
      <div className="flex-1 flex flex-col">
        {/* Day Navigation */}
        <div className="bg-white border-b px-6 py-3">
          <div className="flex items-center justify-center space-x-2">
            <button
              onClick={() => navigateCarousel('prev')}
              disabled={currentViewIndex === 0}
              className={`p-1 rounded transition-colors ${
                currentViewIndex === 0
                  ? 'text-gray-300 cursor-not-allowed'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <span className="text-sm text-gray-600 px-2">
              Days {currentViewIndex + 1}-
              {Math.min(currentViewIndex + columnsToShow, weekDates.length)} of {weekDates.length}
            </span>

            <button
              onClick={() => navigateCarousel('next')}
              disabled={currentViewIndex === maxViewIndex}
              className={`p-1 rounded transition-colors ${
                currentViewIndex === maxViewIndex
                  ? 'text-gray-300 cursor-not-allowed'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Carousel Container */}
        <div className="flex-1 overflow-hidden">
          <div className="h-full px-6 py-6">
            <div
              className="flex gap-6 h-full transition-transform duration-500 ease-in-out"
              style={{
                transform: `translateX(-${
                  currentViewIndex * (100 / weekDates.length) * columnsToShow
                }%)`,
                width: '100%'
              }}
            >
              {weekDates.map((date, index) => {
                const casesForDay = getCasesForDate(date)
                const dayName = dayNames[index]

                return (
                  <div
                    key={date.toISOString()}
                    className="bg-white rounded-lg border border-gray-200 overflow-hidden flex flex-col shadow-sm"
                    style={{
                      minWidth: `calc(${100 / columnsToShow}% - ${
                        (columnsToShow - 1) * 1.5
                      }rem / ${columnsToShow})`,
                      width: `calc(${100 / columnsToShow}% - ${
                        (columnsToShow - 1) * 1.5
                      }rem / ${columnsToShow})`
                    }}
                  >
                    {/* Day Header */}
                    <div
                      className={`p-4 border-b ${
                        isToday(date) ? 'bg-blue-50 border-blue-200' : 'bg-gray-50'
                      }`}
                    >
                      <div className="text-center">
                        <div className="text-sm font-medium text-gray-500 uppercase">{dayName}</div>
                        <div
                          className={`text-2xl font-bold ${
                            isToday(date) ? 'text-blue-600' : 'text-gray-900'
                          }`}
                        >
                          {date.getDate()}
                        </div>
                        {casesForDay.length > 0 && (
                          <div className="text-sm text-gray-500 mt-1">
                            {casesForDay.length} case{casesForDay.length !== 1 ? 's' : ''}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Cases List - Full Height */}
                    <div className="flex-1 p-4 overflow-y-auto">
                      {casesForDay.length === 0 ? (
                        <div className="flex items-center justify-center h-full">
                          <div className="text-center text-gray-400">
                            <Calendar className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                            <div>No cases scheduled</div>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {casesForDay.map((caseItem) => (
                            <div
                              key={caseItem.id}
                              onClick={() => onDateSelect(date)}
                              className={`
                                p-3 rounded-lg border cursor-pointer transition-all hover:shadow-md
                                ${
                                  isSelectedDate(date)
                                    ? 'border-blue-200 bg-blue-50 shadow-sm'
                                    : 'border-gray-200 bg-white hover:bg-gray-50'
                                }
                              `}
                            >
                              <div className="text-sm font-medium text-gray-800 mb-2 truncate">
                                {caseItem.cnr_number}
                              </div>
                              <div className="text-sm text-gray-600 truncate mb-1">
                                {caseItem.petitioners[0]?.party_name}
                              </div>
                              <div className="text-sm text-gray-500 truncate mb-2">
                                vs {caseItem.respondents[0]?.party_name}
                              </div>
                              <div
                                className={`inline-block text-xs px-2 py-1 rounded-full ${
                                  caseItem.case_stage === 'Under Trial'
                                    ? 'bg-yellow-100 text-yellow-700'
                                    : 'bg-green-100 text-green-700'
                                }`}
                              >
                                {caseItem.case_stage}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
