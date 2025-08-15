import React, { useState, useMemo, useEffect } from 'react'
import { Calendar, ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import { getCasesByDateRange, formatDateForAPI, type CalendarApiResponse } from '../../api/calendar'
import { ViewNavigation } from './ViewNavigation'

interface WeekViewProps {
  selectedDate: Date
  onDateSelect: (date: Date) => void
  onViewChange?: (view: 'daily' | 'week' | 'month' | 'year') => void
}

interface SimplifiedCase {
  id: number
  cnr_number: string
  case_stage: string
  petitioners: Array<{ party_name: string; advocate_name: string }>
  respondents: Array<{ party_name: string; advocate_name: string }>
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
  const [isLoading, setIsLoading] = useState(false)
  const [apiResponse, setApiResponse] = useState<CalendarApiResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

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

  // Fetch cases for the entire week using real API
  useEffect(() => {
    const fetchWeekCases = async () => {
      if (weekDates.length < 7) return

      setIsLoading(true)
      setApiResponse(null)
      setError(null)

      try {
        const startDateString = formatDateForAPI(weekDates[0])
        const endDateString = formatDateForAPI(weekDates[6])
        console.log('📅 WeekView: Fetching cases for range:', { startDateString, endDateString })

        const response = await getCasesByDateRange(startDateString, endDateString)
        console.log('📥 WeekView: API Response:', response)

        if (response && response.success !== undefined) {
          setApiResponse(response)
        } else {
          console.error('⚠️ Invalid API response structure')
          setApiResponse({ success: false, message: 'Invalid response', total_cases: 0, cases: [] })
        }
      } catch (err) {
        console.error('❌ WeekView: Error fetching cases:', err)
        setError('Something went wrong while fetching cases')
      } finally {
        setIsLoading(false)
      }
    }

    fetchWeekCases()
  }, [weekDates])

  // Convert API response to grouped cases by date
  const weekCases = useMemo(() => {
    if (!apiResponse || !apiResponse.success || !apiResponse.cases) {
      console.log('📊 WeekView: No valid API response to process')
      return {}
    }

    console.log('📊 WeekView: Processing API response with', apiResponse.cases.length, 'cases')

    // Group cases by hearing_date
    const grouped: Record<string, SimplifiedCase[]> = {}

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

      // Create simplified case object for week view
      const simplifiedCase = {
        id: caseData.id,
        cnr_number: caseData.cnr_number,
        case_stage: caseData.case_stage,
        // Parse parties from the parties field (improved parsing)
        petitioners: caseData.parties.includes('petitioner:')
          ? [
              {
                party_name: caseData.parties.split('petitioner:')[1].split(',')[0].trim(),
                advocate_name: 'Not Mentioned'
              }
            ]
          : [],
        respondents: caseData.parties.includes('respondent:')
          ? [
              {
                party_name: caseData.parties.split('respondent:')[1].split(',')[0].trim(),
                advocate_name: 'Not Mentioned'
              }
            ]
          : []
      }

      grouped[normalizedDate].push(simplifiedCase)
    })

    console.log('📊 WeekView: Grouped cases by date:', grouped)
    console.log('📊 WeekView: Available dates with cases:', Object.keys(grouped))

    return grouped
  }, [apiResponse])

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
    // Format date to match API response format (YYYY-MM-DD)
    const year = date.getFullYear()
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    const dateString = `${year}-${month}-${day}`

    const cases = weekCases[dateString] || []
    console.log('🔍 getCasesForDate: Looking for date', dateString, 'found', cases.length, 'cases')
    console.log('🔍 Available dates in weekCases:', Object.keys(weekCases))

    return cases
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

  const totalCasesInWeek = isLoading
    ? 0
    : Object.values(weekCases).reduce((total, cases) => total + cases.length, 0)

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
                <span>Total: {isLoading ? 'Loading...' : totalCasesInWeek} cases</span>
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
            {/* Loading State */}
            {isLoading && (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="mx-auto h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 animate-pulse">
                    <Calendar className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-800 mb-2">Loading Week Data...</h3>
                  <p className="text-gray-600">Fetching cases for the selected week</p>
                </div>
              </div>
            )}

            {/* Error State */}
            {!isLoading && error && (
              <div className="flex items-center justify-center h-full">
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
            {!isLoading && !error && totalCasesInWeek === 0 && (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="mx-auto h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <Calendar className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-800 mb-2">No cases in this week</h3>
                  <p className="text-gray-600">
                    No cases found for {formatWeekRange()}. Try navigating to a different week.
                  </p>
                </div>
              </div>
            )}

            {/* Cards - Only show when we have data */}
            {!isLoading && !error && totalCasesInWeek > 0 && (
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
                          <div className="text-sm font-medium text-gray-500 uppercase">
                            {dayName}
                          </div>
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
                                  {caseItem.petitioners[0]?.party_name || 'N/A'}
                                </div>
                                <div className="text-sm text-gray-500 truncate mb-2">
                                  vs {caseItem.respondents[0]?.party_name || 'N/A'}
                                </div>
                                <div
                                  className={`inline-block text-xs px-2 py-1 rounded-full ${
                                    caseItem.case_stage === 'Under Trial'
                                      ? 'bg-yellow-100 text-yellow-700'
                                      : caseItem.case_stage === 'Ex-Parte Evidence'
                                      ? 'bg-blue-100 text-blue-700'
                                      : caseItem.case_stage === 'Vakalat / Memo of Appearance'
                                      ? 'bg-purple-100 text-purple-700'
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
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
