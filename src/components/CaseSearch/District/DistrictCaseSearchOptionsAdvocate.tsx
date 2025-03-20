import React, { useState } from 'react'
import {
  State,
  District,
  CourtComplex,
  CourtEstablishment,
  AdvocateSearchParams,
  CaseDetail
} from '@models/caseSearch'
import { useAdvocateSearch, useUserCnrQueueStatus } from '@api/caseSearch'
import CaseStatusDropdown from '@components/Dropdown/CaseStatusDropdown'
import { DataTable, Column } from '@components/Table'
import { CASE_STATUS, DEFAULT_CASE_STATUS } from '@constants/caseStatus.constants'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useMultiCaseSelection } from '@hooks/useMultiCaseSelection'
import CaseSelectionCheckbox from '@components/CaseSearch/CaseSelectionCheckbox'
import SelectAllCheckbox from '@components/CaseSearch/SelectAllCheckbox'
import AddSelectedCasesButton from '@components/CaseSearch/AddSelectedCasesButton'
import CaseQueueStatusBadge from '@components/CaseSearch/CaseQueueStatusBadge'
import { isCnrInQueue, getCnrStatus } from '@helpers/caseQueue'

interface DistrictCaseSearchOptionsAdvocateProps {
  selectedState: State | null
  selectedDistrict: District | null
  selectedCourtComplex: CourtComplex | null
  selectedCourtEstablishment: CourtEstablishment | null
}

interface AdvocateFormData {
  advocateName: string
  caseStatus: string
}

const DistrictCaseSearchOptionsAdvocate: React.FC<DistrictCaseSearchOptionsAdvocateProps> = ({
  selectedState,
  selectedDistrict,
  selectedCourtComplex,
  selectedCourtEstablishment: _selectedCourtEstablishment
}) => {
  const [formData, setFormData] = useState<AdvocateFormData>({
    advocateName: '',
    caseStatus: CASE_STATUS.PENDING
  })
  const [isSearching, setIsSearching] = useState(false)
  const [searchParams, setSearchParams] = useState<AdvocateSearchParams | null>(null)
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
    sourceType: 'advocate_search',
    additionalParams: {
      advocate_name: formData.advocateName.trim()
    }
  })

  // State for the case status dropdown
  const [selectedCaseStatus, setSelectedCaseStatus] = useState<{ value: string; label: string }>(
    DEFAULT_CASE_STATUS
  )

  // Check if a case is in the queue
  const isCaseInQueue = (cnrNumber: string) => {
    if (!cnrQueueStatusData || !cnrQueueStatusData.cnrStatusMap) return false
    return isCnrInQueue(cnrQueueStatusData.cnrStatusMap, cnrNumber)
  }

  // Get the status of a case in the queue
  const getCaseQueueStatus = (cnrNumber: string) => {
    if (!cnrQueueStatusData || !cnrQueueStatusData.cnrStatusMap) return undefined
    return getCnrStatus(cnrQueueStatusData.cnrStatusMap, cnrNumber)
  }

  // Define table columns
  const caseColumns: Column[] = [
    {
      key: 'selection',
      header: () => (
        <SelectAllCheckbox
          isAllSelected={
            searchResults?.case_details ? areAllCasesSelected(searchResults.case_details) : false
          }
          onChange={() =>
            searchResults?.case_details && toggleAllCasesSelection(searchResults.case_details)
          }
          isDisabled={!searchResults?.case_details || searchResults.case_details.length === 0}
        />
      ),
      render: (item: CaseDetail) => {
        // Disable checkbox if case is already in the queue
        const isInQueue = item.cnr_no ? isCaseInQueue(item.cnr_no) : false
        return (
          <CaseSelectionCheckbox
            isSelected={isCaseSelected(item)}
            isDisabled={!item.cnr_no || isCaseBeingAdded(item) || isInQueue}
            onChange={() => {
              // Don't toggle selection if case is already in the queue
              if (!isInQueue) {
                toggleCaseSelection(item)
              }
            }}
          />
        )
      }
    },
    {
      key: 'case_type_number_year',
      header: 'Case Number',
      maxWidth: '180px'
    },
    {
      key: 'parties',
      header: 'Parties',
      maxWidth: '300px'
    },
    {
      key: 'advocate',
      header: 'Advocate',
      maxWidth: '200px'
    },
    {
      key: 'cnr_no',
      header: 'CNR',
      maxWidth: '180px'
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (item: CaseDetail) => {
        const cnrNumber = item.cnr_no

        // If the case is in the queue, show its status
        if (cnrNumber && isCaseInQueue(cnrNumber)) {
          const status = getCaseQueueStatus(cnrNumber)
          return status ? <CaseQueueStatusBadge status={status} /> : null
        }

        // Otherwise, show the "Add Case" button
        return (
          <button
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-400 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
            onClick={() => addSingleCaseToQueue(item)}
            disabled={!item.cnr_no || isCaseBeingAdded(item) || isAddingToQueue}
          >
            {isCaseBeingAdded(item) ? 'Adding...' : 'Add Case'}
          </button>
        )
      }
    }
  ]

  // Advocate search query
  const {
    data: searchResults,
    isLoading: isLoadingResults,
    isError: isSearchError,
    error: searchError
  } = useAdvocateSearch(searchParams, searchEnabled)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  // Handle case status change
  const handleCaseStatusChange = (option: { value: string; label: string } | null) => {
    setSelectedCaseStatus(option || DEFAULT_CASE_STATUS)
    setFormData((prev) => ({ ...prev, caseStatus: option?.value || CASE_STATUS.PENDING }))
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.advocateName.trim()) return

    setIsSearching(true)

    // Prepare search parameters
    const params: AdvocateSearchParams = {
      advocateName: formData.advocateName.trim(),
      caseStatus: formData.caseStatus,
      caseListDate: new Date()
        .toLocaleDateString('en-GB', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        })
        .replace(/\//g, '-'),
      stateCode: selectedState?.org_state_id?.toString() ?? '',
      distCode: selectedDistrict?.org_district_id?.toString() ?? '',
      courtComplexCode: selectedCourtComplex?.org_courtcomplex_id?.toString() ?? '',
      radAdvt: '1'
    }

    // Set search parameters and enable the query
    setSearchParams(params)
    setSearchEnabled(true)

    console.log('Searching for Advocate with params:', params)
  }

  // Disable loading state when results arrive or error occurs
  React.useEffect(() => {
    if (searchResults || isSearchError) {
      setIsSearching(false)
    }
  }, [searchResults, isSearchError])

  // Function to render the search results
  const renderSearchResults = () => {
    if (!searchEnabled) return null

    if (isLoadingResults) {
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

    if (searchResults?.case_details?.length && searchResults.case_details.length > 0) {
      return (
        <div className="mt-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
            <div>
              <h3 className="text-lg font-medium text-gray-800">Search Results</h3>
              <div className="flex items-center mt-1">
                <span className="text-sm font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md">
                  {searchResults.case_details.length} cases found
                </span>
              </div>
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
            data={searchResults.case_details}
            keyExtractor={(item: CaseDetail) => item.cnr_no || `${item.case_number}`}
            noDataMessage="No cases found matching your search criteria."
            paginated={true}
            defaultItemsPerPage={10}
            paginationClassName="mt-4"
          />
        </div>
      )
    }

    if (searchResults && (!searchResults.case_details || searchResults.case_details.length === 0)) {
      return (
        <div className="p-4 text-center text-gray-500">
          No cases found matching your search criteria.
        </div>
      )
    }

    return null
  }

  return (
    <div>
      <form onSubmit={handleSearch}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Advocate Name Input */}
          <div>
            <label
              htmlFor="advocateName"
              className="block text-sm font-medium text-text_color-secondary mb-1"
            >
              Advocate Name
            </label>
            <input
              type="text"
              id="advocateName"
              name="advocateName"
              value={formData.advocateName}
              onChange={handleInputChange}
              placeholder="Enter advocate name"
              className="w-full p-2 border border-border_color-primary rounded-md focus:outline-none focus:ring-2 focus:ring-primary-400"
              required
            />
            <p className="mt-1 text-xs text-text_color-tertiary">
              Enter the full name or partial name of the advocate.
            </p>
          </div>

          {/* Case Status Dropdown */}
          <div>
            <label
              htmlFor="caseStatus"
              className="block text-sm font-medium text-text_color-secondary mb-1"
            >
              Case Status
            </label>
            <CaseStatusDropdown
              value={selectedCaseStatus}
              onChange={handleCaseStatusChange}
              disabled={isSearching}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
            disabled={isSearching || !formData.advocateName.trim()}
          >
            {isSearching ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

      {/* Results display */}
      <div className="mt-6">{renderSearchResults()}</div>
    </div>
  )
}

export default DistrictCaseSearchOptionsAdvocate
