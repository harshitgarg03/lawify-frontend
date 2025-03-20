import React, { useState } from 'react'
import {
  State,
  District,
  CourtComplex,
  CourtEstablishment,
  PartyNameSearchParams
} from '@models/caseSearch'
import { usePartyNameSearch, useAddCasesToQueue } from '@api/caseSearch'
import CaseStatusDropdown from '@components/Dropdown/CaseStatusDropdown'
import { DataTable, Column } from '@components/Table'
import { CASE_STATUS, DEFAULT_CASE_STATUS } from '@constants/caseStatus.constants'
import { createSuccessToast, createErrorToast } from '@helpers/toast'
import { useToast } from '@apideck/components'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'

interface DistrictCaseSearchOptionsCaseNumberProps {
  selectedState: State | null
  selectedDistrict: District | null
  selectedCourtComplex: CourtComplex | null
  selectedCourtEstablishment: CourtEstablishment | null
}

interface PartyNameFormData {
  partyName: string
  caseYear: string
  caseStatus: string
}

const DistrictCaseSearchOptionsPartyName: React.FC<DistrictCaseSearchOptionsCaseNumberProps> = ({
  selectedState,
  selectedDistrict,
  selectedCourtComplex,
  selectedCourtEstablishment
}) => {
  const [formData, setFormData] = useState<PartyNameFormData>({
    partyName: '',
    caseYear: new Date().getFullYear().toString(),
    caseStatus: CASE_STATUS.PENDING
  })
  const [isSearching, setIsSearching] = useState(false)
  const [searchParams, setSearchParams] = useState<PartyNameSearchParams | null>(null)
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
      key: 'case_number_type_year',
      header: 'Case Number'
    },
    {
      key: 'court_name',
      header: 'Court'
    },
    {
      key: 'petitioner',
      header: 'Petitioner'
    },
    {
      key: 'respondent',
      header: 'Respondent'
    },
    {
      key: 'cnr_number',
      header: 'CNR'
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (item) => (
        <button
          className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-400 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
          onClick={() => handleAddCaseToQueue(item)}
          disabled={!item.cnr_number || addingCaseIds.has(item.cnr_number) || isAddingToQueue}
        >
          {addingCaseIds.has(item.cnr_number || '') ? 'Adding...' : 'Add Case'}
        </button>
      )
    }
  ]

  // Case party name search query
  const {
    data: searchResults,
    isLoading: isLoadingResults,
    isError: isSearchError,
    error: searchError
  } = usePartyNameSearch(searchParams, searchEnabled)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  // Handle case status change
  const handleCaseStatusChange = (option: { value: string; label: string } | null) => {
    setSelectedCaseStatus(option || DEFAULT_CASE_STATUS)
    setFormData((prev) => ({ ...prev, caseStatus: option?.value ?? CASE_STATUS.PENDING }))
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.partyName.trim()) return

    setIsSearching(true)

    // Prepare search parameters
    const params: PartyNameSearchParams = {
      petres_name: formData.partyName.trim(),
      rgyearP: formData.caseYear || '',
      case_status: formData.caseStatus,
      state_code: selectedState?.org_state_id?.toString() ?? '',
      dist_code: selectedDistrict?.org_district_id?.toString() ?? '',
      court_complex_code: selectedCourtComplex?.org_courtcomplex_id?.toString() ?? '',
      est_code: selectedCourtEstablishment?.org_courtestablishment_id?.toString() ?? ''
    }

    // Set search parameters and enable the query
    setSearchParams(params)
    setSearchEnabled(true)

    console.log('Searching for Party Name with params:', params)
  }

  // Handle adding a case to the queue
  const handleAddCaseToQueue = (caseDetail: any) => {
    if (!caseDetail.cnr_number) {
      createErrorToast(addToast, 'Case has no CNR number and cannot be added to the queue.')
      return
    }

    if (!userId) {
      createErrorToast(addToast, 'User ID not found. Please log in again.')
      return
    }

    // Update UI to show the case is being added
    setAddingCaseIds((prev) => new Set(prev).add(caseDetail.cnr_number))

    // Prepare params for adding to queue
    const params = {
      cnr_numbers: [caseDetail.cnr_number],
      user_id: String(userId),
      case_details: {
        source: 'party_name_search'
        // No advocate_name needed for party name search
      }
    }

    // Call the mutation
    addCasesToQueue(params, {
      onSuccess: () => {
        createSuccessToast(
          addToast,
          `Case ${caseDetail.case_number_type_year} added to your queue.`
        )
        // Remove from loading state
        setAddingCaseIds((prev) => {
          const newSet = new Set(prev)
          newSet.delete(caseDetail.cnr_number)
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
          newSet.delete(caseDetail.cnr_number)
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

    if (searchResults?.case_list?.length && searchResults.case_list.length > 0) {
      return (
        <div className="mt-4">
          <h3 className="text-lg font-medium mb-2">
            Search Results ({searchResults.case_list.length})
          </h3>
          <DataTable
            columns={caseColumns}
            data={searchResults.case_list}
            keyExtractor={(item) =>
              item.cnr_number || `${item.sr_no}-${item.case_number_type_year}`
            }
            noDataMessage="No cases found matching your search criteria."
            paginated={true}
            defaultItemsPerPage={10}
            paginationClassName="mt-4"
          />
        </div>
      )
    }

    if (searchResults && (!searchResults.case_list || searchResults.case_list.length === 0)) {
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {/* Party Name Input */}
          <div className="md:col-span-2">
            <label
              htmlFor="partyName"
              className="block text-sm font-medium text-text_color-secondary mb-1"
            >
              Party Name
            </label>
            <input
              type="text"
              id="partyName"
              name="partyName"
              value={formData.partyName}
              onChange={handleInputChange}
              placeholder="Enter name of petitioner or respondent"
              className="w-full p-2 border border-border_color-primary rounded-md focus:outline-none focus:ring-2 focus:ring-primary-400"
              required
            />
            <p className="mt-1 text-xs text-text_color-tertiary">
              Enter the full name or partial name of the petitioner or respondent.
            </p>
          </div>

          {/* Case Year Input */}
          <div>
            <label
              htmlFor="caseYear"
              className="block text-sm font-medium text-text_color-secondary mb-1"
            >
              Case Year
            </label>
            <input
              type="number"
              id="caseYear"
              name="caseYear"
              value={formData.caseYear}
              onChange={handleInputChange}
              min="1900"
              max={new Date().getFullYear()}
              className="w-full p-2 border border-border_color-primary rounded-md focus:outline-none focus:ring-2 focus:ring-primary-400"
            />
            <p className="mt-1 text-xs text-text_color-tertiary">
              Optional. Leave blank to search across all years.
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
            disabled={isSearching || !formData.partyName.trim()}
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

export default DistrictCaseSearchOptionsPartyName
