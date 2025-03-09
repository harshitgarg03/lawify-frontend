import { NextPage } from 'next'
import { useAuth } from '@clerk/nextjs'
import { useRouter } from 'next/router'
import { useEffect, useState, FormEvent } from 'react'
import Link from 'next/link'
import TrackLayout from '@components/Track/TrackLayout'
import {
  FiX,
  FiSearch,
  FiFileText,
  FiUsers,
  FiFile,
  FiUser,
  FiBookmark,
  FiBookOpen
} from 'react-icons/fi'
import axios from 'axios'
import Select from 'react-select'

// Define types for the state data
interface State {
  stateid: number
  org_state_id: number
  state: string
  isactive: boolean
}

// Define types for the district data
interface District {
  districtid: number
  district: string
  org_district_id: string
  state_id: number
  isactive: boolean
}

// Define types for the court complex data
interface CourtComplex {
  courtcomplexid: number
  org_state_id: number
  org_district_id: number
  org_courtcomplex_id: number
  courtcomplex: string
  iscourtestablishmentexist: boolean
  isactive: boolean
  districtid: number
}

// Define types for the court establishment data
interface CourtEstablishment {
  courtestablishmentid: number
  courtestablishment: string
  courtcomplex_id: number
  isactive: boolean
}

// Define types for react-select options
interface SelectOption {
  value: number
  label: string
}

// Add a new function to fetch cases by advocate name
const fetchCasesByAdvocateName = async (data: {
  radAdvt: string
  advocateName: string
  caseStatus: string
  caseListDate: string
  stateCode: string
  distCode: string
  courtComplexCode: string
}) => {
  try {
    const response = await axios.post(
      'http://localhost:8000/district-court-track/fetch-by-advocate-name',
      data,
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    return response.data
  } catch (error) {
    console.error('Error fetching cases by advocate name:', error)
    throw error
  }
}

const SearchCases: NextPage = () => {
  const { isSignedIn, isLoaded } = useAuth()
  const router = useRouter()
  const [showCourtTypeModal, setShowCourtTypeModal] = useState(true)
  const [selectedCourtType, setSelectedCourtType] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('cnr')

  // These state variables are still needed for the internal logic even though
  // we primarily use the Options versions for display. They store the full data objects.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [states, setStates] = useState<State[]>([])
  const [selectedStateId, setSelectedStateId] = useState<number | null>(null)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [districts, setDistricts] = useState<District[]>([])
  const [selectedDistrictId, setSelectedDistrictId] = useState<number | null>(null)
  const [courtComplexes, setCourtComplexes] = useState<CourtComplex[]>([])
  const [selectedCourtComplexId, setSelectedCourtComplexId] = useState<number | null>(null)
  const [selectedCourtComplex, setSelectedCourtComplex] = useState<CourtComplex | null>(null)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [courtEstablishments, setCourtEstablishments] = useState<CourtEstablishment[]>([])
  const [selectedCourtEstablishmentId, setSelectedCourtEstablishmentId] = useState<number | null>(
    null
  )
  const [loadingStates, setLoadingStates] = useState(false)
  const [loadingDistricts, setLoadingDistricts] = useState(false)
  const [loadingCourtComplexes, setLoadingCourtComplexes] = useState(false)
  const [loadingCourtEstablishments, setLoadingCourtEstablishments] = useState(false)
  const [stateError, setStateError] = useState<string | null>(null)
  const [districtError, setDistrictError] = useState<string | null>(null)
  const [courtComplexError, setCourtComplexError] = useState<string | null>(null)
  const [courtEstablishmentError, setCourtEstablishmentError] = useState<string | null>(null)

  // Add state options for react-select
  const [stateOptions, setStateOptions] = useState<SelectOption[]>([])
  const [districtOptions, setDistrictOptions] = useState<SelectOption[]>([])
  const [courtComplexOptions, setCourtComplexOptions] = useState<SelectOption[]>([])
  const [courtEstablishmentOptions, setCourtEstablishmentOptions] = useState<SelectOption[]>([])

  // Add these new state variables
  const [advocateSearchType, setAdvocateSearchType] = useState('1') // Default to advocate (1)
  const [advocateName, setAdvocateName] = useState('')
  const [advocateCaseStatus, setAdvocateCaseStatus] = useState('')
  const [advocateSearchResults, setAdvocateSearchResults] = useState([])
  const [isAdvocateSearchLoading, setIsAdvocateSearchLoading] = useState(false)
  const [advocateSearchError, setAdvocateSearchError] = useState<string | null>(null)

  // Redirect to home if not authenticated
  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push('/')
    }
  }, [isLoaded, isSignedIn, router])

  // Fetch states from API
  useEffect(() => {
    const fetchStates = async () => {
      if (selectedCourtType === 'District Courts') {
        setLoadingStates(true)
        setStateError(null)
        try {
          const response = await axios.get(
            'http://localhost:8000/district-court-track/states?active_only=true'
          )
          if (response.data && response.data.states) {
            setStates(response.data.states)
            // Transform to react-select options
            setStateOptions(
              response.data.states.map((state: State) => ({
                value: state.stateid,
                label: state.state
              }))
            )
          } else {
            setStateError('Invalid response format')
          }
        } catch (error) {
          console.error('Error fetching states:', error)
          setStateError('Failed to fetch states. Please try again.')
        } finally {
          setLoadingStates(false)
        }
      }
    }

    fetchStates()
  }, [selectedCourtType])

  // Fetch districts from API when a state is selected
  useEffect(() => {
    const fetchDistricts = async () => {
      if (selectedStateId) {
        setLoadingDistricts(true)
        setDistrictError(null)
        try {
          const response = await axios.get(
            `http://localhost:8000/district-court-track/districts/state/${selectedStateId}`
          )
          if (response.data && response.data.districts) {
            setDistricts(response.data.districts)
            // Transform to react-select options
            setDistrictOptions(
              response.data.districts.map((district: District) => ({
                value: district.districtid,
                label: district.district
              }))
            )
          } else {
            setDistrictError('Invalid response format')
          }
        } catch (error) {
          console.error('Error fetching districts:', error)
          setDistrictError('Failed to fetch districts. Please try again.')
        } finally {
          setLoadingDistricts(false)
        }
      } else {
        // Clear districts when no state is selected
        setDistricts([])
        setDistrictOptions([])
      }
    }

    fetchDistricts()
  }, [selectedStateId])

  // Fetch court complexes from API when a district is selected
  useEffect(() => {
    const fetchCourtComplexes = async () => {
      if (selectedDistrictId) {
        setLoadingCourtComplexes(true)
        setCourtComplexError(null)
        try {
          const response = await axios.get(
            `http://localhost:8000/district-court-track/court-complexes/district/${selectedDistrictId}?active_only=true`
          )
          if (response.data && response.data.court_complexes) {
            setCourtComplexes(response.data.court_complexes)
            // Transform to react-select options
            setCourtComplexOptions(
              response.data.court_complexes.map((complex: CourtComplex) => ({
                value: complex.courtcomplexid,
                label: complex.courtcomplex
              }))
            )
          } else if (response.data && Array.isArray(response.data)) {
            // Alternative format where response is a direct array
            setCourtComplexes(response.data)
            setCourtComplexOptions(
              response.data.map((complex: CourtComplex) => ({
                value: complex.courtcomplexid,
                label: complex.courtcomplex
              }))
            )
          } else {
            setCourtComplexError('Invalid response format')
          }
        } catch (error) {
          console.error('Error fetching court complexes:', error)
          setCourtComplexError('Failed to fetch court complexes. Please try again.')
        } finally {
          setLoadingCourtComplexes(false)
        }
      } else {
        // Clear court complexes when no district is selected
        setCourtComplexes([])
        setCourtComplexOptions([])
      }
    }

    fetchCourtComplexes()
  }, [selectedDistrictId])

  // Fetch court establishments when a court complex with establishments is selected
  useEffect(() => {
    const fetchCourtEstablishments = async () => {
      if (
        selectedCourtComplexId &&
        selectedCourtComplex &&
        selectedCourtComplex.iscourtestablishmentexist === true
      ) {
        setLoadingCourtEstablishments(true)
        setCourtEstablishmentError(null)
        try {
          const response = await axios.get(
            `http://localhost:8000/district-court-track/court-establishments/complex/${selectedCourtComplex.org_courtcomplex_id}?active_only=true`
          )
          if (response.data && response.data.court_establishments) {
            setCourtEstablishments(response.data.court_establishments)
            // Transform to react-select options
            setCourtEstablishmentOptions(
              response.data.court_establishments.map((establishment: CourtEstablishment) => ({
                value: establishment.courtestablishmentid,
                label: establishment.courtestablishment
              }))
            )
          } else if (response.data && Array.isArray(response.data)) {
            // Alternative format where response is a direct array
            setCourtEstablishments(response.data)
            setCourtEstablishmentOptions(
              response.data.map((establishment: CourtEstablishment) => ({
                value: establishment.courtestablishmentid,
                label: establishment.courtestablishment
              }))
            )
          } else {
            setCourtEstablishmentError('Invalid response format')
          }
        } catch (error) {
          console.error('Error fetching court establishments:', error)
          setCourtEstablishmentError('Failed to fetch court establishments. Please try again.')
        } finally {
          setLoadingCourtEstablishments(false)
        }
      } else {
        // Clear court establishments when no court complex is selected or it doesn't have establishments
        setCourtEstablishments([])
        setCourtEstablishmentOptions([])
        setSelectedCourtEstablishmentId(null)
      }
    }

    fetchCourtEstablishments()
  }, [selectedCourtComplexId, selectedCourtComplex])

  if (!isLoaded || !isSignedIn) {
    return null
  }

  const handleCourtTypeSelect = (courtType: string) => {
    setSelectedCourtType(courtType)
    setShowCourtTypeModal(false)
  }

  const handleTabChange = (tab: string) => {
    setActiveTab(tab)
  }

  const handleStateChange = (option: SelectOption | null) => {
    const stateId = option ? option.value : null
    setSelectedStateId(stateId)
    // Clear downstream selections
    setSelectedDistrictId(null)
    setSelectedCourtComplexId(null)
    setSelectedCourtComplex(null)
    setSelectedCourtEstablishmentId(null)
  }

  const handleDistrictChange = (option: SelectOption | null) => {
    const districtId = option ? option.value : null
    setSelectedDistrictId(districtId)
    // Clear downstream selections
    setSelectedCourtComplexId(null)
    setSelectedCourtComplex(null)
    setSelectedCourtEstablishmentId(null)
  }

  const handleCourtComplexChange = (option: SelectOption | null) => {
    const complexId = option ? option.value : null
    setSelectedCourtComplexId(complexId)

    // Find the selected court complex object
    const selected = courtComplexes.find((complex) => complex.courtcomplexid === complexId)
    setSelectedCourtComplex(selected || null)

    // Clear court establishment selection
    setSelectedCourtEstablishmentId(null)
  }

  const handleCourtEstablishmentChange = (option: SelectOption | null) => {
    const establishmentId = option ? option.value : null
    setSelectedCourtEstablishmentId(establishmentId)
  }

  // Custom styles for react-select
  const customSelectStyles = {
    control: (base: Record<string, unknown>) => ({
      ...base,
      minHeight: '42px',
      borderColor: '#E5E7EB',
      boxShadow: 'none',
      '&:hover': {
        borderColor: '#3B82F6'
      }
    }),
    menu: (base: Record<string, unknown>) => ({
      ...base,
      zIndex: 50
    })
  }

  // Add a function to handle advocate search form submission
  const handleAdvocateSearch = async (e: FormEvent) => {
    e.preventDefault()

    if (!selectedStateId || !selectedDistrictId || !selectedCourtComplexId) {
      setAdvocateSearchError('Please select state, district and court complex')
      return
    }

    if (!advocateName) {
      setAdvocateSearchError('Please enter advocate name')
      return
    }

    // Format today's date as DD-MM-YYYY
    const today = new Date()
    const dd = String(today.getDate()).padStart(2, '0')
    const mm = String(today.getMonth() + 1).padStart(2, '0')
    const yyyy = today.getFullYear()
    const formattedDate = `${dd}-${mm}-${yyyy}`

    // Find the selected state, district, and court complex
    const selectedState = states.find((state) => state.stateid === selectedStateId)
    const selectedDist = districts.find((dist) => dist.districtid === selectedDistrictId)
    const selectedComplex = courtComplexes.find(
      (complex) => complex.courtcomplexid === selectedCourtComplexId
    )

    if (!selectedState || !selectedDist || !selectedComplex) {
      setAdvocateSearchError('Invalid selection. Please try again.')
      return
    }

    // Log the objects to help debug
    console.log('Selected State:', selectedState)
    console.log('Selected District:', selectedDist)
    console.log('Selected Court Complex:', selectedComplex)

    setIsAdvocateSearchLoading(true)
    setAdvocateSearchError(null)

    try {
      // Use safe property access and provide fallbacks
      const stateCode = selectedState.org_state_id?.toString() || ''
      // For the advocate API, we need to use the org_district_id
      const distCode = selectedDist.org_district_id?.toString() || ''
      const courtComplexCode = selectedComplex.org_courtcomplex_id?.toString() || ''

      const data = {
        radAdvt: advocateSearchType,
        advocateName: advocateName,
        caseStatus: advocateCaseStatus,
        caseListDate: formattedDate,
        stateCode: stateCode,
        distCode: distCode,
        courtComplexCode: courtComplexCode
      }

      console.log('Sending data to API:', data)

      const results = await fetchCasesByAdvocateName(data)
      console.log('API results:', results)
      setAdvocateSearchResults(results)
    } catch (error) {
      console.error('Error during advocate search:', error)
      setAdvocateSearchError('Failed to fetch data. Please try again.')
    } finally {
      setIsAdvocateSearchLoading(false)
    }
  }

  return (
    <TrackLayout>
      <div className="flex flex-col w-full h-full p-6">
        <h1 className="text-2xl font-bold mb-4">Cases - Search Cases</h1>

        <div className="w-full border-t border-gray-200 mb-4 mt-2"></div>

        <div className="flex items-center mb-6">
          <Link href="/track">
            <span className="text-gray-600 hover:text-gray-900">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 inline"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
            </span>
          </Link>
          <span className="mx-2">/</span>
          <Link href="/track">
            <span className="text-gray-600 hover:text-gray-900">Home</span>
          </Link>
          <span className="mx-2">/</span>
          <span className="text-gray-500">Search Cases</span>
        </div>

        {/* Main content */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center mb-6">
            <FiFileText className="text-blue-600 h-8 w-8 mr-3" />
            <h2 className="text-xl font-semibold">Search Case</h2>
          </div>

          {selectedCourtType === 'District Courts' && (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                  <div>
                    {loadingStates ? (
                      <div className="flex items-center justify-center h-10 w-full border border-gray-300 rounded-md bg-gray-50">
                        <span className="text-sm text-gray-500">Loading states...</span>
                      </div>
                    ) : stateError ? (
                      <div className="flex items-center justify-center h-10 w-full border border-red-300 rounded-md bg-red-50">
                        <span className="text-sm text-red-500">{stateError}</span>
                      </div>
                    ) : (
                      <Select
                        options={stateOptions}
                        onChange={handleStateChange}
                        value={
                          stateOptions.find((option) => option.value === selectedStateId) || null
                        }
                        placeholder="Select state"
                        isClearable
                        isSearchable
                        styles={customSelectStyles}
                        className="text-sm"
                      />
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
                  <div>
                    {loadingDistricts ? (
                      <div className="flex items-center justify-center h-10 w-full border border-gray-300 rounded-md bg-gray-50">
                        <span className="text-sm text-gray-500">Loading districts...</span>
                      </div>
                    ) : districtError ? (
                      <div className="flex items-center justify-center h-10 w-full border border-red-300 rounded-md bg-red-50">
                        <span className="text-sm text-red-500">{districtError}</span>
                      </div>
                    ) : (
                      <Select
                        options={districtOptions}
                        onChange={handleDistrictChange}
                        value={
                          districtOptions.find((option) => option.value === selectedDistrictId) ||
                          null
                        }
                        placeholder="Select a district..."
                        isClearable
                        isSearchable
                        isDisabled={!selectedStateId}
                        styles={customSelectStyles}
                        className="text-sm"
                      />
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Forum</label>
                  <div>
                    {loadingCourtComplexes ? (
                      <div className="flex items-center justify-center h-10 w-full border border-gray-300 rounded-md bg-gray-50">
                        <span className="text-sm text-gray-500">Loading court complexes...</span>
                      </div>
                    ) : courtComplexError ? (
                      <div className="flex items-center justify-center h-10 w-full border border-red-300 rounded-md bg-red-50">
                        <span className="text-sm text-red-500">{courtComplexError}</span>
                      </div>
                    ) : (
                      <Select
                        options={courtComplexOptions}
                        onChange={handleCourtComplexChange}
                        value={
                          courtComplexOptions.find(
                            (option) => option.value === selectedCourtComplexId
                          ) || null
                        }
                        placeholder="Select court complex"
                        isClearable
                        isSearchable
                        isDisabled={!selectedDistrictId}
                        styles={customSelectStyles}
                        className="text-sm"
                      />
                    )}
                  </div>
                </div>

                {/* Court Establishment dropdown - conditionally shown */}
                {selectedCourtComplex &&
                  selectedCourtComplex.iscourtestablishmentexist === true &&
                  selectedStateId &&
                  selectedDistrictId &&
                  selectedCourtComplexId && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Establishment
                      </label>
                      <div>
                        {loadingCourtEstablishments ? (
                          <div className="flex items-center justify-center h-10 w-full border border-gray-300 rounded-md bg-gray-50">
                            <span className="text-sm text-gray-500">Loading establishments...</span>
                          </div>
                        ) : courtEstablishmentError ? (
                          <div className="flex items-center justify-center h-10 w-full border border-red-300 rounded-md bg-red-50">
                            <span className="text-sm text-red-500">{courtEstablishmentError}</span>
                          </div>
                        ) : (
                          <Select
                            options={courtEstablishmentOptions}
                            onChange={handleCourtEstablishmentChange}
                            value={
                              courtEstablishmentOptions.find(
                                (option) => option.value === selectedCourtEstablishmentId
                              ) || null
                            }
                            placeholder="Select establishment"
                            isClearable
                            isSearchable
                            styles={customSelectStyles}
                            className="text-sm"
                          />
                        )}
                      </div>
                    </div>
                  )}
              </div>

              {/* Tabs */}
              <div className="border-b border-gray-200">
                <nav className="flex -mb-px">
                  <button
                    onClick={() => handleTabChange('cnr')}
                    className={`py-4 px-6 inline-flex items-center ${
                      activeTab === 'cnr'
                        ? 'border-b-2 border-blue-500 text-blue-600'
                        : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <FiBookmark className="mr-2" />
                    <span>CNR No</span>
                  </button>
                  <button
                    onClick={() => handleTabChange('case')}
                    className={`py-4 px-6 inline-flex items-center ${
                      activeTab === 'case'
                        ? 'border-b-2 border-blue-500 text-blue-600'
                        : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <FiFile className="mr-2" />
                    <span>Case No</span>
                  </button>
                  <button
                    onClick={() => handleTabChange('party')}
                    className={`py-4 px-6 inline-flex items-center ${
                      activeTab === 'party'
                        ? 'border-b-2 border-blue-500 text-blue-600'
                        : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <FiUsers className="mr-2" />
                    <span>Party Name</span>
                  </button>
                  <button
                    onClick={() => handleTabChange('filing')}
                    className={`py-4 px-6 inline-flex items-center ${
                      activeTab === 'filing'
                        ? 'border-b-2 border-blue-500 text-blue-600'
                        : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <FiFile className="mr-2" />
                    <span>Filing No</span>
                  </button>
                  <button
                    onClick={() => handleTabChange('advocate')}
                    className={`py-4 px-6 inline-flex items-center ${
                      activeTab === 'advocate'
                        ? 'border-b-2 border-blue-500 text-blue-600'
                        : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <FiUser className="mr-2" />
                    <span>Advocate</span>
                  </button>
                  <button
                    onClick={() => handleTabChange('fir')}
                    className={`py-4 px-6 inline-flex items-center ${
                      activeTab === 'fir'
                        ? 'border-b-2 border-blue-500 text-blue-600'
                        : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <FiBookOpen className="mr-2" />
                    <span>FIR Number</span>
                  </button>
                  <button
                    onClick={() => handleTabChange('act')}
                    className={`py-4 px-6 inline-flex items-center ${
                      activeTab === 'act'
                        ? 'border-b-2 border-blue-500 text-blue-600'
                        : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <FiBookOpen className="mr-2" />
                    <span>Act</span>
                  </button>
                  <button
                    onClick={() => handleTabChange('type')}
                    className={`py-4 px-6 inline-flex items-center ${
                      activeTab === 'type'
                        ? 'border-b-2 border-blue-500 text-blue-600'
                        : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <FiFile className="mr-2" />
                    <span>Case Type</span>
                  </button>
                </nav>
              </div>

              {/* Active Tab Content */}
              <div className="mt-6">
                {activeTab === 'cnr' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      CNR Number
                    </label>
                    <div className="flex">
                      <input
                        type="text"
                        className="flex-grow mr-2 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        placeholder="CNR Number"
                      />
                      <button className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-md">
                        Submit
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === 'case' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Case Type
                      </label>
                      <select className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md">
                        <option value="">Select Case Type</option>
                        <option value="Civil">Civil</option>
                        <option value="Criminal">Criminal</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Case Number
                      </label>
                      <input
                        type="text"
                        className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Case Number"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                      <select className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md">
                        <option value="">Select Year</option>
                        <option value="2023">2023</option>
                        <option value="2022">2022</option>
                      </select>
                    </div>
                    <div className="col-span-3">
                      <button className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-md">
                        Submit
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === 'party' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Petitioner/Respondent
                      </label>
                      <input
                        type="text"
                        className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter Petitioner/Respondent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Registration Year
                      </label>
                      <input
                        type="text"
                        className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter Year"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Case Status
                      </label>
                      <select className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md">
                        <option value="">Select Status</option>
                        <option value="Pending">Pending</option>
                        <option value="Disposed">Disposed</option>
                      </select>
                    </div>
                    <div className="col-span-3">
                      <button className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-md">
                        Submit
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === 'filing' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Filing Number
                      </label>
                      <input
                        type="text"
                        className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Filing Number"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                      <input
                        type="text"
                        className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Year"
                      />
                    </div>
                    <div className="col-span-2">
                      <button className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-md">
                        Submit
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === 'advocate' && (
                  <form onSubmit={handleAdvocateSearch} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="col-span-3">
                        <div className="flex items-center space-x-4">
                          <label className="inline-flex items-center">
                            <input
                              type="radio"
                              name="advocateOption"
                              value="1"
                              checked={advocateSearchType === '1'}
                              onChange={() => setAdvocateSearchType('1')}
                              className="form-radio text-blue-600"
                            />
                            <span className="ml-2">Advocate</span>
                          </label>
                          <label className="inline-flex items-center">
                            <input
                              type="radio"
                              name="advocateOption"
                              value="2"
                              checked={advocateSearchType === '2'}
                              onChange={() => setAdvocateSearchType('2')}
                              className="form-radio text-blue-600"
                            />
                            <span className="ml-2">Bar Code</span>
                          </label>
                          <label className="inline-flex items-center">
                            <input
                              type="radio"
                              name="advocateOption"
                              value="3"
                              checked={advocateSearchType === '3'}
                              onChange={() => setAdvocateSearchType('3')}
                              className="form-radio text-blue-600"
                            />
                            <span className="ml-2">Date Case List</span>
                          </label>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {advocateSearchType === '1'
                            ? 'Advocate Name'
                            : advocateSearchType === '2'
                            ? 'Bar Code'
                            : 'Advocate Name'}
                        </label>
                        <input
                          type="text"
                          value={advocateName}
                          onChange={(e) => setAdvocateName(e.target.value)}
                          className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          placeholder={
                            advocateSearchType === '1'
                              ? 'Advocate Name'
                              : advocateSearchType === '2'
                              ? 'Bar Code'
                              : 'Advocate Name'
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Case Status
                        </label>
                        <select
                          className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md"
                          value={advocateCaseStatus}
                          onChange={(e) => setAdvocateCaseStatus(e.target.value)}
                        >
                          <option value="">Select Status</option>
                          <option value="Pending">Pending</option>
                          <option value="Disposed">Disposed</option>
                          <option value="Both">Both</option>
                        </select>
                      </div>
                      <div className="col-span-3">
                        {advocateSearchError && (
                          <div className="text-red-500 mb-4">{advocateSearchError}</div>
                        )}
                        <button
                          type="submit"
                          className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-md"
                          disabled={isAdvocateSearchLoading}
                        >
                          {isAdvocateSearchLoading ? 'Searching...' : 'Submit'}
                        </button>
                      </div>
                    </div>

                    {/* Results Section */}
                    {advocateSearchResults.length > 0 && (
                      <div className="mt-8">
                        <h3 className="text-lg font-medium mb-4">Search Results</h3>
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                              <tr>
                                <th
                                  scope="col"
                                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Case Number
                                </th>
                                <th
                                  scope="col"
                                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Case Type
                                </th>
                                <th
                                  scope="col"
                                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Filing Date
                                </th>
                                <th
                                  scope="col"
                                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Status
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {advocateSearchResults.map((result: any, index: number) => (
                                <tr key={index}>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {result.caseNumber || '-'}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {result.caseType || '-'}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {result.filingDate || '-'}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {result.status || '-'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {isAdvocateSearchLoading && (
                      <div className="flex justify-center mt-8">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
                      </div>
                    )}
                  </form>
                )}

                {activeTab === 'fir' && (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Police Station
                      </label>
                      <select className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md">
                        <option value="">Select Police Station</option>
                        <option value="Station A">Station A</option>
                        <option value="Station B">Station B</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        FIR Number
                      </label>
                      <input
                        type="text"
                        className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        placeholder="FIR Number"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                      <select className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md">
                        <option value="">Select Year</option>
                        <option value="2023">2023</option>
                        <option value="2022">2022</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Case Status
                      </label>
                      <select className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md">
                        <option value="">Select Status</option>
                        <option value="Pending">Pending</option>
                        <option value="Disposed">Disposed</option>
                      </select>
                    </div>
                    <div className="col-span-4">
                      <button className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-md">
                        Submit
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === 'act' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="col-span-3">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Search Act
                      </label>
                      <div className="flex">
                        <input
                          type="text"
                          className="flex-grow px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Search Act"
                        />
                        <button className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-md">
                          <FiSearch />
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Act Type
                      </label>
                      <select className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md">
                        <option value="">Select Act Type</option>
                        <option value="Type A">Type A</option>
                        <option value="Type B">Type B</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Case Status
                      </label>
                      <select className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md">
                        <option value="">Select Status</option>
                        <option value="Pending">Pending</option>
                        <option value="Disposed">Disposed</option>
                      </select>
                    </div>
                    <div className="col-span-3">
                      <button className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-md">
                        Submit
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === 'type' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Case Type
                      </label>
                      <select className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md">
                        <option value="">Select Case Type</option>
                        <option value="Civil">Civil</option>
                        <option value="Criminal">Criminal</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                      <input
                        type="text"
                        className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Year"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Case Status
                      </label>
                      <select className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md">
                        <option value="">Select Status</option>
                        <option value="Pending">Pending</option>
                        <option value="Disposed">Disposed</option>
                      </select>
                    </div>
                    <div className="col-span-3">
                      <button className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-md">
                        Submit
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Court Type Selection Modal */}
      {showCourtTypeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-lg w-full">
            <div className="flex justify-between items-center border-b border-gray-200 p-4">
              <h2 className="text-xl font-semibold">Search Case</h2>
              <button
                onClick={() => setShowCourtTypeModal(false)}
                className="text-gray-400 hover:text-gray-500"
              >
                <FiX size={24} />
              </button>
            </div>

            <div className="p-6">
              <h3 className="text-lg font-medium mb-4">Forums</h3>
              <div className="relative border border-gray-300 rounded-lg">
                <select
                  className="block w-full appearance-none bg-transparent px-4 py-3 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onChange={(e) => handleCourtTypeSelect(e.target.value)}
                >
                  <option value="">Select Forum</option>
                  <option value="District Courts">District Courts</option>
                  <option value="High Court">High Court</option>
                  <option value="Supreme Court">Supreme Court</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-700">
                  <svg
                    className="h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 px-4 py-3 flex justify-end gap-3 border-t border-gray-200">
              <button
                onClick={() => setShowCourtTypeModal(false)}
                className="px-6 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (selectedCourtType) setShowCourtTypeModal(false)
                }}
                className="px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-500 hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </TrackLayout>
  )
}

export default SearchCases
