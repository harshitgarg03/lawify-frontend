import React from 'react'

interface CaseListItem {
  sr_no: string
  court_name: string
  case_number_type_year: string
  petitioner: string
  respondent: string
  petitioner_vs_respondent: string
  cnr_number: string
  est_id: string
}

interface CaseNumberSearchResponse {
  total_establishments?: string | null
  total_cases?: string | null
  case_list: CaseListItem[]
  error: string | null
}

interface CaseNumberSearchResultsTableProps {
  caseNumberSearchResults: CaseNumberSearchResponse
  addCaseSuccess: string | null
  addCaseError: string | null
  selectedCaseListItems: string[]
  handleAddSelectedCaseListItems: () => Promise<void>
  isAddingCase: boolean
  selectAllCaseList: boolean
  handleSelectAllCaseListChange: () => void
  isCaseInQueue: (cnrNo: string) => boolean
  getCaseQueueStatus: (cnrNo: string) => string | null
  renderWithLineBreaks: (text: string) => JSX.Element[]
  toggleCaseListItemSelection: (cnrNo: string) => void
  handleAddCaseFromList: (cnrNo: string) => Promise<void>
  getFormattedStatus: (cnrNo: string) => string
}

const CaseNumberSearchResultsTable = ({
  caseNumberSearchResults,
  addCaseSuccess,
  addCaseError,
  selectedCaseListItems,
  handleAddSelectedCaseListItems,
  isAddingCase,
  selectAllCaseList,
  handleSelectAllCaseListChange,
  isCaseInQueue,
  getCaseQueueStatus,
  renderWithLineBreaks,
  toggleCaseListItemSelection,
  handleAddCaseFromList,
  getFormattedStatus
}: CaseNumberSearchResultsTableProps) => {
  return (
    <div className="mt-8">
      {/* Summary Information */}
      <div className="mb-4 p-4 bg-gray-50 rounded-lg">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            {caseNumberSearchResults.total_establishments && (
              <p className="text-sm text-gray-600">
                <span className="font-medium">
                  Total Number of Establishments in Court Complex:
                </span>{' '}
                {caseNumberSearchResults.total_establishments}
              </p>
            )}
            {caseNumberSearchResults.total_cases && (
              <p className="text-sm font-medium">
                <span className="font-medium">Total number of cases:</span>{' '}
                {caseNumberSearchResults.total_cases}
              </p>
            )}
          </div>

          {/* Add Case Success and Error Messages */}
          <div className="flex-1 mx-4">
            {addCaseSuccess && (
              <div className="text-sm text-green-600 font-medium bg-green-50 py-1 px-3 rounded border border-green-200">
                ✓ {addCaseSuccess}
              </div>
            )}
            {addCaseError && (
              <div className="text-sm text-red-600 font-medium bg-red-50 py-1 px-3 rounded border border-red-200">
                ✗ {addCaseError}
              </div>
            )}
          </div>

          {selectedCaseListItems.length > 0 && (
            <button
              type="button"
              onClick={handleAddSelectedCaseListItems}
              disabled={isAddingCase}
              className={`px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                isAddingCase ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {isAddingCase ? (
                <>
                  <span className="inline-block mr-2 h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                  Adding...
                </>
              ) : (
                `Add Selected Cases (${selectedCaseListItems.length})`
              )}
            </button>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">Search Results</h3>
      </div>

      {/* Table */}
      <div className="overflow-hidden border border-gray-200 rounded-lg">
        <div className="overflow-x-auto" style={{ maxHeight: '500px' }}>
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="px-3 py-3 text-left">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={selectAllCaseList}
                      onChange={handleSelectAllCaseListChange}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                  </div>
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  #
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Case Type/Number/Year
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Petitioner Name versus Respondent Name
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Court Name
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {caseNumberSearchResults.case_list.map((caseItem: CaseListItem, _index: number) => (
                <tr key={caseItem.cnr_number} className="hover:bg-gray-50">
                  <td className="px-3 py-3 whitespace-nowrap">
                    <div className="flex items-center">
                      {isCaseInQueue(caseItem.cnr_number) ? (
                        <span className="text-xs text-gray-500 italic">In Queue</span>
                      ) : (
                        <input
                          type="checkbox"
                          checked={selectedCaseListItems.includes(caseItem.cnr_number)}
                          onChange={() => toggleCaseListItemSelection(caseItem.cnr_number)}
                          className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                    {caseItem.sr_no}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                    {caseItem.case_number_type_year || '-'}
                  </td>
                  <td className="px-3 py-3 text-sm text-gray-500">
                    {caseItem.petitioner_vs_respondent ? (
                      <div>{renderWithLineBreaks(caseItem.petitioner_vs_respondent)}</div>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="px-3 py-3 text-sm text-gray-500">{caseItem.court_name || '-'}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-right text-sm font-medium">
                    {isCaseInQueue(caseItem.cnr_number) ? (
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded text-xs ${
                          getCaseQueueStatus(caseItem.cnr_number) === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : getCaseQueueStatus(caseItem.cnr_number) === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : getCaseQueueStatus(caseItem.cnr_number) === 'failed'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-blue-100 text-blue-800' // processing
                        }`}
                      >
                        {getCaseQueueStatus(caseItem.cnr_number) === 'pending' && (
                          <svg
                            className="h-3 w-3 mr-1 text-yellow-500"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                        )}
                        {getCaseQueueStatus(caseItem.cnr_number) === 'completed' && (
                          <svg
                            className="h-3 w-3 mr-1 text-green-500"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                        {getCaseQueueStatus(caseItem.cnr_number) === 'failed' && (
                          <svg
                            className="h-3 w-3 mr-1 text-red-500"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        )}
                        {getCaseQueueStatus(caseItem.cnr_number) === 'processing' && (
                          <svg
                            className="h-3 w-3 mr-1 text-blue-500 animate-spin"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                            />
                          </svg>
                        )}
                        {getFormattedStatus(caseItem.cnr_number)}
                      </span>
                    ) : (
                      <button
                        onClick={() => handleAddCaseFromList(caseItem.cnr_number)}
                        className="text-white bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-xs"
                        disabled={
                          isAddingCase || selectedCaseListItems.includes(caseItem.cnr_number)
                        }
                      >
                        {isAddingCase &&
                        selectedCaseListItems.length === 1 &&
                        selectedCaseListItems[0] === caseItem.cnr_number ? (
                          <span className="inline-flex items-center">
                            <span className="h-3 w-3 mr-1 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                            Adding...
                          </span>
                        ) : selectedCaseListItems.includes(caseItem.cnr_number) ? (
                          <span className="inline-flex items-center">
                            <span className="mr-1">✓</span> Selected
                          </span>
                        ) : (
                          'Add Case'
                        )}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default CaseNumberSearchResultsTable
