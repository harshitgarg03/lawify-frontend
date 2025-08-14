import React, { useState } from 'react'
import Layout from '@components/Layout/Layout'
import { DailyView } from '@components/Calendar/DailyView'
import { WeekView } from '@components/Calendar/WeekView'
import { MonthView } from '@components/Calendar/MonthView'
import { YearView } from '@components/Calendar/YearView'

type ViewMode = 'daily' | 'week' | 'month' | 'year'

const CalendarPage: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [viewMode, setViewMode] = useState<ViewMode>('daily')

  const handleViewChange = (mode: ViewMode, date?: Date) => {
    if (date) setSelectedDate(date)
    setViewMode(mode)
  }

  const handleDateChange = (date: Date) => {
    setSelectedDate(date)
    // Keep the same view mode when changing dates
  }

  const renderCurrentView = () => {
    switch (viewMode) {
      case 'daily':
        return (
          <DailyView
            selectedDate={selectedDate}
            onDateSelect={handleDateChange}
            onViewChange={handleViewChange}
          />
        )
      case 'week':
        return (
          <WeekView
            selectedDate={selectedDate}
            onDateSelect={(date) => handleViewChange('daily', date)}
            onViewChange={handleViewChange}
          />
        )
      case 'month':
        return (
          <MonthView
            selectedDate={selectedDate}
            onDateSelect={(date) => handleViewChange('daily', date)}
            onViewChange={handleViewChange}
          />
        )
      case 'year':
        return (
          <YearView
            selectedDate={selectedDate}
            onDateSelect={(date) => handleViewChange('month', date)}
            onViewChange={handleViewChange}
          />
        )
      default:
        return (
          <DailyView
            selectedDate={selectedDate}
            onDateSelect={handleDateChange}
            onViewChange={handleViewChange}
          />
        )
    }
  }

  return <Layout>{renderCurrentView()}</Layout>
}

export default CalendarPage
