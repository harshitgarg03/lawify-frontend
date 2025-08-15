import React, { useState, useMemo, useEffect } from 'react'
import { Calendar, ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import { getCasesByDateRange, formatDateForAPI, type CalendarApiResponse } from '../../api/calendar'
import { ViewNavigation } from './ViewNavigation'

interface MonthViewProps {
  selectedDate: Date
  onDateSelect: (date: Date) => void
  onViewChange?: (view: 'daily' | 'week' | 'month' | 'year') => void
}

interface SimplifiedMonthCase {
  id: number
  cnr_number: string
  case_stage: string
}

export const MonthView: React.FC<MonthViewProps> = ({
  selectedDate,
  onDateSelect,
  onViewChange
}) => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date(selectedDate))
  const [isLoading, setIsLoading] = useState(false)
  const [apiResponse, setApiResponse] = useState<CalendarApiResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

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

  // Fetch cases for the entire month using real API
  useEffect(() => {
    const fetchMonthCases = async () => {
      if (calendarDates.length === 0) return

      setIsLoading(true)
      setApiResponse(null)
      setError(null)

      try {
        const startDateString = formatDateForAPI(calendarDates[0])
        const endDateString = formatDateForAPI(calendarDates[calendarDates.length - 1])
        console.log('📅 MonthView: Fetching cases for range:', { startDateString, endDateString })

        const response = await getCasesByDateRange(startDateString, endDateString)
        console.log('📥 MonthView: API Response:', response)

        if (response && response.success !== undefined) {
          setApiResponse(response)
        } else {
          console.error('⚠️ Invalid API response structure')
          setApiResponse({ success: false, message: 'Invalid response', total_cases: 0, cases: [] })
        }
      } catch (err) {
        console.error('❌ MonthView: Error fetching cases:', err)
        setError('Something went wrong while fetching cases')
      } finally {
        setIsLoading(false)
      }
    }

    fetchMonthCases()
  }, [calendarDates])

  // Convert API response to grouped cases by date
  const monthCases = useMemo(() => {
    if (!apiResponse || !apiResponse.success || !apiResponse.cases) {
      console.log('📊 MonthView: No valid API response to process')
      return {}
    }

    console.log('📊 MonthView: Processing API response with', apiResponse.cases.length, 'cases')

    // Group cases by hearing_date
    const grouped: Record<string, SimplifiedMonthCase[]> = {}

    apiResponse.cases.forEach((caseData) => {
      const hearingDate = caseData.hearing_date
      console.log(
        '📅 Processing case with hearing_date:',
        hearingDate,
        'for CNR:',
        caseData.cnr_number
      )

      // Normalize the hearing date to YYYY-MM-DD format
      let normalizedDate = hearingDate

      // Handle different date formats the API might return
      if (hearingDate.includes('-')) {
        const parts = hearingDate.split('-')
        if (parts.length === 3) {
          // Check if it's DD-MM-YYYY format (from API)
          if (parts[0].length <= 2 && parts[1].length <= 2 && parts[2].length === 4) {
            // Convert DD-MM-YYYY to YYYY-MM-DD
            normalizedDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`
          } else {
            // Already in YYYY-MM-DD format
            normalizedDate = hearingDate
          }
        }
      } else if (hearingDate.includes('/')) {
        // Convert DD/MM/YYYY to YYYY-MM-DD
        const parts = hearingDate.split('/')
        if (parts.length === 3) {
          normalizedDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`
        }
      }

      console.log('📅 Normalized hearing date:', normalizedDate)

      if (!grouped[normalizedDate]) {
        grouped[normalizedDate] = []
      }

      // Create simplified case object for month view - only CNR and case stage
      const simplifiedCase: SimplifiedMonthCase = {
        id: caseData.id,
        cnr_number: caseData.cnr_number,
        case_stage: caseData.case_stage
      }

      grouped[normalizedDate].push(simplifiedCase)
    })

    console.log('📊 MonthView: Grouped cases by date:', grouped)
    console.log('📊 MonthView: Available dates with cases:', Object.keys(grouped))

    return grouped
  }, [apiResponse])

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
    // Format date to match API response format (YYYY-MM-DD)
    const year = date.getFullYear()
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    const dateString = `${year}-${month}-${day}`

    const cases = monthCases[dateString] || []
    console.log('🔍 getCasesForDate: Looking for date', dateString, 'found', cases.length, 'cases')

    return cases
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

  const totalCasesInMonth = isLoading
    ? 0
    : Object.entries(monthCases)
        .filter(([dateString]) => {
          const date = new Date(dateString)
          return date.getMonth() === currentMonth && date.getFullYear() === currentYear
        })
        .reduce((total, [, cases]) => total + cases.length, 0)

  const getCaseStatusCounts = (cases: SimplifiedMonthCase[]) => {
    const underTrial = cases.filter((c) => c.case_stage === 'Under Trial').length
    const exParte = cases.filter((c) => c.case_stage === 'Ex-Parte Evidence').length
    const vakalat = cases.filter((c) => c.case_stage === 'Vakalat / Memo of Appearance').length
    const other = cases.filter(
      (c) =>
        !['Under Trial', 'Ex-Parte Evidence', 'Vakalat / Memo of Appearance'].includes(c.case_stage)
    ).length
    return { underTrial, exParte, vakalat, other }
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
                <span>Total: {isLoading ? 'Loading...' : totalCasesInMonth} cases</span>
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
        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <div className="mx-auto h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 animate-pulse">
                <Calendar className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-800 mb-2">Loading Month Data...</h3>
              <p className="text-gray-600">
                Fetching cases for {monthNames[currentMonth]} {currentYear}
              </p>
            </div>
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <div className="mx-auto h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <Calendar className="h-8 w-8 text-red-400" />
              </div>
              <h3 className="text-lg font-medium text-red-800 mb-2">Something went wrong</h3>
              <p className="text-red-600">{error}</p>
            </div>
          </div>
        )}

        {/* No Cases State */}
        {!isLoading && !error && totalCasesInMonth === 0 && (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <div className="mx-auto h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Calendar className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-800 mb-2">
                No cases in {monthNames[currentMonth]}
              </h3>
              <p className="text-gray-600">
                No cases found for {monthNames[currentMonth]} {currentYear}. Try navigating to a
                different month.
              </p>
            </div>
          </div>
        )}

        {/* Calendar - Only show when we have cases */}
        {!isLoading && !error && totalCasesInMonth > 0 && (
          <>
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
                const { underTrial, exParte, vakalat, other } = getCaseStatusCounts(casesForDay)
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

                    {/* Case CNR Numbers */}
                    <div className="space-y-1">
                      {casesForDay.length === 0 ? (
                        <div className="text-center text-gray-300 text-xs mt-4">No cases</div>
                      ) : (
                        <>
                          {/* Show first 3 CNR numbers */}
                          {casesForDay.slice(0, 3).map((caseItem) => (
                            <div
                              key={caseItem.id}
                              className={`
                                text-xs p-1 rounded truncate cursor-pointer hover:opacity-80
                                ${
                                  caseItem.case_stage === 'Under Trial'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : caseItem.case_stage === 'Ex-Parte Evidence'
                                    ? 'bg-blue-100 text-blue-800'
                                    : caseItem.case_stage === 'Vakalat / Memo of Appearance'
                                    ? 'bg-purple-100 text-purple-800'
                                    : 'bg-green-100 text-green-800'
                                }
                              `}
                              onClick={(e) => {
                                e.stopPropagation()
                                onDateSelect(date)
                              }}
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
                          {(underTrial > 0 || exParte > 0 || vakalat > 0 || other > 0) && (
                            <div className="flex justify-center flex-wrap gap-1 mt-1">
                              {underTrial > 0 && (
                                <div className="text-xs bg-yellow-200 text-yellow-700 px-1 py-0.5 rounded">
                                  {underTrial}U
                                </div>
                              )}
                              {exParte > 0 && (
                                <div className="text-xs bg-blue-200 text-blue-700 px-1 py-0.5 rounded">
                                  {exParte}E
                                </div>
                              )}
                              {vakalat > 0 && (
                                <div className="text-xs bg-purple-200 text-purple-700 px-1 py-0.5 rounded">
                                  {vakalat}V
                                </div>
                              )}
                              {other > 0 && (
                                <div className="text-xs bg-green-200 text-green-700 px-1 py-0.5 rounded">
                                  {other}O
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
          </>
        )}
      </div>
    </div>
  )
}
