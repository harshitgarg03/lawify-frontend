import React, { useState, useMemo } from 'react'
import { Calendar, SortAsc, Clock, Printer } from 'lucide-react'
import { CalendarCase, generateCasesForDate } from '../../data/mockCalendarData'
import { ViewNavigation } from './ViewNavigation'
import { DatePickerModal } from './DatePickerModal'
import { CaseCardHorizontal } from './CaseCardHorizontal'
import { PrintPreviewModal } from './PrintPreviewModal'
import { ExcelExportModal } from './ExcelExportModal'
import { generateCalendarPDF } from '../../utils/pdfGenerator'
import { generateHTMLExcel } from '../../utils/htmlToExcel'
import { generateDirectExcel } from '../../utils/directExcelExport'
import { generateCalendarCSV } from '../../utils/csvExport'

interface DailyViewProps {
  selectedDate: Date
  onDateSelect: (date: Date) => void
  onViewChange?: (view: 'daily' | 'week' | 'month' | 'year') => void
}

type SortOption = 'cnr' | 'name' | 'latest_order'

export const DailyView: React.FC<DailyViewProps> = ({
  selectedDate,
  onDateSelect,
  onViewChange
}) => {
  const [sortBy, setSortBy] = useState<SortOption>('cnr')
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState(false)
  const [isExcelExportOpen, setIsExcelExportOpen] = useState(false)

  // Generate cases specifically for the selected date - regenerate when date changes
  const [cases, setCases] = useState<CalendarCase[]>(() => {
    const casesCount = Math.floor(Math.random() * 8) + 2 // 2-9 cases per day
    return generateCasesForDate(selectedDate, casesCount)
  })

  // Update cases when selectedDate changes with smooth transition
  React.useEffect(() => {
    setIsTransitioning(true)
    const timer = setTimeout(() => {
      const casesCount = Math.floor(Math.random() * 8) + 2
      setCases(generateCasesForDate(selectedDate, casesCount))
      setIsTransitioning(false)
    }, 150) // Short delay for smooth transition

    return () => clearTimeout(timer)
  }, [selectedDate])

  // Verify all cases are for the correct date
  const selectedDateString = selectedDate.toISOString().split('T')[0]
  const filteredCases = cases.filter(
    (caseItem) => caseItem.history[0]?.hearing_date === selectedDateString
  )

  const sortedCases = useMemo(() => {
    return [...filteredCases].sort((a, b) => {
      switch (sortBy) {
        case 'cnr':
          return a.cnr_number.localeCompare(b.cnr_number)
        case 'name':
          return a.petitioners[0]?.party_name.localeCompare(b.petitioners[0]?.party_name || '') || 0
        case 'latest_order': {
          const aLatestOrder = a.orders[a.orders.length - 1]?.order_date || ''
          const bLatestOrder = b.orders[b.orders.length - 1]?.order_date || ''
          return new Date(bLatestOrder).getTime() - new Date(aLatestOrder).getTime()
        }
        default:
          return 0
      }
    })
  }, [filteredCases, sortBy])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const handleDateChange = (date: Date) => {
    onDateSelect(date)
    setIsDatePickerOpen(false)
  }

  const handlePrintPDF = async () => {
    try {
      await generateCalendarPDF(selectedDate, sortedCases)
      // Close the print preview modal after successful PDF generation
      setIsPrintPreviewOpen(false)
    } catch (error) {
      console.error('Error generating PDF:', error)
      alert('Error generating PDF. Please try again.')
    }
  }

  const handleDownloadExcel = async (businessDate?: Date) => {
    try {
      console.log('Generating Excel for date:', selectedDate)
      console.log('Cases to include:', sortedCases)
      console.log('Business date:', businessDate)

      // Try direct Excel export first (XLSX format)
      try {
        console.log('Attempting direct Excel (.xlsx) export...')
        const result = await generateDirectExcel(selectedDate, sortedCases, businessDate)

        if (result.success) {
          console.log('Excel file generated successfully:', result.filename)
          // Close both modals after successful Excel generation
          setIsPrintPreviewOpen(false)
          setIsExcelExportOpen(false)
          return
        }
      } catch (excelError) {
        console.error('Direct Excel (.xlsx) export failed, trying HTML Excel (.xls):', excelError)

        // Try HTML to Excel as fallback
        try {
          console.log('Attempting HTML to Excel (.xls) export as fallback...')
          generateHTMLExcel(selectedDate, sortedCases, businessDate)
          console.log('HTML Excel file generated successfully')

          // Close both modals after successful HTML Excel generation
          setIsPrintPreviewOpen(false)
          setIsExcelExportOpen(false)

          // Notify user about format difference
          alert('Downloaded as .xls format (Excel will open it correctly)')
          return
        } catch (htmlExcelError) {
          console.error('HTML Excel export also failed, falling back to CSV:', htmlExcelError)

          // Final fallback to CSV
          generateCalendarCSV(selectedDate, sortedCases, businessDate)
          console.log('CSV file generated as final fallback')

          // Close both modals after successful CSV generation
          setIsPrintPreviewOpen(false)
          setIsExcelExportOpen(false)

          // Notify user about final fallback
          alert('Excel export encountered issues. Downloaded as CSV instead.')
          return
        }
      }
    } catch (error) {
      console.error('Error generating export file:', error)
      alert('Error generating export file. Please try again.')
    }
  }

  const handleExcelExportFromPreview = () => {
    setIsPrintPreviewOpen(false)
    setIsExcelExportOpen(true)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsDatePickerOpen(true)}
                className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 hover:bg-blue-50 px-3 py-2 rounded-lg transition-all duration-200 group"
              >
                <Calendar className="h-5 w-5 text-blue-600 group-hover:scale-110 transition-transform duration-200" />
                <h1 className="text-xl font-semibold">
                  {selectedDate.toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </h1>
                <div className="text-xs text-gray-500 group-hover:text-blue-500 transition-colors duration-200">
                  Click to change
                </div>
              </button>
            </div>

            <div className="flex items-center space-x-4">
              {onViewChange && <ViewNavigation currentView="daily" onViewChange={onViewChange} />}

              <div className="flex items-center space-x-2">
                <SortAsc className="h-4 w-4 text-gray-500" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[180px]"
                >
                  <option value="cnr">Sort by CNR Number</option>
                  <option value="name">Sort by Party Name</option>
                  <option value="latest_order">Sort by Latest Order</option>
                </select>
              </div>

              {/* Print Button */}
              <button
                onClick={() => setIsPrintPreviewOpen(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 shadow-md group"
                disabled={sortedCases.length === 0}
              >
                <Printer className="h-4 w-4 group-hover:scale-110 transition-transform duration-200" />
                <span className="font-medium">Print Schedule</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Cases Scheduled ({sortedCases.length})
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Showing cases with hearing date: {formatDate(selectedDateString)}
              </p>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Clock className="h-4 w-4" />
              <span>Updated just now</span>
            </div>
          </div>
        </div>

        <div
          className={`transition-all duration-300 ${
            isTransitioning
              ? 'opacity-0 transform translate-y-4'
              : 'opacity-100 transform translate-y-0'
          }`}
        >
          {sortedCases.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto h-24 w-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Calendar className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-800 mb-2">No Cases Scheduled</h3>
              <p className="text-gray-600">
                There are no cases scheduled for{' '}
                {selectedDate.toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
                .
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedCases.map((caseItem) => (
                <CaseCardHorizontal key={caseItem.id} caseData={caseItem} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Date Picker Modal */}
      <DatePickerModal
        isOpen={isDatePickerOpen}
        onClose={() => setIsDatePickerOpen(false)}
        onDateSelect={handleDateChange}
        selectedDate={selectedDate}
      />

      {/* Print Preview Modal */}
      <PrintPreviewModal
        isOpen={isPrintPreviewOpen}
        onClose={() => setIsPrintPreviewOpen(false)}
        selectedDate={selectedDate}
        cases={sortedCases}
        onPrintPDF={handlePrintPDF}
        onDownloadExcel={handleExcelExportFromPreview}
      />

      {/* Excel Export Modal */}
      <ExcelExportModal
        isOpen={isExcelExportOpen}
        onClose={() => setIsExcelExportOpen(false)}
        selectedDate={selectedDate}
        cases={sortedCases}
        onExportExcel={handleDownloadExcel}
      />
    </div>
  )
}
