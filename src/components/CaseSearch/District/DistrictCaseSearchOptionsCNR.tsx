import React, { useState } from 'react'
import { CnrSearchParams, CnrSearchResponse } from '@models/caseSearch'
import { useCnrSearch, useUserCnrQueueStatus } from '@api/caseSearch'
import { DataTable, Column } from '@components/Table'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useMultiCaseSelection } from '@hooks/useMultiCaseSelection'
import CaseSelectionCheckbox from '@components/CaseSearch/CaseSelectionCheckbox'
import SelectAllCheckbox from '@components/CaseSearch/SelectAllCheckbox'
import AddSelectedCasesButton from '@components/CaseSearch/AddSelectedCasesButton'
import CaseQueueStatusBadge from '@components/CaseSearch/CaseQueueStatusBadge'
import { isCnrInQueue, getCnrStatus } from '@helpers/caseQueue'

// Interface for the formatted case data used in the table
interface FormattedCaseData extends CnrSearchResponse {
  case_number: string
  case_type: string
  court_name: string
  petitioner_names: string
  respondent_names: string
  case_status: string
  cnr_number: string
  filing_date: string
  registration_date: string
}

const DistrictCaseSearchOptionsCNR = () => {
  const [cnrNumber, setCnrNumber] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [searchParams, setSearchParams] = useState<CnrSearchParams | null>(null)
  const [searchEnabled, setSearchEnabled] = useState(false)

  // Get user ID from Redux store
  const { id: userId } = useSelector((state: RootState) => state.user)

  // Fetch CNR queue status
  const { data: cnrQueueStatusData } = useUserCnrQueueStatus(userId?.toString() || null)

  // Case selection and queue functionality
  const {
    selectedCases,
    isAddingToQueue,
    toggleCaseSelection,
    isCaseSelected,
    isCaseBeingAdded,
    addSelectedCasesToQueue,
    addSingleCaseToQueue,
    hasSelectedCases,
    areAllCasesSelected,
    toggleAllCasesSelection
  } = useMultiCaseSelection({
    userId,
    sourceType: 'cnr_search',
    additionalParams: {
      cnr_number: cnrNumber.trim()
    }
  })

  // Check if a case is in the queue
  const isCaseInQueue = (cnrNumber: string) => {
    if (!cnrQueueStatusData?.cnrStatusMap) return false
    return isCnrInQueue(cnrQueueStatusData.cnrStatusMap, cnrNumber)
  }

  // Get the status of a case in the queue
  const getCaseQueueStatus = (cnrNumber: string) => {
    if (!cnrQueueStatusData?.cnrStatusMap) return undefined
    return getCnrStatus(cnrQueueStatusData.cnrStatusMap, cnrNumber)
  }

  // CNR search query
  const {
    data: searchResult,
    isLoading: isLoadingResult,
    isError: isSearchError,
    error: searchError
  } = useCnrSearch(searchParams, searchEnabled)

  // Format search result for table if available
  const formattedSearchResult = searchResult
    ? [
        {
          ...searchResult,
          // Map the properties to consistent keys for the table
          case_number: `${searchResult['Case Type']} - ${searchResult['Registration Number']}`,
          case_type: searchResult['Case Type'],
          court_name: 'Court', // The API doesn't seem to return court name
          petitioner_names: searchResult['Petitioner/Applicant Details']
            ?.map((p) => p.Petitioner)
            .join(', '),
          respondent_names: searchResult['Respondent/Defendant Details']
            ?.map((r) => r.Respondent)
            .join(', '),
          case_status: searchResult['Case Stage'],
          cnr_number: searchResult['CNR Number'],
          filing_date: searchResult['Filing Date'],
          registration_date: searchResult['Registration Date']
        }
      ]
    : []

  // Define header renderer for selection column
  const renderSelectionHeader = () => (
    <SelectAllCheckbox
      isAllSelected={
        formattedSearchResult.length > 0 ? areAllCasesSelected(formattedSearchResult) : false
      }
      onChange={() =>
        formattedSearchResult.length > 0 && toggleAllCasesSelection(formattedSearchResult)
      }
      isDisabled={formattedSearchResult.length === 0}
    />
  )

  // Define cell renderer for selection column
  const renderSelectionCell = (item: FormattedCaseData) => {
    const cnrNumberValue = item.cnr_number
    const isInQueue = cnrNumberValue ? isCaseInQueue(cnrNumberValue) : false

    return (
      <CaseSelectionCheckbox
        isSelected={isCaseSelected(item)}
        isDisabled={!cnrNumberValue || isCaseBeingAdded(item) || isInQueue}
        onChange={() => {
          if (!isInQueue) {
            toggleCaseSelection(item)
          }
        }}
      />
    )
  }

  // Define cell renderer for petitioner column
  const renderPetitionerCell = (item: FormattedCaseData) => (
    <div className="truncate" title={item.petitioner_names}>
      {item.petitioner_names}
    </div>
  )

  // Define cell renderer for respondent column
  const renderRespondentCell = (item: FormattedCaseData) => (
    <div className="truncate" title={item.respondent_names}>
      {item.respondent_names}
    </div>
  )

  // Define cell renderer for actions column
  const renderActionsCell = (item: FormattedCaseData) => {
    const cnrNumberValue = item.cnr_number

    if (cnrNumberValue && isCaseInQueue(cnrNumberValue)) {
      const status = getCaseQueueStatus(cnrNumberValue)
      return status ? <CaseQueueStatusBadge status={status} /> : null
    }

    return (
      <button
        className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-400 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
        onClick={() => addSingleCaseToQueue(item)}
        disabled={!cnrNumberValue || isCaseBeingAdded(item) || isAddingToQueue}
      >
        {isCaseBeingAdded(item) ? 'Adding...' : 'Add Case'}
      </button>
    )
  }

  // Define table columns
  const caseColumns: Column[] = [
    {
      key: 'selection',
      header: renderSelectionHeader,
      render: renderSelectionCell
    },
    {
      key: 'case_number',
      header: 'Case Number',
      maxWidth: '180px'
    },
    {
      key: 'case_type',
      header: 'Case Type',
      maxWidth: '150px'
    },
    {
      key: 'petitioner_names',
      header: 'Petitioner(s)',
      maxWidth: '250px',
      render: renderPetitionerCell
    },
    {
      key: 'respondent_names',
      header: 'Respondent(s)',
      maxWidth: '250px',
      render: renderRespondentCell
    },
    {
      key: 'case_status',
      header: 'Status',
      maxWidth: '120px'
    },
    {
      key: 'cnr_number',
      header: 'CNR',
      maxWidth: '180px'
    },
    {
      key: 'actions',
      header: 'Actions',
      render: renderActionsCell
    }
  ]

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!cnrNumber.trim()) return

    setIsSearching(true)
    setSearchEnabled(false)

    // Prepare search parameters
    const params: CnrSearchParams = {
      cnr_number: cnrNumber.trim()
    }

    // Set search parameters and enable the query
    setSearchParams(params)
    setSearchEnabled(true)

    console.log('Searching for CNR:', cnrNumber.trim())
  }

  // Disable loading state when results arrive or error occurs
  React.useEffect(() => {
    if (searchResult || isSearchError) {
      setIsSearching(false)
    }
  }, [searchResult, isSearchError])

  // Function to render the search results
  const renderSearchResults = () => {
    if (!searchEnabled) return null

    if (isLoadingResult) {
      return <div className="p-4 text-center">Loading search results...</div>
    }

    if (isSearchError) {
      return (
        <div className="p-4 text-center text-red-600">
          Error fetching results:{' '}
          {searchError instanceof Error ? searchError.message : 'Unknown error'}
        </div>
      )
    }

    if (searchResult) {
      return (
        <div className="mt-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
            <div>
              <h3 className="text-lg font-medium text-gray-800">Search Results</h3>
              <span className="text-sm font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md mt-1 inline-block">
                1 case found
              </span>
            </div>
            <AddSelectedCasesButton
              hasSelectedCases={hasSelectedCases}
              selectedCount={selectedCases.size}
              isAddingToQueue={isAddingToQueue}
              onClick={addSelectedCasesToQueue}
            />
          </div>

          <DataTable
            columns={caseColumns}
            data={formattedSearchResult}
            keyExtractor={(item) => item.cnr_number}
            noDataMessage="No case found matching your search criteria."
            paginated={false}
          />
        </div>
      )
    }

    return null
  }

  return (
    <div>
      <form onSubmit={handleSearch}>
        <div className="mb-4">
          <label
            htmlFor="cnrNumber"
            className="block text-sm font-medium text-text_color-secondary mb-1"
          >
            CNR Number
          </label>
          <div className="flex">
            <input
              type="text"
              id="cnrNumber"
              value={cnrNumber}
              onChange={(e) => setCnrNumber(e.target.value)}
              placeholder="Enter CNR number"
              className="flex-grow p-2 border border-border_color-primary rounded-md focus:outline-none focus:ring-2 focus:ring-primary-400"
              required
            />
            <button
              type="submit"
              className="ml-2 px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
              disabled={isSearching || !cnrNumber.trim()}
            >
              {isSearching ? 'Searching...' : 'Search'}
            </button>
          </div>
          <p className="mt-1 text-xs text-text_color-tertiary">
            Please enter the CNR (Case Number Record) number to search for a specific case.
          </p>
        </div>
      </form>

      {/* Results display */}
      <div className="mt-6">{renderSearchResults()}</div>
    </div>
  )
}

export default DistrictCaseSearchOptionsCNR
