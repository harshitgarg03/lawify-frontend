import React, { useState } from 'react'
import { State, District, CourtComplex, CourtEstablishment } from '@models/caseSearch'

interface DistrictCaseSearchOptionsCNRProps {
  selectedState: State | null
  selectedDistrict: District | null
  selectedCourtComplex: CourtComplex | null
  selectedCourtEstablishment: CourtEstablishment | null
}

const DistrictCaseSearchOptionsCNR: React.FC<DistrictCaseSearchOptionsCNRProps> = ({
  selectedState,
  selectedDistrict,
  selectedCourtComplex,
  selectedCourtEstablishment
}) => {
  const [cnrNumber, setCnrNumber] = useState('')
  const [isSearching, setIsSearching] = useState(false)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!cnrNumber.trim()) return

    setIsSearching(true)
    // TODO: Implement actual API call with the selected location data and CNR number
    console.log('Searching for CNR:', cnrNumber, {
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

      {/* Results will be displayed here */}
      <div className="mt-6">{/* Placeholder for search results */}</div>
    </div>
  )
}

export default DistrictCaseSearchOptionsCNR
