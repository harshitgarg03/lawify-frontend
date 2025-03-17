interface CaseDetail {
  case_number: string
  case_type_number_year: string
  parties: string
  advocate: string
  cnr_no: string
}

interface AdvocateSearchResponse {
  total_establishments?: string
  total_cases?: string
  case_details: CaseDetail[]
}

interface AdvocateSearchResultsTableProps {
  advocateSearchResults: AdvocateSearchResponse
  addCaseSuccess: string | null
  addCaseError: string | null
  selectedCases: string[]
  handleAddSelectedCases: () => Promise<void>
  isAddingCase: boolean
  itemsPerPage: number
  handleItemsPerPageChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
  selectAll: boolean
  handleSelectAllChange: () => void
  paginatedCases: CaseDetail[]
  indexOfFirstCase: number
  isCaseInQueue: (cnrNo: string) => boolean
  getCaseQueueStatus: (cnrNo: string) => string | null
  renderWithLineBreaks: (text: string) => JSX.Element[]
  toggleCaseSelection: (cnrNo: string) => void
  handleAddCase: (cnrNo: string) => Promise<void>
  totalPages: number
  PaginationComponent: () => JSX.Element
  getFormattedStatus: (cnrNo: string) => string
}

const AdvocateSearchResultsTable = ({
  advocateSearchResults,
  addCaseSuccess,
  addCaseError,
  selectedCases,
  handleAddSelectedCases,
  isAddingCase,
  itemsPerPage,
  handleItemsPerPageChange,
  selectAll,
  handleSelectAllChange,
  paginatedCases,
  indexOfFirstCase,
  isCaseInQueue,
  getCaseQueueStatus,
  renderWithLineBreaks,
  toggleCaseSelection,
  handleAddCase,
  totalPages,
  PaginationComponent,
  getFormattedStatus
}: AdvocateSearchResultsTableProps) => {
  return (
    <div className="mt-8">
      {/* Summary Information */}
      <div className="mb-4 p-4 bg-gray-50 rounded-lg">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            {advocateSearchResults.total_establishments && (
              <p className="text-sm text-gray-600">
                <span className="font-medium">
                  Total Number of Establishments in Court Complex:
                </span>{' '}
                {advocateSearchResults.total_establishments}
              </p>
            )}
            {advocateSearchResults.total_cases && (
              <p className="text-sm font-medium">
                <span className="font-medium">Total number of cases:</span>{' '}
                {advocateSearchResults.total_cases}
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

          {selectedCases.length > 0 && (
            <button
              type="button"
              onClick={handleAddSelectedCases}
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
                `Add Selected Cases (${selectedCases.length})`
              )}
            </button>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">Search Results</h3>
        <div className="flex items-center space-x-2">
          <label htmlFor="itemsPerPage" className="text-sm text-gray-600">
            Show:
          </label>
          <select
            id="itemsPerPage"
            value={itemsPerPage}
            onChange={handleItemsPerPageChange}
            className="text-sm border-gray-300 rounded-md shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>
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
                      checked={selectAll}
                      onChange={handleSelectAllChange}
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
                  Petitioner Name Vs Respondent Name
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Advocate
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  View
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedCases.map((caseItem: CaseDetail, index: number) => (
                <tr key={caseItem.cnr_no} className="hover:bg-gray-50">
                  <td className="px-3 py-3 whitespace-nowrap">
                    <div className="flex items-center">
                      {isCaseInQueue(caseItem.cnr_no) ? (
                        <span className="text-xs text-gray-500 italic">In Queue</span>
                      ) : (
                        <input
                          type="checkbox"
                          checked={selectedCases.includes(caseItem.cnr_no)}
                          onChange={() => toggleCaseSelection(caseItem.cnr_no)}
                          className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                    {indexOfFirstCase + index + 1}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                    {caseItem.case_type_number_year || '-'}
                  </td>
                  <td className="px-3 py-3 text-sm text-gray-500">
                    {caseItem.parties ? <div>{renderWithLineBreaks(caseItem.parties)}</div> : '-'}
                  </td>
                  <td className="px-3 py-3 text-sm text-gray-500">
                    {caseItem.advocate ? <div>{renderWithLineBreaks(caseItem.advocate)}</div> : '-'}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-right text-sm font-medium">
                    {isCaseInQueue(caseItem.cnr_no) ? (
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded text-xs ${
                          getCaseQueueStatus(caseItem.cnr_no) === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : getCaseQueueStatus(caseItem.cnr_no) === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : getCaseQueueStatus(caseItem.cnr_no) === 'failed'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-blue-100 text-blue-800' // processing
                        }`}
                      >
                        {getCaseQueueStatus(caseItem.cnr_no) === 'pending' && (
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
                        {getCaseQueueStatus(caseItem.cnr_no) === 'completed' && (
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
                        {getCaseQueueStatus(caseItem.cnr_no) === 'failed' && (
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
                        {getCaseQueueStatus(caseItem.cnr_no) === 'processing' && (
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
                        {getFormattedStatus(caseItem.cnr_no)}
                      </span>
                    ) : (
                      <button
                        onClick={() => handleAddCase(caseItem.cnr_no)}
                        className="text-white bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-xs"
                        disabled={isAddingCase || selectedCases.includes(caseItem.cnr_no)}
                      >
                        {isAddingCase &&
                        selectedCases.length === 1 &&
                        selectedCases[0] === caseItem.cnr_no ? (
                          <span className="inline-flex items-center">
                            <span className="h-3 w-3 mr-1 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                            Adding...
                          </span>
                        ) : selectedCases.includes(caseItem.cnr_no) ? (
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

      {/* Pagination */}
      {totalPages > 1 && <PaginationComponent />}
    </div>
  )
}

export default AdvocateSearchResultsTable
