import React, { useState } from 'react'
import {
  State,
  District,
  CourtComplex,
  CourtEstablishment,
  AdvocateSearchParams,
  CaseDetail
} from '@models/caseSearch'
import { useAdvocateSearch, useAddCasesToQueue } from '@api/caseSearch'
import CaseStatusDropdown from '@components/Dropdown/CaseStatusDropdown'
import { DataTable, Column } from '@components/Table'
import { CASE_STATUS, DEFAULT_CASE_STATUS } from '@constants/caseStatus.constants'
import { createSuccessToast, createErrorToast } from '@helpers/toast'
import { useToast } from '@apideck/components'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'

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
  const [addingCaseIds, setAddingCaseIds] = useState<Set<string>>(new Set())
  const { addToast } = useToast()

  // Get user ID from Redux store
  const { id: userId } = useSelector((state: RootState) => state.user)

  // State for the case status dropdown
  const [selectedCaseStatus, setSelectedCaseStatus] = useState<{ value: string; label: string }>(
    DEFAULT_CASE_STATUS
  )

  // Add cases to queue mutation
  const { mutate: addCasesToQueue, isPending: isAddingToQueue } = useAddCasesToQueue()

  // Define table columns
  const caseColumns: Column[] = [
    {
      key: 'case_type_number_year',
      header: 'Case Number'
    },
    {
      key: 'parties',
      header: 'Parties'
    },
    {
      key: 'advocate',
      header: 'Advocate'
    },
    {
      key: 'cnr_no',
      header: 'CNR'
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (item: CaseDetail) => (
        <button
          className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-400 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
          onClick={() => handleAddCaseToQueue(item)}
          disabled={!item.cnr_no || addingCaseIds.has(item.cnr_no) || isAddingToQueue}
        >
          {addingCaseIds.has(item.cnr_no || '') ? 'Adding...' : 'Add Case'}
        </button>
      )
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

  // Handle adding a case to the queue
  const handleAddCaseToQueue = (caseDetail: CaseDetail) => {
    if (!caseDetail.cnr_no) {
      createErrorToast(addToast, 'Case has no CNR number and cannot be added to the queue.')
      return
    }

    if (!userId) {
      createErrorToast(addToast, 'User ID not found. Please log in again.')
      return
    }

    // Update UI to show the case is being added
    setAddingCaseIds((prev) => new Set(prev).add(caseDetail.cnr_no!))

    // Prepare params for adding to queue
    const params = {
      cnr_numbers: [caseDetail.cnr_no],
      user_id: String(userId),
      case_details: {
        source: 'advocate_search',
        advocate_name: formData.advocateName.trim()
      }
    }

    // Call the mutation
    addCasesToQueue(params, {
      onSuccess: () => {
        createSuccessToast(
          addToast,
          `Case ${caseDetail.case_type_number_year} added to your queue.`
        )
        // Remove from loading state
        setAddingCaseIds((prev) => {
          const newSet = new Set(prev)
          newSet.delete(caseDetail.cnr_no!)
          return newSet
        })
      },
      onError: (error) => {
        createErrorToast(
          addToast,
          `Failed to add case to queue: ${error instanceof Error ? error.message : 'Unknown error'}`
        )
        // Remove from loading state
        setAddingCaseIds((prev) => {
          const newSet = new Set(prev)
          newSet.delete(caseDetail.cnr_no!)
          return newSet
        })
      }
    })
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
          <h3 className="text-lg font-medium mb-2">
            Search Results ({searchResults.case_details.length})
            {searchResults.total_cases && (
              <span className="ml-2 text-sm font-normal text-gray-500">
                Total Cases: {searchResults.total_cases}
              </span>
            )}
          </h3>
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
