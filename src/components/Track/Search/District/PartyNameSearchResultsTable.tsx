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

interface PartyNameSearchResultsTableProps {
  partyNameSearchResults: CaseNumberSearchResponse
  addCaseSuccess: string | null
  addCaseError: string | null
  selectedPartyNameCaseItems: string[]
  handleAddSelectedPartyNameCases: () => Promise<void>
  isAddingCase: boolean
  partyNameItemsPerPage: number
  handlePartyNameItemsPerPageChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
  selectAllPartyNameCases: boolean
  handleSelectAllPartyNameCases: () => void
  paginatedPartyNameCases: CaseListItem[]
  partyNameStartIndex: number
  partyNameEndIndex: number
  deduplicated_party_name_cases: CaseListItem[]
  isCaseInQueue: (cnrNo: string) => boolean
  getCaseQueueStatus: (cnrNo: string) => string | null
  togglePartyNameCaseSelection: (cnrNo: string) => void
  handleAddPartyNameCase: (cnrNo: string) => Promise<void>
  partyNameTotalPages: number
  PartyNamePaginationComponent: () => JSX.Element
  getFormattedStatus: (cnrNo: string) => string
  partyNamePage: number
  handlePartyNamePageChange: (page: number) => void
}

const PartyNameSearchResultsTable = ({
  partyNameSearchResults,
  addCaseSuccess,
  addCaseError,
  selectedPartyNameCaseItems,
  handleAddSelectedPartyNameCases,
  isAddingCase,
  partyNameItemsPerPage,
  handlePartyNameItemsPerPageChange,
  selectAllPartyNameCases,
  handleSelectAllPartyNameCases,
  paginatedPartyNameCases,
  partyNameStartIndex,
  partyNameEndIndex,
  deduplicated_party_name_cases,
  isCaseInQueue,
  getCaseQueueStatus,
  togglePartyNameCaseSelection,
  handleAddPartyNameCase,
  partyNameTotalPages,
  PartyNamePaginationComponent,
  getFormattedStatus
}: PartyNameSearchResultsTableProps) => {
  return (
    <div className="mt-8">
      {/* Summary Information */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden mb-6">
        <div className="p-4 border-b border-gray-200">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <div>
              <h3 className="text-lg font-medium text-gray-900">Search Results</h3>
              <div className="mt-1">
                {partyNameSearchResults.total_establishments && (
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Court Establishments:</span>{' '}
                    {partyNameSearchResults.total_establishments}
                  </p>
                )}
                {partyNameSearchResults.total_cases && (
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Total Cases:</span>{' '}
                    {partyNameSearchResults.total_cases}
                  </p>
                )}
              </div>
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

            {selectedPartyNameCaseItems.length > 0 && (
              <button
                type="button"
                onClick={handleAddSelectedPartyNameCases}
                disabled={isAddingCase}
                className={`px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                  isAddingCase ? 'opacity-70 cursor-not-allowed' : ''
                }`}
              >
                {isAddingCase ? (
                  <>
                    <span className="inline-block mr-2 h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                    Adding...
                  </>
                ) : (
                  `Add Selected (${selectedPartyNameCaseItems.length})`
                )}
              </button>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-between items-center p-4 border-b border-gray-200">
          <h3 className="text-sm font-medium">Search Results</h3>
          <div className="flex items-center space-x-2">
            <label htmlFor="partyNameItemsPerPage" className="text-sm text-gray-600">
              Show:
            </label>
            <select
              id="partyNameItemsPerPage"
              value={partyNameItemsPerPage}
              onChange={handlePartyNameItemsPerPageChange}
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
        <div className="overflow-hidden border-gray-200">
          <div className="overflow-x-auto" style={{ maxHeight: '500px' }}>
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-3 py-3 text-left">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectAllPartyNameCases}
                        onChange={handleSelectAllPartyNameCases}
                        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                    </div>
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    #
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Case Number
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Petitioner
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Respondent
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedPartyNameCases.map((caseItem: CaseListItem, _index: number) => (
                  <tr key={caseItem.cnr_number} className="hover:bg-gray-50">
                    <td className="px-3 py-3 whitespace-nowrap">
                      <div className="flex items-center">
                        {isCaseInQueue(caseItem.cnr_number) ? (
                          <span className="text-xs text-gray-500 italic">In Queue</span>
                        ) : (
                          <input
                            type="checkbox"
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            checked={selectedPartyNameCaseItems.includes(caseItem.cnr_number)}
                            onChange={() => togglePartyNameCaseSelection(caseItem.cnr_number)}
                          />
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                      {caseItem.sr_no}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">
                      {caseItem.case_number_type_year}
                    </td>
                    <td className="px-3 py-3 text-sm text-gray-500">{caseItem.petitioner}</td>
                    <td className="px-3 py-3 text-sm text-gray-500">{caseItem.respondent}</td>
                    <td className="px-3 py-3 whitespace-nowrap text-sm font-medium">
                      {isCaseInQueue(caseItem.cnr_number) ? (
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded text-xs ${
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
                          {getFormattedStatus(caseItem.cnr_number)}
                        </span>
                      ) : (
                        <button
                          onClick={() => handleAddPartyNameCase(caseItem.cnr_number)}
                          className="text-white bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-xs"
                          disabled={
                            isAddingCase || selectedPartyNameCaseItems.includes(caseItem.cnr_number)
                          }
                        >
                          {isAddingCase &&
                          selectedPartyNameCaseItems.length === 1 &&
                          selectedPartyNameCaseItems[0] === caseItem.cnr_number ? (
                            <span className="inline-flex items-center">
                              <span className="h-3 w-3 mr-1 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                              Adding...
                            </span>
                          ) : selectedPartyNameCaseItems.includes(caseItem.cnr_number) ? (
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

        <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing {partyNameStartIndex + 1} to{' '}
              {Math.min(partyNameEndIndex, deduplicated_party_name_cases.length)} of{' '}
              {deduplicated_party_name_cases.length} results
            </div>
            {partyNameTotalPages > 1 && <PartyNamePaginationComponent />}
          </div>
        </div>
      </div>
    </div>
  )
}

export default PartyNameSearchResultsTable
