import React from 'react'
import { X, Printer, Download, FileSpreadsheet, Calendar } from 'lucide-react'
import { CalendarCase } from '../../data/mockCalendarData'

interface PrintPreviewModalProps {
  isOpen: boolean
  onClose: () => void
  selectedDate: Date
  cases: CalendarCase[]
  onPrintPDF: () => void
  onDownloadExcel: () => void
}

export const PrintPreviewModal: React.FC<PrintPreviewModalProps> = ({
  isOpen,
  onClose,
  selectedDate,
  cases,
  onPrintPDF,
  onDownloadExcel
}) => {
  if (!isOpen) return null

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatTime = (timeString?: string) => {
    if (!timeString) return 'Time not specified'
    try {
      return new Date(`1970-01-01T${timeString}`).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      })
    } catch {
      return timeString
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Printer className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-800">Print Preview</h2>
                <p className="text-sm text-gray-600">Daily Schedule - {formatDate(selectedDate)}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Preview Content */}
          <div className="p-6 max-h-[60vh] overflow-y-auto bg-gray-50">
            {/* Print Preview Document */}
            <div
              className="bg-white shadow-lg rounded-lg p-8 mx-auto"
              style={{ width: '210mm', minHeight: '297mm' }}
            >
              {/* Document Header */}
              <div className="text-center border-b-2 border-blue-600 pb-6 mb-8">
                <div className="flex items-center justify-center space-x-3 mb-4">
                  <div className="p-3 bg-blue-100 rounded-full">
                    <Calendar className="h-8 w-8 text-blue-600" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold text-gray-800">Daily Case Schedule</h1>
                    <p className="text-lg text-blue-600 font-medium">{formatDate(selectedDate)}</p>
                  </div>
                </div>
                <div className="text-sm text-gray-500">
                  Generated on {new Date().toLocaleString()}
                </div>
              </div>

              {/* Summary Stats */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="bg-blue-50 p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-blue-600">{cases.length}</div>
                  <div className="text-sm text-gray-600">Total Cases</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {cases.filter((c) => c.orders.length > 0).length}
                  </div>
                  <div className="text-sm text-gray-600">With Orders</div>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {
                      cases.filter((c) =>
                        c.history.some(
                          (h) => h.hearing_date === selectedDate.toISOString().split('T')[0]
                        )
                      ).length
                    }
                  </div>
                  <div className="text-sm text-gray-600">Hearings Today</div>
                </div>
              </div>

              {/* Cases List */}
              {cases.length === 0 ? (
                <div className="text-center py-12">
                  <div className="mx-auto h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <Calendar className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-800 mb-2">No Cases Scheduled</h3>
                  <p className="text-gray-600">No cases are scheduled for this date.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {cases.map((caseItem, index) => (
                    <div
                      key={caseItem.id}
                      className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow duration-200"
                    >
                      {/* Case Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-800 mb-1">
                            Case #{index + 1}
                          </h3>
                          <p className="text-sm text-blue-600 font-mono">{caseItem.cnr_number}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500">Case Type</div>
                          <div className="font-medium text-gray-800">{caseItem.case_type}</div>
                        </div>
                      </div>

                      {/* Parties */}
                      <div className="grid grid-cols-2 gap-6 mb-4">
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-2">Petitioners</h4>
                          {caseItem.petitioners.map((petitioner, idx) => (
                            <div key={idx} className="text-sm text-gray-600 mb-1">
                              <div className="font-medium">{petitioner.party_name}</div>
                              {petitioner.advocate_name && (
                                <div className="text-xs text-gray-500">
                                  Advocate: {petitioner.advocate_name}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-2">Respondents</h4>
                          {caseItem.respondents.map((respondent, idx) => (
                            <div key={idx} className="text-sm text-gray-600 mb-1">
                              <div className="font-medium">{respondent.party_name}</div>
                              {respondent.advocate_name && (
                                <div className="text-xs text-gray-500">
                                  Advocate: {respondent.advocate_name}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Hearing Details */}
                      {caseItem.history.length > 0 && (
                        <div className="bg-gray-50 rounded-lg p-4 mb-4">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">
                            Hearing Details
                          </h4>
                          {caseItem.history.map((hearing, idx) => (
                            <div key={idx} className="text-sm text-gray-600 mb-2 last:mb-0">
                              <div className="flex items-center justify-between">
                                <span className="font-medium">{hearing.purpose}</span>
                                <span className="text-blue-600">
                                  {formatTime(hearing.hearing_date)}
                                </span>
                              </div>
                              {hearing.judge && (
                                <div className="text-xs text-gray-500 mt-1">
                                  Judge: {hearing.judge}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Recent Orders */}
                      {caseItem.orders.length > 0 && (
                        <div className="mt-4">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">Recent Orders</h4>
                          <div className="text-xs text-gray-600">
                            Latest:{' '}
                            {new Date(
                              caseItem.orders[caseItem.orders.length - 1].order_date
                            ).toLocaleDateString()}
                            {' - '}
                            {caseItem.orders[caseItem.orders.length - 1].order_details.substring(
                              0,
                              100
                            )}
                            ...
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Footer */}
              <div className="mt-12 pt-6 border-t border-gray-200 text-center text-xs text-gray-500">
                <p>This document was generated automatically from the Case Management System.</p>
                <p>For official purposes, please verify details with the court registry.</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <div className="h-2 w-2 bg-green-500 rounded-full"></div>
              <span>Preview ready for export</span>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={onDownloadExcel}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all duration-200 transform hover:scale-105 shadow-md"
              >
                <FileSpreadsheet className="h-4 w-4" />
                <span>Export to Excel</span>
              </button>

              <button
                onClick={onPrintPDF}
                className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 shadow-md"
              >
                <Download className="h-4 w-4" />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
