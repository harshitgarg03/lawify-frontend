import React, { useState } from 'react'
import {
  State,
  District,
  CourtComplex,
  CourtEstablishment,
  CaseType,
  CaseNumberSearchParams
} from '@models/caseSearch'
import { Option } from '@models/forum'
import { useCaseTypes, useCaseNumberSearch, useUserCnrQueueStatus } from '@api/caseSearch'
import SearchableDropdown from '@components/Dropdown/SearchableDropdown'
import { DataTable, Column } from '@components/Table'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useMultiCaseSelection } from '@hooks/useMultiCaseSelection'
import CaseSelectionCheckbox from '@components/CaseSearch/CaseSelectionCheckbox'
import SelectAllCheckbox from '@components/CaseSearch/SelectAllCheckbox'
import AddSelectedCasesButton from '@components/CaseSearch/AddSelectedCasesButton'
import CaseQueueStatusBadge from '@components/CaseSearch/CaseQueueStatusBadge'
import { isCnrInQueue, getCnrStatus } from '@helpers/caseQueue'

interface DistrictCaseSearchOptionsCaseNumberProps {
  selectedState: State | null
  selectedDistrict: District | null
  selectedCourtComplex: CourtComplex | null
  selectedCourtEstablishment: CourtEstablishment | null
}

interface CaseNumberFormData {
  caseType: string
  caseNumber: string
  caseYear: string
}

const DistrictCaseSearchOptionsCaseNumber: React.FC<DistrictCaseSearchOptionsCaseNumberProps> = ({
  selectedState,
  selectedDistrict,
  selectedCourtComplex,
  selectedCourtEstablishment
}) => {
  const [formData, setFormData] = useState<CaseNumberFormData>({
    caseType: '',
    caseNumber: '',
    caseYear: new Date().getFullYear().toString()
  })
  const [isSearching, setIsSearching] = useState(false)
  const [selectedCaseType, setSelectedCaseType] = useState<Option | null>(null)
  const [searchParams, setSearchParams] = useState<CaseNumberSearchParams | null>(null)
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
    sourceType: 'case_number_search',
    additionalParams: {
      case_type: selectedCaseType?.label || ''
    }
  })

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
            searchResults?.case_list ? areAllCasesSelected(searchResults.case_list) : false
          }
          onChange={() =>
            searchResults?.case_list && toggleAllCasesSelection(searchResults.case_list)
          }
          isDisabled={!searchResults?.case_list || searchResults.case_list.length === 0}
        />
      ),
      render: (item) => {
        // Disable checkbox if case is already in the queue
        const cnrNumber = item.cnr_number
        const isInQueue = cnrNumber ? isCaseInQueue(cnrNumber) : false

        return (
          <CaseSelectionCheckbox
            isSelected={isCaseSelected(item)}
            isDisabled={!cnrNumber || isCaseBeingAdded(item) || isInQueue}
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
      key: 'case_number_type_year',
      header: 'Case Number',
      maxWidth: '180px'
    },
    {
      key: 'court_name',
      header: 'Court',
      maxWidth: '200px'
    },
    {
      key: 'petitioner',
      header: 'Petitioner',
      maxWidth: '250px'
    },
    {
      key: 'respondent',
      header: 'Respondent',
      maxWidth: '250px'
    },
    {
      key: 'cnr_number',
      header: 'CNR',
      maxWidth: '180px'
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (item) => {
        const cnrNumber = item.cnr_number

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
            disabled={!item.cnr_number || isCaseBeingAdded(item) || isAddingToQueue}
          >
            {isCaseBeingAdded(item) ? 'Adding...' : 'Add Case'}
          </button>
        )
      }
    }
  ]

  // Fetch case types based on selected location
  const { data: caseTypes, isLoading: isLoadingCaseTypes } = useCaseTypes(
    selectedState ? selectedState.org_state_id : null,
    selectedDistrict ? parseInt(selectedDistrict?.org_district_id || '0') : null,
    selectedCourtComplex ? selectedCourtComplex.org_courtcomplex_id : null,
    'case'
  )

  // Case number search query
  const {
    data: searchResults,
    isLoading: isLoadingResults,
    isError: isSearchError,
    error: searchError
  } = useCaseNumberSearch(searchParams, searchEnabled)

  // Format case types for the dropdown
  const caseTypeOptions = caseTypes
    ? caseTypes.map((caseType: CaseType) => ({
        value: caseType.org_casetype_id,
        label: caseType.casetype
      }))
    : []

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  // Handle case type selection from the dropdown
  const handleCaseTypeChange = (option: Option | null) => {
    setSelectedCaseType(option)
    setFormData((prev) => ({
      ...prev,
      caseType: option ? option.value : ''
    }))
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()

    if (!isFormValid) return

    setIsSearching(true)

    // Prepare search parameters
    const params: CaseNumberSearchParams = {
      state_code: selectedState?.org_state_id?.toString() ?? '',
      dist_code: selectedDistrict?.org_district_id?.toString() ?? '',
      court_complex_code: selectedCourtComplex?.org_courtcomplex_id?.toString() ?? '',
      est_code: selectedCourtEstablishment?.org_courtestablishment_id?.toString() ?? '',
      case_type: formData.caseType,
      case_no: formData.caseNumber,
      case_year: formData.caseYear
    }

    // Set search parameters and enable the query
    setSearchParams(params)
    setSearchEnabled(true)

    console.log('Searching for Case Number with params:', params)
  }

  // Disable loading state when results arrive or error occurs
  React.useEffect(() => {
    if (searchResults || isSearchError) {
      setIsSearching(false)
    }
  }, [searchResults, isSearchError])

  const isFormValid = formData.caseType && formData.caseNumber && formData.caseYear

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
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
            <div>
              <h3 className="text-lg font-medium text-gray-800">Search Results</h3>
              <span className="text-sm font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md mt-1 inline-block">
                {searchResults.case_list.length} cases found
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
          {/* Case Type Dropdown */}
          <div>
            <label
              htmlFor="caseType"
              className="block text-sm font-medium text-text_color-secondary mb-1"
            >
              Case Type
            </label>
            <SearchableDropdown
              id="caseType"
              name="caseType"
              options={caseTypeOptions}
              value={selectedCaseType}
              onChange={handleCaseTypeChange}
              placeholder="Select Case Type"
              disabled={isLoadingCaseTypes}
              required={true}
            />
            {isLoadingCaseTypes && (
              <p className="mt-1 text-xs text-text_color-tertiary">Loading case types...</p>
            )}
          </div>

          {/* Case Number Input */}
          <div>
            <label
              htmlFor="caseNumber"
              className="block text-sm font-medium text-text_color-secondary mb-1"
            >
              Case Number
            </label>
            <input
              type="text"
              id="caseNumber"
              name="caseNumber"
              value={formData.caseNumber}
              onChange={handleInputChange}
              placeholder="Enter case number"
              className="w-full p-2 border border-border_color-primary rounded-md focus:outline-none focus:ring-2 focus:ring-primary-400"
              required
            />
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
              required
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
            disabled={isSearching || !isFormValid}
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

export default DistrictCaseSearchOptionsCaseNumber
