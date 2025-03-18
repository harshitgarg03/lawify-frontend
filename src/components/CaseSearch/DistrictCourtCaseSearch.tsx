import React, { useState, useEffect } from 'react'
import { Option as ForumOption } from '@models/forum'
import { useStates, useDistricts, useCourtComplexes, useCourtEstablishments } from '@api/caseSearch'
import { State, District, CourtComplex, CourtEstablishment } from '@models/caseSearch'
import SearchableDropdown from '@components/Dropdown/SearchableDropdown'

interface DistrictCourtCaseSearchProps {
  selectedForum?: ForumOption
}

// Option type for SearchableDropdown
interface DropdownOption {
  value: string
  label: string
}

const DistrictCourtCaseSearch: React.FC<DistrictCourtCaseSearchProps> = () => {
  // State for selected values
  const [selectedState, setSelectedState] = useState<State | null>(null)
  const [selectedDistrict, setSelectedDistrict] = useState<District | null>(null)
  const [selectedCourtComplex, setSelectedCourtComplex] = useState<CourtComplex | null>(null)
  const [selectedCourtEstablishment, setSelectedCourtEstablishment] =
    useState<CourtEstablishment | null>(null)

  // State for dropdown options
  const [stateOptions, setStateOptions] = useState<DropdownOption[]>([])
  const [districtOptions, setDistrictOptions] = useState<DropdownOption[]>([])
  const [complexOptions, setComplexOptions] = useState<DropdownOption[]>([])
  const [establishmentOptions, setEstablishmentOptions] = useState<DropdownOption[]>([])

  // Selected dropdown options
  const [selectedStateOption, setSelectedStateOption] = useState<DropdownOption | null>(null)
  const [selectedDistrictOption, setSelectedDistrictOption] = useState<DropdownOption | null>(null)
  const [selectedComplexOption, setSelectedComplexOption] = useState<DropdownOption | null>(null)
  const [selectedEstablishmentOption, setSelectedEstablishmentOption] =
    useState<DropdownOption | null>(null)

  // Fetch states
  const { data: states, isLoading: statesLoading } = useStates(true, 'District Courts')

  // Fetch districts based on selected state
  const { data: districts, isLoading: districtsLoading } = useDistricts(
    selectedState ? selectedState.org_state_id : null
  )

  // Fetch court complexes based on selected district
  const { data: courtComplexes, isLoading: courtComplexesLoading } = useCourtComplexes(
    selectedDistrict ? selectedDistrict.districtid : null
  )

  // Fetch court establishments based on selected court complex
  const hasEstablishments = selectedCourtComplex?.iscourtestablishmentexist || false
  const { data: courtEstablishments, isLoading: establishmentsLoading } = useCourtEstablishments(
    selectedCourtComplex ? selectedCourtComplex.org_courtcomplex_id : null,
    hasEstablishments
  )

  // Convert states to dropdown options
  useEffect(() => {
    if (states && states.length > 0) {
      const options = states.map((state) => ({
        value: state.org_state_id.toString(),
        label: state.state
      }))
      setStateOptions(options)
    }
  }, [states])

  // Convert districts to dropdown options
  useEffect(() => {
    if (districts && districts.length > 0) {
      const options = districts.map((district) => ({
        value: district.districtid.toString(),
        label: district.district
      }))
      setDistrictOptions(options)
    } else {
      setDistrictOptions([])
    }
  }, [districts])

  // Convert court complexes to dropdown options
  useEffect(() => {
    if (courtComplexes && courtComplexes.length > 0) {
      const options = courtComplexes.map((complex) => ({
        value: complex.courtcomplexid.toString(),
        label: complex.courtcomplex
      }))
      setComplexOptions(options)
    } else {
      setComplexOptions([])
    }
  }, [courtComplexes])

  // Convert court establishments to dropdown options
  useEffect(() => {
    if (courtEstablishments && courtEstablishments.length > 0) {
      const options = courtEstablishments.map((establishment) => ({
        value: establishment.courtestablishmentid.toString(),
        label: establishment.courtestablishment
      }))
      setEstablishmentOptions(options)
    } else {
      setEstablishmentOptions([])
    }
  }, [courtEstablishments])

  // Reset dependent selections when parent selection changes
  useEffect(() => {
    setSelectedDistrict(null)
    setSelectedDistrictOption(null)
    setSelectedCourtComplex(null)
    setSelectedComplexOption(null)
    setSelectedCourtEstablishment(null)
    setSelectedEstablishmentOption(null)
  }, [selectedState])

  useEffect(() => {
    setSelectedCourtComplex(null)
    setSelectedComplexOption(null)
    setSelectedCourtEstablishment(null)
    setSelectedEstablishmentOption(null)
  }, [selectedDistrict])

  useEffect(() => {
    setSelectedCourtEstablishment(null)
    setSelectedEstablishmentOption(null)
  }, [selectedCourtComplex])

  // Handle state selection
  const handleStateChange = (option: DropdownOption | null) => {
    setSelectedStateOption(option)
    if (option) {
      const stateId = parseInt(option.value)
      const state = states?.find((state) => state.org_state_id === stateId) || null
      setSelectedState(state)
    } else {
      setSelectedState(null)
    }
  }

  // Handle district selection
  const handleDistrictChange = (option: DropdownOption | null) => {
    setSelectedDistrictOption(option)
    if (option) {
      const districtId = parseInt(option.value)
      const district = districts?.find((district) => district.districtid === districtId) || null
      setSelectedDistrict(district)
    } else {
      setSelectedDistrict(null)
    }
  }

  // Handle court complex selection
  const handleComplexChange = (option: DropdownOption | null) => {
    setSelectedComplexOption(option)
    if (option) {
      const complexId = parseInt(option.value)
      const complex =
        courtComplexes?.find((complex) => complex.courtcomplexid === complexId) || null
      setSelectedCourtComplex(complex)
    } else {
      setSelectedCourtComplex(null)
    }
  }

  // Handle court establishment selection
  const handleEstablishmentChange = (option: DropdownOption | null) => {
    setSelectedEstablishmentOption(option)
    if (option) {
      const establishmentId = parseInt(option.value)
      const establishment =
        courtEstablishments?.find((est) => est.courtestablishmentid === establishmentId) || null
      setSelectedCourtEstablishment(establishment)
    } else {
      setSelectedCourtEstablishment(null)
    }
  }

  // Determine if the court establishment dropdown should be shown
  const showEstablishmentDropdown =
    selectedCourtComplex && selectedCourtComplex.iscourtestablishmentexist

  return (
    <div className="w-full ">
      <h2 className="text-xl font-medium mb-4 text-text_color-primary">
        District Court Case Search
      </h2>
      <p className="text-text_color-secondary mb-6">
        Search for cases in District Court. Please select the location details below.
      </p>

      <div className="flex flex-col space-y-6">
        {/* Horizontal layout for all dropdowns */}
        <div className="flex flex-row gap-4 flex-wrap">
          {/* State Dropdown */}
          <div className={`${showEstablishmentDropdown ? 'w-1/4' : 'flex-1'}`}>
            <label
              htmlFor="state"
              className="block text-sm font-medium text-text_color-secondary mb-1"
            >
              State
            </label>
            <SearchableDropdown
              id="state"
              options={stateOptions}
              placeholder="Select a State"
              onChange={handleStateChange}
              value={selectedStateOption}
              disabled={statesLoading}
            />
            {statesLoading && (
              <p className="text-sm text-text_color-secondary mt-1">Loading states...</p>
            )}
          </div>

          {/* District Dropdown - Disabled until state is selected */}
          <div className={`${showEstablishmentDropdown ? 'w-1/4' : 'flex-1'}`}>
            <label
              htmlFor="district"
              className="block text-sm font-medium text-text_color-secondary mb-1"
            >
              District
            </label>
            <SearchableDropdown
              id="district"
              options={districtOptions}
              placeholder="Select a District"
              onChange={handleDistrictChange}
              value={selectedDistrictOption}
              disabled={!selectedState || districtsLoading}
            />
            {selectedState && districtsLoading && (
              <p className="text-sm text-text_color-secondary mt-1">Loading districts...</p>
            )}
          </div>

          {/* Court Complex Dropdown - Disabled until district is selected */}
          <div className={`${showEstablishmentDropdown ? 'w-1/4' : 'flex-1'}`}>
            <label
              htmlFor="courtComplex"
              className="block text-sm font-medium text-text_color-secondary mb-1"
            >
              Court Complex
            </label>
            <SearchableDropdown
              id="courtComplex"
              options={complexOptions}
              placeholder="Select a Court Complex"
              onChange={handleComplexChange}
              value={selectedComplexOption}
              disabled={!selectedDistrict || courtComplexesLoading}
            />
            {selectedDistrict && courtComplexesLoading && (
              <p className="text-sm text-text_color-secondary mt-1">Loading court complexes...</p>
            )}
          </div>

          {/* Court Establishment Dropdown - Only show if court complex has establishments */}
          {showEstablishmentDropdown && (
            <div className="w-1/4">
              <label
                htmlFor="courtEstablishment"
                className="block text-sm font-medium text-text_color-secondary mb-1"
              >
                Court Establishment
              </label>
              <SearchableDropdown
                id="courtEstablishment"
                options={establishmentOptions}
                placeholder="Select a Court Establishment"
                onChange={handleEstablishmentChange}
                value={selectedEstablishmentOption}
                disabled={establishmentsLoading}
              />
              {establishmentsLoading && (
                <p className="text-sm text-text_color-secondary mt-1">Loading establishments...</p>
              )}
            </div>
          )}
        </div>

        {/* Display selected location information */}
        {(selectedCourtComplex || selectedCourtEstablishment) && (
          <div className="p-4 bg-slate-50 rounded-md border border-border_color-secondary">
            <h3 className="font-medium mb-2">Selected Location</h3>
            <p>State: {selectedState?.state}</p>
            <p>District: {selectedDistrict?.district}</p>
            <p>Court Complex: {selectedCourtComplex?.courtcomplex}</p>
            {selectedCourtEstablishment && (
              <p>Court Establishment: {selectedCourtEstablishment.courtestablishment}</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default DistrictCourtCaseSearch
