import React from 'react'
import { X, FileSpreadsheet, Download } from 'lucide-react'
import { CalendarCase } from '../../data/mockCalendarData'

interface ExcelExportModalProps {
  isOpen: boolean
  onClose: () => void
  selectedDate: Date
  cases: CalendarCase[]
  onExportExcel: () => void
}

export const ExcelExportModal: React.FC<ExcelExportModalProps> = ({
  isOpen,
  onClose,
  selectedDate,
  cases,
  onExportExcel
}) => {
  if (!isOpen) return null

  const formatDate = (date: Date) => {
    const day = date.getDate().toString().padStart(2, '0')
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const year = date.getFullYear()
    return `${day}-${month}-${year}`
  }

  const handleExport = () => {
    onExportExcel()
  }

  const generateRandomCauselist = (): string => {
    const causelists = [
      'Final Arguments',
      'Evidence Recording',
      'Cross Examination',
      'Document Submission',
      'Witness Examination'
    ]
    return causelists[Math.floor(Math.random() * causelists.length)]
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
        <div className="relative bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-green-50 to-emerald-50">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <FileSpreadsheet className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-800">Excel Export</h2>
                <p className="text-sm text-gray-600">
                  Export Schedule - {formatDate(selectedDate)}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Preview Table */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Export Preview</h3>
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Serial Number
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Name
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Court Name
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Causelist
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Next Business Date
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {cases.slice(0, 5).map((caseItem, index) => (
                        <tr
                          key={caseItem.id}
                          className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                        >
                          <td className="px-4 py-3 text-sm font-mono text-blue-600">
                            {caseItem.cnr_number}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {caseItem.petitioners[0]?.party_name || 'Unknown Petitioner'}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900">District Court, Delhi</td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {generateRandomCauselist()}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            <span className="italic">Empty (editable)</span>
                          </td>
                        </tr>
                      ))}
                      {cases.length > 5 && (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-4 py-3 text-sm text-gray-500 text-center italic"
                          >
                            ... and {cases.length - 5} more cases
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Export Info */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h4 className="text-sm font-medium text-gray-800 mb-2">Export Details</h4>
              <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                <div>
                  <span className="font-medium">Total Cases:</span> {cases.length}
                </div>
                <div>
                  <span className="font-medium">Date:</span> {formatDate(selectedDate)}
                </div>
                <div>
                  <span className="font-medium">Format:</span> Excel (.xlsx)
                </div>
                <div>
                  <span className="font-medium">File Name:</span> Case-Schedule-
                  {formatDate(selectedDate)}.xlsx
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <div className="h-2 w-2 bg-green-500 rounded-full"></div>
              <span>Ready to export {cases.length} cases</span>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all duration-200"
              >
                Cancel
              </button>

              <button
                onClick={handleExport}
                className="flex items-center space-x-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all duration-200 transform hover:scale-105 shadow-md"
              >
                <Download className="h-4 w-4" />
                <span>Export Excel</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
