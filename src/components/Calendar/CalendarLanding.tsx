import React, { useState } from 'react'
import { Calendar, CalendarDays } from 'lucide-react'
import { DatePickerModal } from './DatePickerModal'

interface CalendarLandingProps {
  onDateSelect: (date: Date) => void
}

export const CalendarLanding: React.FC<CalendarLandingProps> = ({ onDateSelect }) => {
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)

  const handleDateSelect = (date: Date) => {
    onDateSelect(date)
    setIsDatePickerOpen(false)
  }

  return (
    <>
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="text-center max-w-2xl mx-auto px-6">
          {/* Main Icon */}
          <div className="mb-8 relative">
            <div className="mx-auto w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl flex items-center justify-center shadow-xl transform hover:scale-105 transition-transform duration-300">
              <Calendar className="h-12 w-12 text-white" />
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
              <CalendarDays className="h-4 w-4 text-white" />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Daily Case Calendar</h1>

          <p className="text-xl text-gray-600 mb-12 leading-relaxed">
            Select any date to view your scheduled cases and hearings for that day
          </p>

          {/* Choose Date Button */}
          <button
            onClick={() => setIsDatePickerOpen(true)}
            className="group relative inline-flex items-center space-x-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-4 rounded-2xl font-semibold text-lg shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
          >
            <Calendar className="h-6 w-6 group-hover:rotate-12 transition-transform duration-300" />
            <span>Choose a Date</span>
            <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-300" />
          </button>

          {/* Empty State Message */}
          <div className="mt-16 p-8 bg-white bg-opacity-60 backdrop-blur-sm rounded-3xl border border-white border-opacity-50 shadow-lg">
            <div className="flex items-center justify-center mb-4">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center">
                <CalendarDays className="h-8 w-8 text-gray-400" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No Date Selected</h3>
            <p className="text-gray-500">
              Click &quot;Choose a Date&quot; to view case details for any specific day
            </p>
          </div>
        </div>
      </div>

      {/* Date Picker Modal */}
      <DatePickerModal
        isOpen={isDatePickerOpen}
        onClose={() => setIsDatePickerOpen(false)}
        onDateSelect={handleDateSelect}
      />
    </>
  )
}
