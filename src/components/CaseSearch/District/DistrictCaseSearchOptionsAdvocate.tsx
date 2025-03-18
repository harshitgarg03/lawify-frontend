import React, { useState } from 'react'
import { State, District, CourtComplex, CourtEstablishment } from '@models/caseSearch'
import CaseStatusDropdown from '@components/Dropdown/CaseStatusDropdown'
import { CASE_STATUS, DEFAULT_CASE_STATUS } from '@constants/caseStatus.constants'

interface DistrictCaseSearchOptionsAdvocateProps {
  selectedState: State | null
  selectedDistrict: District | null
  selectedCourtComplex: CourtComplex | null
  selectedCourtEstablishment: CourtEstablishment | null
}

interface AdvocateFormData {
  advocateName: string
  caseStatus: string
  caseListDate: string
}

const DistrictCaseSearchOptionsAdvocate: React.FC<DistrictCaseSearchOptionsAdvocateProps> = ({
  selectedState,
  selectedDistrict,
  selectedCourtComplex,
  selectedCourtEstablishment
}) => {
  const [formData, setFormData] = useState<AdvocateFormData>({
    advocateName: '',
    caseStatus: CASE_STATUS.PENDING,
    caseListDate: ''
  })
  const [isSearching, setIsSearching] = useState(false)

  // State for the case status dropdown
  const [selectedCaseStatus, setSelectedCaseStatus] = useState<{ value: string; label: string }>(
    DEFAULT_CASE_STATUS
  )

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  // Handle case status change
  const handleCaseStatusChange = (option: { value: string; label: string } | null) => {
    setSelectedCaseStatus(option || DEFAULT_CASE_STATUS)
    setFormData((prev) => ({ ...prev, caseStatus: option?.value || CASE_STATUS.BOTH }))
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.advocateName.trim()) return

    setIsSearching(true)
    // TODO: Implement actual API call with the selected location data and advocate details
    console.log('Searching for Advocate:', formData, {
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

  return (
    <div>
      <form onSubmit={handleSearch}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {/* Advocate Name Input */}
          <div className="md:col-span-2">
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

          {/* Case List Date Input */}
          <div>
            <label
              htmlFor="caseListDate"
              className="block text-sm font-medium text-text_color-secondary mb-1"
            >
              Case List Date
            </label>
            <input
              type="date"
              id="caseListDate"
              name="caseListDate"
              value={formData.caseListDate}
              onChange={handleInputChange}
              className="w-full p-2 border border-border_color-primary rounded-md focus:outline-none focus:ring-2 focus:ring-primary-400"
            />
            <p className="mt-1 text-xs text-text_color-tertiary">
              Optional. Search for cases listed on a specific date.
            </p>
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

      {/* Results will be displayed here */}
      <div className="mt-6">{/* Placeholder for search results */}</div>
    </div>
  )
}

export default DistrictCaseSearchOptionsAdvocate
