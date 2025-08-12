import React, { useState, useMemo } from 'react'
import { Calendar, ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import { generateCasesForDateRange } from '../../data/mockCalendarData'
import { ViewNavigation } from './ViewNavigation'

interface YearViewProps {
  selectedDate: Date
  onDateSelect: (date: Date) => void
  onViewChange?: (view: 'daily' | 'week' | 'month' | 'year') => void
}

export const YearView: React.FC<YearViewProps> = ({ selectedDate, onDateSelect, onViewChange }) => {
  const [currentYear, setCurrentYear] = useState<number>(selectedDate.getFullYear())

  // Generate year cases data
  const yearCases = useMemo(() => {
    const startDate = new Date(currentYear, 0, 1) // January 1st
    const endDate = new Date(currentYear, 11, 31) // December 31st
    return generateCasesForDateRange(startDate, endDate)
  }, [currentYear])

  const navigateYear = (direction: 'prev' | 'next') => {
    setCurrentYear((prev) => (direction === 'prev' ? prev - 1 : prev + 1))
  }

  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec'
  ]

  const getMonthCases = (monthIndex: number) => {
    const monthCases = Object.entries(yearCases).filter(([dateString]) => {
      const date = new Date(dateString)
      return date.getMonth() === monthIndex && date.getFullYear() === currentYear
    })
    return monthCases.reduce((total, [, cases]) => total + cases.length, 0)
  }

  const getMonthSummary = (monthIndex: number) => {
    const monthCases = Object.entries(yearCases).filter(([dateString]) => {
      const date = new Date(dateString)
      return date.getMonth() === monthIndex && date.getFullYear() === currentYear
    })

    let underTrial = 0
    let disposed = 0
    let totalCases = 0

    monthCases.forEach(([, cases]) => {
      totalCases += cases.length
      cases.forEach((caseItem) => {
        if (caseItem.case_stage === 'Under Trial') underTrial++
        else disposed++
      })
    })

    return { totalCases, underTrial, disposed }
  }

  const totalYearCases = Object.values(yearCases).reduce((total, cases) => total + cases.length, 0)

  const handleMonthClick = (monthIndex: number) => {
    const monthDate = new Date(currentYear, monthIndex, 1)
    onDateSelect(monthDate)
  }

  const getMonthIntensity = (monthIndex: number) => {
    const cases = getMonthCases(monthIndex)
    if (cases === 0) return 'bg-gray-100'
    if (cases <= 10) return 'bg-blue-100'
    if (cases <= 25) return 'bg-blue-200'
    if (cases <= 50) return 'bg-blue-300'
    return 'bg-blue-400'
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              <h1 className="text-xl font-semibold text-gray-800">Year View</h1>
            </div>

            <div className="flex items-center space-x-4">
              {onViewChange && <ViewNavigation currentView="year" onViewChange={onViewChange} />}

              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Clock className="h-4 w-4" />
                <span>Total: {totalYearCases} cases</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Year Navigation */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigateYear('prev')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ChevronLeft className="h-5 w-5 text-gray-600" />
            </button>

            <h2 className="text-2xl font-bold text-gray-800">{currentYear}</h2>

            <button
              onClick={() => navigateYear('next')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ChevronRight className="h-5 w-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Year Summary Stats */}
      <div className="container mx-auto px-6 py-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">{currentYear} Summary</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">{totalYearCases}</div>
              <div className="text-sm text-gray-600">Total Cases</div>
            </div>

            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600 mb-2">
                {
                  Object.values(yearCases)
                    .flat()
                    .filter((c) => c.case_stage === 'Under Trial').length
                }
              </div>
              <div className="text-sm text-gray-600">Under Trial</div>
            </div>

            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {
                  Object.values(yearCases)
                    .flat()
                    .filter((c) => c.case_stage === 'Disposed').length
                }
              </div>
              <div className="text-sm text-gray-600">Disposed</div>
            </div>
          </div>
        </div>
      </div>

      {/* Year Overview */}
      <div className="container mx-auto px-6 py-8">
        {/* Months Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
          {monthNames.map((monthName, monthIndex) => {
            const { totalCases, underTrial, disposed } = getMonthSummary(monthIndex)
            const isCurrentMonth =
              monthIndex === selectedDate.getMonth() && currentYear === selectedDate.getFullYear()

            return (
              <div
                key={monthIndex}
                onClick={() => handleMonthClick(monthIndex)}
                className={`
                  bg-white rounded-xl border border-gray-200 p-6 cursor-pointer
                  hover:shadow-lg transition-all duration-200 hover:border-blue-300
                  ${isCurrentMonth ? 'ring-2 ring-blue-500 border-blue-300' : ''}
                `}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">
                    {monthName} {currentYear}
                  </h3>
                  <div
                    className={`
                    w-4 h-4 rounded-full
                    ${getMonthIntensity(monthIndex)}
                  `}
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Total Cases</span>
                    <span className="font-semibold text-gray-900">{totalCases}</span>
                  </div>

                  {totalCases > 0 && (
                    <>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-yellow-600">Under Trial</span>
                        <span className="font-medium text-yellow-700">{underTrial}</span>
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-sm text-green-600">Disposed</span>
                        <span className="font-medium text-green-700">{disposed}</span>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                        <div
                          className="bg-green-500 h-2 rounded-full transition-all duration-500"
                          style={{
                            width: totalCases > 0 ? `${(disposed / totalCases) * 100}%` : '0%'
                          }}
                        />
                      </div>

                      <div className="text-xs text-gray-500 text-center">
                        {totalCases > 0 ? Math.round((disposed / totalCases) * 100) : 0}% disposed
                      </div>
                    </>
                  )}

                  {totalCases === 0 && (
                    <div className="text-center text-gray-400 text-sm py-4">No cases scheduled</div>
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
