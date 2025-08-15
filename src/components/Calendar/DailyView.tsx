import React, { useState, useMemo, useEffect } from 'react'
import { Calendar, SortAsc, Clock, Printer, AlertCircle } from 'lucide-react'
import { CalendarCase } from '../../data/mockCalendarData'
import { getCasesByDate, formatDateForAPI, type CalendarApiResponse } from '../../api/calendar'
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
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [apiResponse, setApiResponse] = useState<CalendarApiResponse | null>(null)
  const [isClient, setIsClient] = useState(false)

  // Set client-side flag on mount
  useEffect(() => {
    setIsClient(true)
  }, [])

  // Fetch cases from API when selectedDate changes or on initial client mount
  useEffect(() => {
    if (!isClient || !selectedDate) {
      return
    }

    const fetchCases = async () => {
      setIsLoading(true)
      setError(null)
      setIsTransitioning(true)
      // Clear previous response to ensure no stale data
      setApiResponse(null)

      try {
        const dateString = formatDateForAPI(selectedDate)
        console.log('📅 DailyView: Fetching cases for', dateString)
        const response = await getCasesByDate(dateString)
        console.log('📥 DailyView: API Response:', {
          success: response.success,
          total_cases: response.total_cases,
          cases_length: response.cases?.length || 0,
          message: response.message,
          cases: response.cases
        })

        // Ensure we only set response if it's valid
        if (response && response.success !== undefined) {
          setApiResponse(response)
        } else {
          console.error('⚠️ Invalid API response structure')
          setApiResponse({ success: false, message: 'Invalid response', total_cases: 0, cases: [] })
        }
      } catch (err) {
        console.error('❌ DailyView: Error fetching cases:', err)
        setError('Failed to load cases')
      } finally {
        setIsLoading(false)
        setIsTransitioning(false)
      }
    }

    fetchCases()
  }, [selectedDate, isClient])

  // Convert API response to CalendarCase format for compatibility
  const cases: CalendarCase[] = useMemo(() => {
    // Return empty array if no response or no cases
    if (!apiResponse) {
      console.log('📊 No API response yet')
      return []
    }

    if (!apiResponse.success || !apiResponse.cases || apiResponse.cases.length === 0) {
      console.log('📊 No cases to display:', {
        success: apiResponse.success,
        total_cases: apiResponse.total_cases,
        cases_length: apiResponse.cases?.length || 0
      })
      return []
    }

    console.log('📊 Converting cases to display format:', apiResponse.cases.length, 'cases')
    return apiResponse.cases.map((caseData) => {
      // Parse advocates from advocate_names field
      const advocatesList = caseData.advocate_names
        ? caseData.advocate_names.split(',').map((adv) => adv.trim())
        : []

      // Parse petitioners
      const petitioners = caseData.parties.includes('petitioner:')
        ? [
            {
              party_name: caseData.parties.split('petitioner:')[1].split(',')[0].trim(),
              advocate_name: advocatesList[0] || 'Not Mentioned'
            }
          ]
        : []

      // Parse respondents
      const respondentMatches = caseData.parties.includes('respondent:')
        ? caseData.parties
            .split('respondent:')
            .slice(1)
            .map((r, index) => ({
              party_name: r.split(',')[0].trim(),
              advocate_name: advocatesList[index + 1] || 'Not Mentioned'
            }))
        : []

      return {
        id: caseData.id,
        cnr_number: caseData.cnr_number,
        case_type: caseData.case_type,
        filing_number: caseData.filing_number,
        filing_date: caseData.registration_date, // Using registration_date as filing_date
        registration_number: caseData.registration_number,
        registration_date: caseData.registration_date,
        case_stage: caseData.case_stage,
        court_name: caseData.court_type, // Use court_type from API
        court_number: '1', // Keep for now, will remove from card
        user_id: caseData.user_id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        petitioners,
        respondents: respondentMatches,
        acts: [{ act_name: caseData.act_name, section: caseData.section }],
        history: [
          {
            judge: caseData.judge,
            purpose: caseData.purpose,
            hearing_date: `${selectedDate.getFullYear()}-${(selectedDate.getMonth() + 1)
              .toString()
              .padStart(2, '0')}-${selectedDate.getDate().toString().padStart(2, '0')}`,
            business_date: ''
          }
        ],
        orders: [],
        ia_statuses: [],
        transfers: []
      }
    })
  }, [apiResponse, selectedDate])

  const sortedCases = useMemo(() => {
    console.log(
      '🔄 Sorting cases, input length:',
      cases.length,
      'API Response:',
      apiResponse?.total_cases
    )

    // Double-check: if API says 0 cases, return empty regardless
    if (apiResponse && apiResponse.total_cases === 0) {
      console.log('🔄 API explicitly says 0 cases, returning empty array')
      return []
    }

    if (cases.length === 0) {
      console.log('🔄 No cases to sort, returning empty array')
      return []
    }

    return [...cases].sort((a, b) => {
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
  }, [cases, sortBy])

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

  const handleDownloadExcel = async () => {
    try {
      console.log('Generating Excel for date:', selectedDate)
      console.log('Cases to include:', sortedCases)

      // Try direct Excel export first (XLSX format)
      try {
        console.log('Attempting direct Excel (.xlsx) export...')
        const result = await generateDirectExcel(selectedDate, sortedCases)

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
          generateHTMLExcel(selectedDate, sortedCases)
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
          generateCalendarCSV(selectedDate, sortedCases)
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
                Cases Scheduled ({isLoading ? '...' : sortedCases.length})
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Showing cases for:{' '}
                {selectedDate.toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </p>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Clock className="h-4 w-4" />
              <span>{isLoading ? 'Loading...' : 'Updated just now'}</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-red-500" />
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        <div
          className={`transition-all duration-300 ${
            isTransitioning
              ? 'opacity-0 transform translate-y-4'
              : 'opacity-100 transform translate-y-0'
          }`}
        >
          {isLoading ? (
            <div className="text-center py-12">
              <div className="mx-auto h-24 w-24 bg-gray-100 rounded-full flex items-center justify-center mb-4 animate-pulse">
                <Calendar className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-800 mb-2">Loading Cases...</h3>
              <p className="text-gray-600">Fetching cases for the selected date</p>
            </div>
          ) : sortedCases.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto h-24 w-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Calendar className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-800 mb-2">No Cases Found</h3>
              <p className="text-gray-600">
                No cases found for{' '}
                {selectedDate.toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
                . Choose a different date.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {(() => {
                console.log('🚨 Rendering cases:', sortedCases.length, 'items')
                console.log('🚨 First case:', sortedCases[0])
                return null
              })()}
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
