import React, { useState } from 'react'
import { State, District, CourtComplex, CourtEstablishment, CaseType } from '@models/caseSearch'
import { Option } from '@models/forum'
import { useCaseTypes } from '@api/caseSearch'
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

  // Fetch case types based on selected location
  const { data: caseTypes, isLoading: isLoadingCaseTypes } = useCaseTypes(
    selectedState ? selectedState.org_state_id : null,
    selectedDistrict ? parseInt(selectedDistrict?.org_district_id || '0') : null,
    selectedCourtComplex ? selectedCourtComplex.org_courtcomplex_id : null,
    'case'
  )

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

    setIsSearching(true)
    // TODO: Implement actual API call with the selected location data and case number details
    console.log('Searching for Case Number:', formData, {
      state: selectedState?.state,
      district: selectedDistrict?.district,
      courtComplex: selectedCourtComplex?.courtcomplex,
      courtEstablishment: selectedCourtEstablishment?.courtestablishment
    })

    // Simulate API call
    setTimeout(() => {
      setIsSearching(false)
    }, 1000)
  }

  const isFormValid = formData.caseType && formData.caseNumber && formData.caseYear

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

      {/* Results will be displayed here */}
      <div className="mt-6">{/* Placeholder for search results */}</div>
    </div>
  )
}

export default DistrictCaseSearchOptionsCaseNumber
