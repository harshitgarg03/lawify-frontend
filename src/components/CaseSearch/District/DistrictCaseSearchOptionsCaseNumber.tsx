import React, { useState } from 'react'
import {
  State,
  District,
  CourtComplex,
  CourtEstablishment,
  CaseType,
  CaseNumberSearchParams,
  CaseListItem
} from '@models/caseSearch'
import { Option } from '@models/forum'
import { useCaseTypes, useCaseNumberSearch } from '@api/caseSearch'
import SearchableDropdown from '@components/Dropdown/SearchableDropdown'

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
          <h3 className="text-lg font-medium mb-2">
            Search Results ({searchResults.case_list.length})
          </h3>
          <div className="border rounded-md overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Case Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Court
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Petitioner
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Respondent
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    CNR
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {searchResults.case_list.map((caseItem: CaseListItem) => (
                  <tr key={caseItem?.cnr_number} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {caseItem.case_number_type_year}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {caseItem.court_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {caseItem.petitioner}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {caseItem.respondent}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {caseItem.cnr_number}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
