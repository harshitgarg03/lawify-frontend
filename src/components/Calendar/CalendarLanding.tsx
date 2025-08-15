import React, { useState, useEffect } from 'react'
import { Calendar, CalendarDays, AlertCircle, Loader } from 'lucide-react'
import { DatePickerModal } from './DatePickerModal'
import { CaseCard } from './CaseCard'
import { getCasesByDate, formatDateForAPI, type CalendarApiResponse } from '../../api/calendar'

interface CalendarLandingProps {
  onDateSelect: (date: Date) => void
}

export const CalendarLanding: React.FC<CalendarLandingProps> = ({ onDateSelect }) => {
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [casesData, setCasesData] = useState<CalendarApiResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isClient, setIsClient] = useState(false)

  const fetchCases = async (date: Date) => {
    const dateString = formatDateForAPI(date)
    console.log('🎯 fetchCases called with formatted date:', dateString)

    setIsLoading(true)
    setError(null)

    try {
      console.log('📞 Calling getCasesByDate...')
      const response = await getCasesByDate(dateString)
      console.log('📥 Response from getCasesByDate:', response)
      setCasesData(response)
    } catch (err) {
      console.error('💥 Error in fetchCases:', err)
      setError('Failed to load cases')
    } finally {
      setIsLoading(false)
    }
  }

  // Set client-side flag and load today's cases
  useEffect(() => {
    console.log('🚀 CalendarLanding useEffect running...')
    setIsClient(true)
    const today = new Date()
    console.log("📅 Today's date:", today)
    setSelectedDate(today)
    fetchCases(today)
  }, [])

  const handleDateSelect = (date: Date) => {
    console.log('🎯 handleDateSelect called with date:', date)
    setSelectedDate(date)
    onDateSelect(date)
    setIsDatePickerOpen(false)
    fetchCases(date)
  }

  const formatDisplayDate = (date: Date | null) => {
    if (!date) return 'Loading...'
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  // Don't render anything until client-side hydration is complete
  if (!isClient || !selectedDate) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col items-center justify-center py-12">
            <Loader className="h-8 w-8 animate-spin text-blue-600 mb-4" />
            <p className="text-gray-600">Loading calendar...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="mb-6 relative inline-block">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Calendar className="h-10 w-10 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <CalendarDays className="h-3 w-3 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Daily Case Calendar</h1>
            <p className="text-gray-600 mb-6">View your scheduled cases and hearings</p>

            {/* Date Display and Change Button */}
            <div className="flex items-center justify-center space-x-4 mb-8">
              <div className="bg-white rounded-xl px-6 py-3 shadow-sm border border-gray-200">
                <p className="text-sm text-gray-500 mb-1">Selected Date</p>
                <p className="font-semibold text-gray-900">{formatDisplayDate(selectedDate)}</p>
              </div>
              <button
                onClick={() => setIsDatePickerOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium shadow-sm hover:shadow-md transition-all duration-200"
              >
                Change Date
              </button>
            </div>
          </div>

          {/* Cases Section */}
          <div className="max-w-4xl mx-auto">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader className="h-8 w-8 animate-spin text-blue-600 mb-4" />
                <p className="text-gray-600">Loading cases...</p>
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
                <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Cases</h3>
                <p className="text-red-600 mb-4">{error}</p>
                <button
                  onClick={() => fetchCases(selectedDate)}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium"
                >
                  Try Again
                </button>
              </div>
            ) : casesData && casesData.success && casesData.total_cases > 0 ? (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-800">
                    {casesData.total_cases} {casesData.total_cases === 1 ? 'Case' : 'Cases'} Found
                  </h2>
                </div>
                <div className="grid gap-4">
                  {casesData.cases.map((caseItem) => (
                    <CaseCard key={caseItem.id} caseData={caseItem} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <CalendarDays className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-700 mb-2">No Cases Found</h3>
                <p className="text-gray-500 mb-6">
                  No cases scheduled for {formatDisplayDate(selectedDate)}
                </p>
                <button
                  onClick={() => setIsDatePickerOpen(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium"
                >
                  Select Different Date
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Date Picker Modal */}
      {isClient && (
        <DatePickerModal
          isOpen={isDatePickerOpen}
          onClose={() => setIsDatePickerOpen(false)}
          onDateSelect={handleDateSelect}
          selectedDate={selectedDate}
        />
      )}
    </>
  )
}
