import React from 'react'
import Button from '@components/Button/Button'

interface InvoiceData {
  invoice_number: string
  amount: string
  date: string
}

interface CaseInvoiceTabProps {
  invoiceData?: InvoiceData | null
  onRaiseInvoice?: () => void
}

export const CaseInvoiceTab: React.FC<CaseInvoiceTabProps> = ({ invoiceData, onRaiseInvoice }) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Invoice Information</h3>
        <Button
          text="Raise an Invoice"
          onClick={onRaiseInvoice || (() => console.log('Raise invoice clicked'))}
          bg="black"
        />
      </div>

      <div className="bg-gray-50 rounded-lg p-4">
        {invoiceData ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Status:</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Invoice Available
              </span>
            </div>

            <div className="border-t border-gray-200 pt-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <div className="text-sm text-gray-500 mb-1">Invoice Number</div>
                  <div className="text-sm font-medium text-gray-900">
                    #{invoiceData.invoice_number}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">Amount</div>
                  <div className="text-sm font-medium text-gray-900">{invoiceData.amount}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">Date</div>
                  <div className="text-sm font-medium text-gray-900">{invoiceData.date}</div>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-3">
              <div className="flex gap-2">
                <Button
                  text="View Invoice"
                  onClick={() => console.log('View invoice clicked')}
                  bg="white"
                />
                <Button
                  text="Download PDF"
                  onClick={() => console.log('Download invoice clicked')}
                  bg="white"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-gray-200 rounded-full mb-4">
              <svg
                className="w-6 h-6 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h4 className="text-sm font-medium text-gray-900 mb-1">No Invoice Available</h4>
            <p className="text-sm text-gray-500">
              Click &quot;Raise an Invoice&quot; to generate a new invoice for this case.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
