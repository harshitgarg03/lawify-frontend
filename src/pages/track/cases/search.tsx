import { NextPage } from 'next'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/router'
import { useEffect, useState, FormEvent, useCallback } from 'react'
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
import React from 'react'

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
  org_courtestablishment_id?: number // Add this field as optional
  isactive: boolean
}

// Define types for react-select options
interface SelectOption {
  value: number
  label: string
}

// Define types for the case type data
interface CaseType {
  casetypeid: number
  org_state_id: number
  org_district_id: number
  org_courtcomplex_id: number
  org_courtestablishment_id: number
  org_casetype_id: string
  casetype: string
  isactive: boolean
}

// At the top of the file, add a constant for the API base URL with a fallback
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'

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
    const apiUrl = API_BASE_URL
    console.log(
      'API URL for advocate search:',
      `${apiUrl}/district-court-track/fetch-by-advocate-name`
    )

    const response = await axios.post(
      `${apiUrl}/district-court-track/fetch-by-advocate-name`,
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
    // More detailed error logging
    if (axios.isAxiosError(error)) {
      console.error('Advocate search error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      })
    }
    throw error
  }
}

interface CaseDetail {
  case_number: string
  case_type_number_year: string
  parties: string
  advocate: string
  cnr_no: string
}

interface AdvocateSearchResponse {
  total_establishments?: string
  total_cases?: string
  case_details: CaseDetail[]
}

// Add interface for queue item
interface QueueItem {
  id: number
  cnr_number: string
  user_id: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  added_at: string
  processed_at: string | null
  error_message: string | null
  case_details: {
    source: string
    advocate_name: string
  }
}

// First, add a new interface for the case list item structure
interface CaseListItem {
  sr_no: string
  court_name: string
  case_number_type_year: string
  petitioner: string
  respondent: string
  petitioner_vs_respondent: string
  cnr_number: string
  est_id: string
}

interface CaseNumberSearchResponse {
  total_establishments?: string | null
  total_cases?: string | null
  case_list: CaseListItem[]
  error: string | null
}

// Add a new function to fetch cases by party name
const fetchCasesByPartyName = async (data: {
  petres_name: string
  rgyearP: string
  case_status: string
  state_code: string
  dist_code: string
  court_complex_code: string
  est_code: string | null
}) => {
  try {
    const apiUrl = API_BASE_URL
    console.log(
      'API URL for party name search:',
      `${apiUrl}/district-court-track/fetch-by-party-name`
    )

    const response = await axios.post(`${apiUrl}/district-court-track/fetch-by-party-name`, data, {
      headers: {
        'Content-Type': 'application/json'
      }
    })

    return response.data
  } catch (error) {
    console.error('Error fetching cases by party name:', error)
    // More detailed error logging
    if (axios.isAxiosError(error)) {
      console.error('Party name search error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      })
    }
    throw error
  }
}

const SearchCases: NextPage = () => {
  const { isSignedIn, isLoaded } = useAuth()
  const { user } = useUser()
  const router = useRouter()

  // Log environment variables for debugging
  useEffect(() => {
    console.log('Environment variables check:')
    console.log('NEXT_PUBLIC_API_BASE_URL:', process.env.NEXT_PUBLIC_API_BASE_URL || 'Not set')
    console.log('Using API_BASE_URL:', API_BASE_URL)

    // If API base URL is not set, provide guidance
    if (!process.env.NEXT_PUBLIC_API_BASE_URL) {
      console.warn(
        'NEXT_PUBLIC_API_BASE_URL is not set. Using fallback URL for development:',
        API_BASE_URL
      )
    }
  }, [])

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
  const [advocateSearchResults, setAdvocateSearchResults] = useState<AdvocateSearchResponse>({
    case_details: []
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [selectedCases, setSelectedCases] = useState<string[]>([])
  const [selectAll, setSelectAll] = useState(false)
  const [isAdvocateSearchLoading, setIsAdvocateSearchLoading] = useState(false)
  const [advocateSearchError, setAdvocateSearchError] = useState<string | null>(null)
  const [advocateSearchAttempted, setAdvocateSearchAttempted] = useState(false)

  // Add state for tracking case addition status
  const [isAddingCase, setIsAddingCase] = useState(false)
  const [addCaseError, setAddCaseError] = useState<string | null>(null)
  const [addCaseSuccess, setAddCaseSuccess] = useState<string | null>(null)

  // Add state for user's case queue
  const [userCaseQueue, setUserCaseQueue] = useState<QueueItem[]>([])
  // We'll keep this but update it to be marked as intentionally unused
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isLoadingQueue, setIsLoadingQueue] = useState(false)

  // Add state for case types
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [caseTypes, setCaseTypes] = useState<CaseType[]>([])
  const [selectedCaseTypeId, setSelectedCaseTypeId] = useState<number | null>(null)
  const [loadingCaseTypes, setLoadingCaseTypes] = useState(false)
  const [caseTypeError, setCaseTypeError] = useState<string | null>(null)
  const [caseTypeOptions, setCaseTypeOptions] = useState<SelectOption[]>([])

  // Add a ref to keep track of previous search results
  const prevSearchResultsRef = React.useRef<CaseDetail[]>([])

  // Add a reference to track the last intentionally set page
  const lastSetPageRef = React.useRef<number>(1)

  // Track whether page is being changed intentionally
  const [isPageChanging, setIsPageChanging] = useState(false)

  // Add these to the state variables in the main component
  const [caseNumberSearchResults, setCaseNumberSearchResults] = useState<CaseNumberSearchResponse>({
    case_list: [],
    error: null
  })
  const [isCaseNumberSearchLoading, setIsCaseNumberSearchLoading] = useState(false)
  const [caseNumberSearchError, setCaseNumberSearchError] = useState<string | null>(null)
  const [caseNumberSearchAttempted, setCaseNumberSearchAttempted] = useState(false)
  const [caseNumber, setCaseNumber] = useState('')
  const [caseYear, setCaseYear] = useState('')
  const [selectedCaseListItems, setSelectedCaseListItems] = useState<string[]>([])
  const [selectAllCaseList, setSelectAllCaseList] = useState(false)

  // Add these new state variables inside the SearchCases component
  const [partyName, setPartyName] = useState('')
  const [partyNameCaseStatus, setPartyNameCaseStatus] = useState('')
  const [partyNameYear, setPartyNameYear] = useState('')
  const [isPartyNameSearchLoading, setIsPartyNameSearchLoading] = useState(false)
  const [partyNameSearchError, setPartyNameSearchError] = useState<string | null>(null)
  const [partyNameSearchResults, setPartyNameSearchResults] = useState<CaseNumberSearchResponse>({
    case_list: [],
    error: null
  })
  const [selectedPartyNameCaseItems, setSelectedPartyNameCaseItems] = useState<string[]>([])
  const [selectAllPartyNameCases, setSelectAllPartyNameCases] = useState(false)
  const [partyNamePage, setPartyNamePage] = useState(1)
  const [partyNameItemsPerPage, setPartyNameItemsPerPage] = useState(10)
  const [partyNameSearchAttempted, setPartyNameSearchAttempted] = useState(false)

  // Wrap safeSetCurrentPage in useCallback to make it stable for dependencies
  const safeSetCurrentPage = useCallback((page: number) => {
    lastSetPageRef.current = page
    setCurrentPage(page)
  }, [])

  // Initialize current page and track changes
  useEffect(() => {
    // Keep track of intentional page changes
    if (currentPage !== lastSetPageRef.current) {
      lastSetPageRef.current = currentPage
      console.log(`Page tracking updated: ${lastSetPageRef.current}`)
    }
  }, [currentPage])

  // Get pagination from URL query params
  const getPageFromUrl = (): number => {
    const pageParam = router.query.page
    return pageParam && !isNaN(Number(pageParam)) ? Number(pageParam) : 1
  }

  // A unified method to change pages that handles all the state updates
  const changePage = (newPage: number) => {
    if (newPage < 1) newPage = 1
    if (newPage > totalPages) newPage = totalPages

    // Set the flag to prevent unwanted side effects
    setIsPageChanging(true)

    // Using safeSetCurrentPage to update both the state and ref
    safeSetCurrentPage(newPage)

    // Update URL with the new page
    router
      .push(
        {
          pathname: router.pathname,
          query: {
            ...router.query,
            page: newPage
          }
        },
        undefined,
        { shallow: true }
      )
      .then(() => {
        // Reset the flag after the router change is complete
        setIsPageChanging(false)
      })
      .catch(() => {
        // Make sure to reset the flag even if there's an error
        setIsPageChanging(false)
      })
  }

  // Sync URL with currentPage when needed
  useEffect(() => {
    // Skip URL updates during page changing operations
    if (isPageChanging) return

    // When component mounts or URL changes, get the page from URL
    const urlPage = getPageFromUrl()

    // Only update the page state if it's different and we're not already changing pages
    if (urlPage !== currentPage && !isPageChanging) {
      safeSetCurrentPage(urlPage)
    }
  }, [router.query.page, isPageChanging, currentPage, safeSetCurrentPage]) // Added missing dependencies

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
          const apiUrl = API_BASE_URL
          const response = await axios.get(`${apiUrl}/district-court-track/states?active_only=true`)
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
          const apiUrl = API_BASE_URL
          const response = await axios.get(
            `${apiUrl}/district-court-track/districts/state/${selectedStateId}`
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
          const apiUrl = API_BASE_URL
          const response = await axios.get(
            `${apiUrl}/district-court-track/court-complexes/district/${selectedDistrictId}?active_only=true`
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
          const apiUrl = API_BASE_URL
          // Check already added in previous edit
          const response = await axios.get(
            `${apiUrl}/district-court-track/court-establishments/complex/${selectedCourtComplex.org_courtcomplex_id}?active_only=true`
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

  // Function to fetch user's case queue
  const fetchUserCaseQueue = useCallback(async () => {
    if (!user) {
      console.log('User not authenticated, skipping queue fetch')
      return
    }

    setIsLoadingQueue(true)

    try {
      const apiUrl = API_BASE_URL
      console.log(
        'API URL for fetching user queue:',
        `${apiUrl}/district-court-track/cnr-queue/user/${user.id}`
      )

      const response = await axios.get(`${apiUrl}/district-court-track/cnr-queue/user/${user.id}`)

      console.log('User case queue fetched')

      // Set the queue items
      if (response.data && response.data.queue_items && Array.isArray(response.data.queue_items)) {
        setUserCaseQueue(response.data.queue_items)
      } else {
        setUserCaseQueue([])
      }
    } catch (error) {
      console.error('Error fetching user case queue:', error)
      // More detailed error logging
      if (axios.isAxiosError(error)) {
        console.error('Queue fetch error details:', {
          status: error.response?.status,
          data: error.response?.data,
          message: error.message
        })
      }
      setUserCaseQueue([])
    } finally {
      setIsLoadingQueue(false)
    }
  }, [user]) // Only depend on user

  // Helper to check if a CNR number is in the queue
  const isCaseInQueue = (cnrNo: string): boolean => {
    return userCaseQueue.some((item) => item.cnr_number === cnrNo)
  }

  // Helper to get the queue status of a case
  const getCaseQueueStatus = (cnrNo: string): string | null => {
    const queueItem = userCaseQueue.find((item) => item.cnr_number === cnrNo)
    return queueItem ? queueItem.status : null
  }

  // Fetch user's case queue on component mount only
  useEffect(() => {
    if (isSignedIn && user) {
      // Only fetch on component mount
      fetchUserCaseQueue()
    }
  }, [isSignedIn, user, fetchUserCaseQueue]) // Dependencies properly declared

  // Add an effect to maintain pagination stability
  useEffect(() => {
    // Only check for inconsistency if not actively changing pages
    if (!isPageChanging && currentPage !== lastSetPageRef.current && !isAdvocateSearchLoading) {
      console.log(
        `Page inconsistency detected: state=${currentPage}, ref=${lastSetPageRef.current}, restoring...`
      )
      // Instead of directly setting currentPage, use our safe method
      safeSetCurrentPage(lastSetPageRef.current)
    }
    // We no longer need the else branch as safeSetCurrentPage already updates the ref
  }, [currentPage, isAdvocateSearchLoading, isPageChanging])

  // Add this function before the return statement, alongside other fetch functions
  const fetchCaseTypes = async () => {
    if (selectedStateId && selectedDistrictId && selectedCourtComplexId) {
      setLoadingCaseTypes(true)
      setCaseTypeError(null)

      try {
        const apiUrl = API_BASE_URL

        // Find the selected objects to get their org IDs
        const selectedState = states.find((state) => state.stateid === selectedStateId)
        const selectedDistrict = districts.find(
          (district) => district.districtid === selectedDistrictId
        )
        const selectedComplex = courtComplexes.find(
          (complex) => complex.courtcomplexid === selectedCourtComplexId
        )

        // Only proceed if we can find all the required objects
        if (!selectedState || !selectedDistrict || !selectedComplex) {
          setCaseTypeError('Could not find selected court information')
          setLoadingCaseTypes(false)
          return
        }

        // Build the query parameters using org IDs
        const params = new URLSearchParams({
          state_id: selectedState.org_state_id.toString(),
          district_id: selectedDistrict.org_district_id.toString(),
          court_complex_id: selectedComplex.org_courtcomplex_id.toString()
        })

        console.log('Fetching case types with params:', Object.fromEntries(params.entries()))

        // Make the API call
        const response = await axios.get(
          `${apiUrl}/district-court-track/case-types/criteria?${params.toString()}`
        )

        if (response.data && response.data.case_types) {
          console.log('API response received with', response.data.case_types.length, 'case types')
          console.log('First few case types:', response.data.case_types.slice(0, 3))

          setCaseTypes(response.data.case_types)
          // Transform to react-select options
          setCaseTypeOptions(
            response.data.case_types.map((caseType: CaseType) => ({
              value: caseType.casetypeid,
              label: caseType.casetype
            }))
          )
        } else {
          setCaseTypeError('Invalid response format')
        }
      } catch (error) {
        console.error('Error fetching case types:', error)
        setCaseTypeError('Failed to fetch case types. Please try again.')
      } finally {
        setLoadingCaseTypes(false)
      }
    } else {
      // Clear case types when required parameters are not selected
      setCaseTypes([])
      setCaseTypeOptions([])
    }
  }

  // Add the effect to fetch case types when activeTab is 'case' and dependencies change
  useEffect(() => {
    if (activeTab === 'case') {
      fetchCaseTypes()
    }
  }, [
    activeTab,
    selectedStateId,
    selectedDistrictId,
    selectedCourtComplexId,
    selectedCourtEstablishmentId
  ])

  // Add a handler for case type selection
  const handleCaseTypeChange = (option: SelectOption | null) => {
    const caseTypeId = option ? option.value : null
    setSelectedCaseTypeId(caseTypeId)
  }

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

  // Update the handleAdvocateSearch function to conditionally reset page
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

    if (!advocateCaseStatus) {
      setAdvocateSearchError('Please select a case status')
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
    setAdvocateSearchAttempted(true)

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

      // Save previous results before updating
      prevSearchResultsRef.current = advocateSearchResults.case_details

      // Deduplicate results based on cnr_no before setting state
      if (results && results.case_details && Array.isArray(results.case_details)) {
        const uniqueCases = deduplicateCases(results.case_details)

        // Update with deduplicated results
        setAdvocateSearchResults({
          ...results,
          case_details: uniqueCases
        })
      } else {
        // If no case details or invalid format, set as is
        setAdvocateSearchResults(results)
      }

      // Only reset to first page if we have different results AND this is a new search (not a page change)
      const areResultsDifferent =
        JSON.stringify(results.case_details) !== JSON.stringify(prevSearchResultsRef.current)

      // Instead, just clear selections but keep the page
      if (areResultsDifferent) {
        console.log('New search results detected, but maintaining current page')
        setSelectedCases([]) // Clear selected cases
        setSelectAll(false) // Reset select all checkbox
      }
    } catch (error) {
      console.error('Error during advocate search:', error)
      setAdvocateSearchError('Failed to fetch data. Please try again.')
    } finally {
      setIsAdvocateSearchLoading(false)

      // Fetch the user's case queue after search completes
      // to ensure we have the latest queue status for any cases in the results
      if (isSignedIn && user) {
        fetchUserCaseQueue()
      }
    }
  }

  // Function to deduplicate cases based on CNR number
  const deduplicateCases = (cases: CaseDetail[]): CaseDetail[] => {
    const uniqueCasesMap = new Map<string, CaseDetail>()

    // Keep only the first occurrence of each CNR number
    cases.forEach((caseItem) => {
      if (!uniqueCasesMap.has(caseItem.cnr_no)) {
        uniqueCasesMap.set(caseItem.cnr_no, caseItem)
      }
    })

    return Array.from(uniqueCasesMap.values())
  }

  // Add function to call the API to add cases to the queue
  const addCasesToQueue = async (cnrNumbers: string[]) => {
    if (!user) {
      setAddCaseError('User not authenticated. Please log in and try again.')
      return
    }

    if (cnrNumbers.length === 0) {
      setAddCaseError('No cases selected to add.')
      return
    }

    setIsAddingCase(true)
    setAddCaseError(null)
    setAddCaseSuccess(null)

    try {
      // Use the current advocate name from the search
      const apiUrl = API_BASE_URL
      console.log('API URL for adding cases:', `${apiUrl}/district-court-track/cnr-queue/add`)

      const response = await axios.post(
        `${apiUrl}/district-court-track/cnr-queue/add`,
        {
          cnr_numbers: cnrNumbers,
          user_id: user.id,
          case_details: {
            source: 'advocate_search',
            advocate_name: advocateName
          }
        },
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      )

      console.log('Cases added to queue:', response.data)

      // Set success message based on number of cases added
      if (cnrNumbers.length === 1) {
        setAddCaseSuccess('Case successfully added to the queue.')
      } else {
        setAddCaseSuccess(`${cnrNumbers.length} cases successfully added to the queue.`)
      }

      // Clear selections after successful addition
      setSelectedCases([])
      setSelectAll(false)

      // Fetch user's case queue immediately after adding cases
      fetchUserCaseQueue()

      // Auto-hide success message after 5 seconds
      setTimeout(() => {
        setAddCaseSuccess(null)
      }, 5000)

      return response.data
    } catch (error) {
      console.error('Error adding cases to queue:', error)
      // More detailed error logging
      if (axios.isAxiosError(error)) {
        console.error('API Error details:', {
          status: error.response?.status,
          data: error.response?.data,
          message: error.message
        })
      }
      setAddCaseError('Failed to add cases to the queue. Please try again.')
      return null
    } finally {
      setIsAddingCase(false)
    }
  }

  const handleAddSelectedCases = async () => {
    if (selectedCases.length === 0) {
      setAddCaseError('Please select at least one case to add.')
      return
    }

    await addCasesToQueue(selectedCases)
  }

  const handleAddCase = async (cnrNo: string) => {
    await addCasesToQueue([cnrNo])
  }

  // Add helper functions for case selection and pagination
  const toggleCaseSelection = (cnrNo: string) => {
    // Skip cases that are already in the queue
    if (isCaseInQueue(cnrNo)) {
      return
    }

    setSelectedCases((prev) =>
      prev.includes(cnrNo) ? prev.filter((id) => id !== cnrNo) : [...prev, cnrNo]
    )
  }

  const handleSelectAllChange = () => {
    const newSelectAll = !selectAll
    setSelectAll(newSelectAll)

    if (newSelectAll) {
      // Only select cases that are not already in the queue
      const selectableCases = paginatedCases
        .filter((caseItem) => !isCaseInQueue(caseItem.cnr_no))
        .map((caseItem) => caseItem.cnr_no)

      setSelectedCases(selectableCases)
    } else {
      setSelectedCases([])
    }
  }

  // Only modify these functions when needed
  const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setItemsPerPage(Number(e.target.value))
    // Only reset page if not actively changing pages
    if (!isPageChanging) {
      setCurrentPage(1)
    }
  }

  // Ensure the pagination calculations are performed correctly
  const deduplicated_case_details = deduplicateCases(advocateSearchResults.case_details)
  const totalPages = Math.ceil(deduplicated_case_details.length / itemsPerPage)

  // Calculate based on current page - this needs to update whenever currentPage changes
  const indexOfLastCase = currentPage * itemsPerPage
  const indexOfFirstCase = indexOfLastCase - itemsPerPage

  // Create a fresh slice of deduplicated data
  const paginatedCases = (() => {
    // Log for debugging
    if (advocateSearchResults.case_details.length !== deduplicated_case_details.length) {
      console.log(
        `Found and removed ${
          advocateSearchResults.case_details.length - deduplicated_case_details.length
        } duplicate cases`
      )
    }

    // Then slice for the current page
    return deduplicated_case_details.slice(indexOfFirstCase, indexOfLastCase)
  })()

  // Helper function to handle different types of line breaks
  const renderWithLineBreaks = (text: string) => {
    // Handle both actual newlines and the literal string '\n'
    // First replace the literal '\n' with actual newlines if present
    const normalizedText = text.replace(/\\n/g, '\n')

    // Then split by actual newlines and render with <br> tags
    return normalizedText.split('\n').map((line, i, arr) => (
      <React.Fragment key={i}>
        {line}
        {i < arr.length - 1 && <br />}
      </React.Fragment>
    ))
  }

  // Create pagination display numbers
  const generatePageNumbers = () => {
    const maxPagesToShow = 7
    const numbers: (number | string)[] = []

    if (totalPages <= maxPagesToShow) {
      // Show all pages if there are few enough
      for (let i = 1; i <= totalPages; i++) {
        numbers.push(i)
      }
    } else {
      // Always show first page
      numbers.push(1)

      // Calculate start and end page numbers to show around current page
      let startPage = Math.max(2, currentPage - 1)
      let endPage = Math.min(totalPages - 1, currentPage + 1)

      // Adjust if current page is near beginning or end
      if (currentPage <= 3) {
        endPage = 4
      } else if (currentPage >= totalPages - 2) {
        startPage = totalPages - 3
      }

      // Add ellipsis after first page if needed
      if (startPage > 2) {
        numbers.push('ellipsis-start')
      }

      // Add pages around current page
      for (let i = startPage; i <= endPage; i++) {
        numbers.push(i)
      }

      // Add ellipsis before last page if needed
      if (endPage < totalPages - 1) {
        numbers.push('ellipsis-end')
      }

      // Always show last page
      if (totalPages > 1) {
        numbers.push(totalPages)
      }
    }

    return numbers
  }

  // Helper to get a formatted status text
  const getFormattedStatus = (cnrNo: string): string => {
    const status = getCaseQueueStatus(cnrNo)
    return status ? status.charAt(0).toUpperCase() + status.slice(1) : 'In Queue'
  }

  // Create a simple Pagination component that manages its own state
  const PaginationComponent = () => {
    // Update local page and propagate to main component
    const onPageChange = (page: number) => {
      changePage(page)
    }

    // Generate page buttons based on current configuration
    const pageButtons = generatePageNumbers().map((page, index) => {
      if (page === 'ellipsis-start' || page === 'ellipsis-end') {
        return (
          <span
            key={`ellipsis-${index}`}
            className="relative inline-flex items-center border-r-0 px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300"
          >
            &hellip;
          </span>
        )
      }

      const pageNum = Number(page)
      return (
        <button
          key={`page-${pageNum}`}
          onClick={() => onPageChange(pageNum)}
          className={`relative inline-flex items-center border-r-0 px-4 py-2 text-sm font-medium ${
            currentPage === pageNum
              ? 'bg-blue-600 text-white border-blue-600 z-10'
              : 'text-gray-900 border-gray-300 hover:bg-gray-100'
          } border`}
        >
          {pageNum}
        </button>
      )
    })

    return (
      <div className="flex items-center justify-between px-4 py-3 sm:px-6 mt-4">
        <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-gray-700">
              Showing <span className="font-medium">{indexOfFirstCase + 1}</span> to{' '}
              <span className="font-medium">
                {Math.min(indexOfLastCase, deduplicated_case_details.length)}
              </span>{' '}
              of <span className="font-medium">{deduplicated_case_details.length}</span> results
            </p>
          </div>
          <div>
            <nav className="isolate inline-flex" aria-label="Pagination">
              <button
                onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`relative inline-flex items-center border-r-0 px-2 py-2 ${
                  currentPage === 1
                    ? 'text-gray-300 cursor-not-allowed'
                    : 'text-gray-500 hover:bg-gray-100'
                } border border-gray-300`}
              >
                <span className="sr-only">Previous</span>
                <svg
                  className="h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {pageButtons}

              <button
                onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`relative inline-flex items-center px-2 py-2 ${
                  currentPage === totalPages
                    ? 'text-gray-300 cursor-not-allowed'
                    : 'text-gray-500 hover:bg-gray-100'
                } border border-gray-300`}
              >
                <span className="sr-only">Next</span>
                <svg
                  className="h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </nav>
          </div>
        </div>

        {/* Mobile pagination */}
        <div className="flex flex-1 justify-between sm:hidden">
          <button
            onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium ${
              currentPage === 1
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            Previous
          </button>
          <button
            onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium ${
              currentPage === totalPages
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            Next
          </button>
        </div>
      </div>
    )
  }

  // Add a function to fetch cases by case number
  const fetchCasesByCaseNumber = async () => {
    if (!selectedStateId || !selectedDistrictId || !selectedCourtComplexId || !selectedCaseTypeId) {
      setCaseNumberSearchError('Please select all required fields')
      return
    }

    if (!caseNumber) {
      setCaseNumberSearchError('Please enter a case number')
      return
    }

    if (!caseYear) {
      setCaseNumberSearchError('Please enter a case year')
      return
    }

    setIsCaseNumberSearchLoading(true)
    setCaseNumberSearchError(null)
    setCaseNumberSearchAttempted(true)

    try {
      const apiUrl = API_BASE_URL

      // Find selected objects to get org IDs
      const selectedState = states.find((state) => state.stateid === selectedStateId)
      const selectedDistrict = districts.find(
        (district) => district.districtid === selectedDistrictId
      )
      const selectedComplex = courtComplexes.find(
        (complex) => complex.courtcomplexid === selectedCourtComplexId
      )
      const selectedCaseType = caseTypes.find((type) => type.casetypeid === selectedCaseTypeId)

      if (!selectedState || !selectedDistrict || !selectedComplex || !selectedCaseType) {
        setCaseNumberSearchError('Could not find selected court information')
        setIsCaseNumberSearchLoading(false)
        return
      }

      console.log('Fetching cases with case number:', caseNumber, 'year:', caseYear)

      const response = await axios.post(
        `${apiUrl}/district-court-track/fetch-by-case-number`,
        {
          case_type: selectedCaseType.org_casetype_id,
          case_no: caseNumber,
          rgyear: caseYear,
          state_code: selectedState.org_state_id.toString(),
          dist_code: selectedDistrict.org_district_id.toString(),
          court_complex_code: selectedComplex.org_courtcomplex_id.toString(),
          est_code: null // Not passing establishment code as per requirement
        },
        {
          headers: {
            'Content-Type': 'application/json',
            accept: 'application/json'
          }
        }
      )

      console.log('Case number search response:', response.data)

      if (response.data) {
        setCaseNumberSearchResults(response.data)
        // Clear selections
        setSelectedCaseListItems([])
        setSelectAllCaseList(false)
      } else {
        setCaseNumberSearchError('No results found')
      }
    } catch (error) {
      console.error('Error fetching cases by case number:', error)
      // More detailed error logging
      if (axios.isAxiosError(error)) {
        console.error('Case number search error details:', {
          status: error.response?.status,
          data: error.response?.data,
          message: error.message
        })
      }
      setCaseNumberSearchError('Failed to fetch cases. Please try again.')
    } finally {
      setIsCaseNumberSearchLoading(false)

      // Fetch the user's case queue to ensure we have the latest status
      if (isSignedIn && user) {
        fetchUserCaseQueue()
      }
    }
  }

  // Add helper functions for case list selection
  const toggleCaseListItemSelection = (cnrNo: string) => {
    // Skip cases that are already in the queue
    if (isCaseInQueue(cnrNo)) {
      return
    }

    setSelectedCaseListItems((prev) =>
      prev.includes(cnrNo) ? prev.filter((id) => id !== cnrNo) : [...prev, cnrNo]
    )
  }

  const handleSelectAllCaseListChange = () => {
    const newSelectAll = !selectAllCaseList
    setSelectAllCaseList(newSelectAll)

    if (newSelectAll) {
      // Only select cases that are not already in the queue
      const selectableCases = caseNumberSearchResults.case_list
        .filter((caseItem) => !isCaseInQueue(caseItem.cnr_number))
        .map((caseItem) => caseItem.cnr_number)

      setSelectedCaseListItems(selectableCases)
    } else {
      setSelectedCaseListItems([])
    }
  }

  const handleAddSelectedCaseListItems = async () => {
    if (selectedCaseListItems.length === 0) {
      setAddCaseError('Please select at least one case to add.')
      return
    }

    await addCasesToQueue(selectedCaseListItems)
  }

  const handleAddCaseFromList = async (cnrNo: string) => {
    await addCasesToQueue([cnrNo])
  }

  // Now update the UI for the case tab
  {
    activeTab === 'case' && (
      <div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Case Type <span className="text-red-500">*</span>
            </label>
            <div>
              {loadingCaseTypes ? (
                <div className="flex items-center justify-center h-10 w-full border border-gray-300 rounded-md bg-gray-50">
                  <span className="text-sm text-gray-500">Loading case types...</span>
                </div>
              ) : caseTypeError ? (
                <div className="flex items-center justify-center h-10 w-full border border-red-300 rounded-md bg-red-50">
                  <span className="text-sm text-red-500">{caseTypeError}</span>
                </div>
              ) : (
                <Select
                  options={caseTypeOptions}
                  onChange={handleCaseTypeChange}
                  value={
                    caseTypeOptions.find((option) => option.value === selectedCaseTypeId) || null
                  }
                  placeholder="Select case type"
                  isClearable
                  isSearchable
                  isDisabled={!selectedStateId || !selectedDistrictId || !selectedCourtComplexId}
                  styles={customSelectStyles}
                  className="text-sm"
                />
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Case Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={caseNumber}
              onChange={(e) => setCaseNumber(e.target.value)}
              className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter Case Number"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Year <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={caseYear}
              onChange={(e) => setCaseYear(e.target.value)}
              className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter Year"
            />
          </div>
          <div className="col-span-3">
            {caseNumberSearchError && (
              <div className="text-red-500 mb-4">{caseNumberSearchError}</div>
            )}
            <button
              onClick={fetchCasesByCaseNumber}
              className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-md"
              disabled={isCaseNumberSearchLoading || !selectedCaseTypeId}
            >
              {isCaseNumberSearchLoading ? 'Searching...' : 'Submit'}
            </button>
          </div>
        </div>

        {/* Case Number Search Results Section - Similar to Advocate Results */}
        {caseNumberSearchResults.case_list && caseNumberSearchResults.case_list.length > 0 ? (
          <div className="mt-8">
            {/* Summary Information */}
            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  {caseNumberSearchResults.total_establishments && (
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">
                        Total Number of Establishments in Court Complex:
                      </span>{' '}
                      {caseNumberSearchResults.total_establishments}
                    </p>
                  )}
                  {caseNumberSearchResults.total_cases && (
                    <p className="text-sm font-medium">
                      <span className="font-medium">Total number of cases:</span>{' '}
                      {caseNumberSearchResults.total_cases}
                    </p>
                  )}
                </div>

                {/* Add Case Success and Error Messages */}
                <div className="flex-1 mx-4">
                  {addCaseSuccess && (
                    <div className="text-sm text-green-600 font-medium bg-green-50 py-1 px-3 rounded border border-green-200">
                      ✓ {addCaseSuccess}
                    </div>
                  )}
                  {addCaseError && (
                    <div className="text-sm text-red-600 font-medium bg-red-50 py-1 px-3 rounded border border-red-200">
                      ✗ {addCaseError}
                    </div>
                  )}
                </div>

                {selectedCaseListItems.length > 0 && (
                  <button
                    type="button"
                    onClick={handleAddSelectedCaseListItems}
                    disabled={isAddingCase}
                    className={`px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                      isAddingCase ? 'opacity-70 cursor-not-allowed' : ''
                    }`}
                  >
                    {isAddingCase ? (
                      <>
                        <span className="inline-block mr-2 h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                        Adding...
                      </>
                    ) : (
                      `Add Selected Cases (${selectedCaseListItems.length})`
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Controls */}
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">Search Results</h3>
            </div>

            {/* Table */}
            <div className="overflow-hidden border border-gray-200 rounded-lg">
              <div className="overflow-x-auto" style={{ maxHeight: '500px' }}>
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="px-3 py-3 text-left">
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            checked={selectAllCaseList}
                            onChange={handleSelectAllCaseListChange}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                        </div>
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        #
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Case Type/Number/Year
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Petitioner Name versus Respondent Name
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Court Name
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {caseNumberSearchResults.case_list.map(
                      (caseItem: CaseListItem, _index: number) => (
                        <tr key={caseItem.cnr_number} className="hover:bg-gray-50">
                          <td className="px-3 py-3 whitespace-nowrap">
                            <div className="flex items-center">
                              {isCaseInQueue(caseItem.cnr_number) ? (
                                <span className="text-xs text-gray-500 italic">In Queue</span>
                              ) : (
                                <input
                                  type="checkbox"
                                  checked={selectedCaseListItems.includes(caseItem.cnr_number)}
                                  onChange={() => toggleCaseListItemSelection(caseItem.cnr_number)}
                                  className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                />
                              )}
                            </div>
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                            {caseItem.sr_no}
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                            {caseItem.case_number_type_year || '-'}
                          </td>
                          <td className="px-3 py-3 text-sm text-gray-500">
                            {caseItem.petitioner_vs_respondent ? (
                              <div>{renderWithLineBreaks(caseItem.petitioner_vs_respondent)}</div>
                            ) : (
                              '-'
                            )}
                          </td>
                          <td className="px-3 py-3 text-sm text-gray-500">
                            {caseItem.court_name ? (
                              <div>{renderWithLineBreaks(caseItem.court_name)}</div>
                            ) : (
                              '-'
                            )}
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap text-right text-sm font-medium">
                            {isCaseInQueue(caseItem.cnr_number) ? (
                              <span
                                className={`inline-flex items-center px-3 py-1 rounded text-xs ${
                                  getCaseQueueStatus(caseItem.cnr_number) === 'pending'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : getCaseQueueStatus(caseItem.cnr_number) === 'completed'
                                    ? 'bg-green-100 text-green-800'
                                    : getCaseQueueStatus(caseItem.cnr_number) === 'failed'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-blue-100 text-blue-800' // processing
                                }`}
                              >
                                {getCaseQueueStatus(caseItem.cnr_number) === 'pending' && (
                                  <svg
                                    className="h-3 w-3 mr-1 text-yellow-500"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                  </svg>
                                )}
                                {getCaseQueueStatus(caseItem.cnr_number) === 'completed' && (
                                  <svg
                                    className="h-3 w-3 mr-1 text-green-500"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M5 13l4 4L19 7"
                                    />
                                  </svg>
                                )}
                                {getCaseQueueStatus(caseItem.cnr_number) === 'failed' && (
                                  <svg
                                    className="h-3 w-3 mr-1 text-red-500"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M6 18L18 6M6 6l12 12"
                                    />
                                  </svg>
                                )}
                                {getCaseQueueStatus(caseItem.cnr_number) === 'processing' && (
                                  <svg
                                    className="h-3 w-3 mr-1 text-blue-500 animate-spin"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                    />
                                  </svg>
                                )}
                                {getFormattedStatus(caseItem.cnr_number)}
                              </span>
                            ) : (
                              <button
                                onClick={() => handleAddCaseFromList(caseItem.cnr_number)}
                                className="text-white bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-xs"
                                disabled={
                                  isAddingCase ||
                                  selectedCaseListItems.includes(caseItem.cnr_number)
                                }
                              >
                                {isAddingCase &&
                                selectedCaseListItems.length === 1 &&
                                selectedCaseListItems[0] === caseItem.cnr_number ? (
                                  <span className="inline-flex items-center">
                                    <span className="h-3 w-3 mr-1 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                                    Adding...
                                  </span>
                                ) : selectedCaseListItems.includes(caseItem.cnr_number) ? (
                                  <span className="inline-flex items-center">
                                    <span className="mr-1">✓</span> Selected
                                  </span>
                                ) : (
                                  'Add Case'
                                )}
                              </button>
                            )}
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          /* Show this when API call completes but no cases are found */
          !isCaseNumberSearchLoading &&
          caseNumberSearchResults.case_list !== undefined &&
          !caseNumberSearchError &&
          caseNumberSearchAttempted && (
            <div className="mt-8 p-6 bg-gray-50 rounded-lg text-center">
              <div className="flex flex-col items-center justify-center">
                <div className="text-gray-400 mb-3">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-12 w-12"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-700 mb-1">No Cases Found</h3>
                <p className="text-gray-500 mb-4">
                  We couldn&apos;t find any cases matching your search criteria. Please try with
                  different parameters.
                </p>
                <div className="text-sm text-gray-600 bg-white p-3 rounded-md border border-gray-200 w-full max-w-lg">
                  <div className="font-medium mb-1">Search tips:</div>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Check if the case number is entered correctly</li>
                    <li>Verify the case year</li>
                    <li>Make sure you&apos;ve selected the correct case type</li>
                    <li>Try searching in different court complexes</li>
                  </ul>
                </div>
              </div>
            </div>
          )
        )}

        {/* Loading spinner */}
        {isCaseNumberSearchLoading && (
          <div className="flex justify-center mt-8">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
          </div>
        )}
      </div>
    )
  }

  // Add the handlePartyNameSearch function before the return statement
  const handlePartyNameSearch = async (e: FormEvent) => {
    e.preventDefault()

    if (!selectedStateId || !selectedDistrictId || !selectedCourtComplexId) {
      setPartyNameSearchError('Please select state, district and court complex')
      return
    }

    if (!partyName) {
      setPartyNameSearchError('Please enter party name')
      return
    }

    if (!partyNameCaseStatus) {
      setPartyNameSearchError('Please select a case status')
      return
    }

    // Find the selected state, district, and court complex
    const selectedState = states.find((state) => state.stateid === selectedStateId)
    const selectedDist = districts.find((dist) => dist.districtid === selectedDistrictId)
    const selectedComplex = courtComplexes.find(
      (complex) => complex.courtcomplexid === selectedCourtComplexId
    )

    if (!selectedState || !selectedDist || !selectedComplex) {
      setPartyNameSearchError('Invalid selection. Please try again.')
      return
    }

    setIsPartyNameSearchLoading(true)
    setPartyNameSearchError(null)
    setPartyNameSearchAttempted(true)

    try {
      // Use safe property access and provide fallbacks
      const stateCode = selectedState.org_state_id?.toString() || ''
      const distCode = selectedDist.org_district_id?.toString() || ''
      const courtComplexCode = selectedComplex.org_courtcomplex_id?.toString() || ''
      // Check if court establishment is selected
      const estCode = selectedCourtEstablishmentId
        ? courtEstablishments
            .find((est) => est.courtestablishmentid === selectedCourtEstablishmentId)
            ?.org_courtestablishment_id?.toString() || null
        : null

      // Just use the selected case status directly, including "Both"
      const data = {
        petres_name: partyName,
        rgyearP: partyNameYear,
        case_status: partyNameCaseStatus,
        state_code: stateCode,
        dist_code: distCode,
        court_complex_code: courtComplexCode,
        est_code: estCode
      }

      console.log('Sending data to API for party name search:', data)

      const results = await fetchCasesByPartyName(data)
      console.log('Party name search API results:', results)

      if (results) {
        setPartyNameSearchResults(results)
        // Clear selections
        setSelectedPartyNameCaseItems([])
        setSelectAllPartyNameCases(false)
        // Reset pagination
        setPartyNamePage(1)
      } else {
        setPartyNameSearchError('No results found')
      }
    } catch (error) {
      console.error('Error during party name search:', error)
      setPartyNameSearchError('Failed to fetch data. Please try again.')
    } finally {
      setIsPartyNameSearchLoading(false)

      // Fetch the user's case queue after search completes
      if (isSignedIn && user) {
        fetchUserCaseQueue()
      }
    }
  }

  // Add helper functions for party name case list selection
  const togglePartyNameCaseSelection = (cnrNo: string) => {
    // Skip cases that are already in the queue
    if (isCaseInQueue(cnrNo)) {
      return
    }

    setSelectedPartyNameCaseItems((prev) =>
      prev.includes(cnrNo) ? prev.filter((id) => id !== cnrNo) : [...prev, cnrNo]
    )
  }

  const handleSelectAllPartyNameCases = () => {
    if (selectAllPartyNameCases) {
      // Unselect all
      setSelectedPartyNameCaseItems([])
      setSelectAllPartyNameCases(false)
    } else {
      // Select all that are not already in queue
      const availableCases = partyNameSearchResults.case_list
        .filter((caseItem) => !isCaseInQueue(caseItem.cnr_number))
        .map((caseItem) => caseItem.cnr_number)
      setSelectedPartyNameCaseItems(availableCases)
      setSelectAllPartyNameCases(true)
    }
  }

  const handleAddSelectedPartyNameCases = async () => {
    if (selectedPartyNameCaseItems.length > 0) {
      await addCasesToQueue(selectedPartyNameCaseItems)
      setSelectedPartyNameCaseItems([])
      setSelectAllPartyNameCases(false)
    }
  }

  const handleAddPartyNameCase = async (cnrNo: string) => {
    await addCasesToQueue([cnrNo])
  }

  const handlePartyNameItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPartyNameItemsPerPage(Number(e.target.value))
    setPartyNamePage(1) // Reset to first page when changing items per page
  }

  const handlePartyNamePageChange = (page: number) => {
    setPartyNamePage(page)
  }

  // Create a deduplication function to remove duplicate case list items based on cnr_number
  const deduplicatePartyNameCases = (cases: CaseListItem[]): CaseListItem[] => {
    const uniqueCasesMap = new Map<string, CaseListItem>()

    // Keep only the first occurrence of each CNR number
    cases.forEach((caseItem) => {
      if (!uniqueCasesMap.has(caseItem.cnr_number)) {
        uniqueCasesMap.set(caseItem.cnr_number, caseItem)
      }
    })

    return Array.from(uniqueCasesMap.values())
  }

  // Create a deduplicated version of the case list
  const deduplicated_party_name_cases = partyNameSearchResults.case_list
    ? deduplicatePartyNameCases(partyNameSearchResults.case_list)
    : []

  // Party name search pagination calculations
  const partyNameTotalPages = Math.ceil(
    (deduplicated_party_name_cases.length || 0) / partyNameItemsPerPage
  )
  const partyNameStartIndex = (partyNamePage - 1) * partyNameItemsPerPage
  const partyNameEndIndex = partyNameStartIndex + partyNameItemsPerPage

  // Use the deduplicated list for pagination
  const paginatedPartyNameCases = deduplicated_party_name_cases.slice(
    partyNameStartIndex,
    partyNameEndIndex
  )

  // Party Name Search Pagination Component
  const PartyNamePaginationComponent = () => {
    const onPageChange = (page: number) => {
      handlePartyNamePageChange(page)
    }

    return (
      <div className="mt-4 flex items-center justify-between">
        <div></div>

        {partyNameTotalPages > 1 && (
          <nav className="flex justify-center flex-grow">
            <ul className="flex items-center space-x-1">
              <li>
                <button
                  onClick={() => onPageChange(Math.max(1, partyNamePage - 1))}
                  disabled={partyNamePage === 1}
                  className={`px-3 py-1 rounded-md ${
                    partyNamePage === 1
                      ? 'text-gray-400 cursor-not-allowed'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  &laquo;
                </button>
              </li>

              {/* Generate page numbers */}
              {Array.from({ length: partyNameTotalPages }, (_, i) => i + 1)
                .filter(
                  (pageNum) =>
                    pageNum === 1 ||
                    pageNum === partyNameTotalPages ||
                    Math.abs(pageNum - partyNamePage) <= 1
                )
                .map((pageNum, idx, array) => {
                  // Add ellipsis
                  const showEllipsisBefore =
                    idx > 0 && array[idx - 1] !== pageNum - 1 && array[idx - 1] !== pageNum
                  const showEllipsisAfter =
                    idx < array.length - 1 &&
                    array[idx + 1] !== pageNum + 1 &&
                    array[idx + 1] !== pageNum

                  return (
                    <React.Fragment key={pageNum}>
                      {showEllipsisBefore && <li className="px-3 py-1 text-gray-500">...</li>}

                      <li>
                        <button
                          onClick={() => onPageChange(pageNum)}
                          className={`px-3 py-1 rounded-md ${
                            pageNum === partyNamePage
                              ? 'bg-blue-600 text-white'
                              : 'text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      </li>

                      {showEllipsisAfter && <li className="px-3 py-1 text-gray-500">...</li>}
                    </React.Fragment>
                  )
                })}

              <li>
                <button
                  onClick={() => onPageChange(Math.min(partyNameTotalPages, partyNamePage + 1))}
                  disabled={partyNamePage === partyNameTotalPages}
                  className={`px-3 py-1 rounded-md ${
                    partyNamePage === partyNameTotalPages
                      ? 'text-gray-400 cursor-not-allowed'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  &raquo;
                </button>
              </li>
            </ul>
          </nav>
        )}

        <div className="text-sm text-gray-600">
          {deduplicated_party_name_cases.length > 0
            ? `Showing ${partyNameStartIndex + 1} to ${Math.min(
                partyNameEndIndex,
                deduplicated_party_name_cases.length
              )} of ${deduplicated_party_name_cases.length} entries`
            : 'No entries to show'}
        </div>
      </div>
    )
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
                  <div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Case Type <span className="text-red-500">*</span>
                        </label>
                        <div>
                          {loadingCaseTypes ? (
                            <div className="flex items-center justify-center h-10 w-full border border-gray-300 rounded-md bg-gray-50">
                              <span className="text-sm text-gray-500">Loading case types...</span>
                            </div>
                          ) : caseTypeError ? (
                            <div className="flex items-center justify-center h-10 w-full border border-red-300 rounded-md bg-red-50">
                              <span className="text-sm text-red-500">{caseTypeError}</span>
                            </div>
                          ) : (
                            <Select
                              options={caseTypeOptions}
                              onChange={handleCaseTypeChange}
                              value={
                                caseTypeOptions.find(
                                  (option) => option.value === selectedCaseTypeId
                                ) || null
                              }
                              placeholder="Select case type"
                              isClearable
                              isSearchable
                              isDisabled={
                                !selectedStateId || !selectedDistrictId || !selectedCourtComplexId
                              }
                              styles={customSelectStyles}
                              className="text-sm"
                            />
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Case Number <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={caseNumber}
                          onChange={(e) => setCaseNumber(e.target.value)}
                          className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Enter Case Number"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Year <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={caseYear}
                          onChange={(e) => setCaseYear(e.target.value)}
                          className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Enter Year"
                        />
                      </div>
                      <div className="col-span-3">
                        {caseNumberSearchError && (
                          <div className="text-red-500 mb-4">{caseNumberSearchError}</div>
                        )}
                        <button
                          onClick={fetchCasesByCaseNumber}
                          className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-md"
                          disabled={isCaseNumberSearchLoading || !selectedCaseTypeId}
                        >
                          {isCaseNumberSearchLoading ? 'Searching...' : 'Submit'}
                        </button>
                      </div>
                    </div>

                    {/* Case Number Search Results Section - Similar to Advocate Results */}
                    {caseNumberSearchResults.case_list &&
                    caseNumberSearchResults.case_list.length > 0 ? (
                      <div className="mt-8">
                        {/* Summary Information */}
                        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                            <div>
                              {caseNumberSearchResults.total_establishments && (
                                <p className="text-sm text-gray-600">
                                  <span className="font-medium">
                                    Total Number of Establishments in Court Complex:
                                  </span>{' '}
                                  {caseNumberSearchResults.total_establishments}
                                </p>
                              )}
                              {caseNumberSearchResults.total_cases && (
                                <p className="text-sm font-medium">
                                  <span className="font-medium">Total number of cases:</span>{' '}
                                  {caseNumberSearchResults.total_cases}
                                </p>
                              )}
                            </div>

                            {/* Add Case Success and Error Messages */}
                            <div className="flex-1 mx-4">
                              {addCaseSuccess && (
                                <div className="text-sm text-green-600 font-medium bg-green-50 py-1 px-3 rounded border border-green-200">
                                  ✓ {addCaseSuccess}
                                </div>
                              )}
                              {addCaseError && (
                                <div className="text-sm text-red-600 font-medium bg-red-50 py-1 px-3 rounded border border-red-200">
                                  ✗ {addCaseError}
                                </div>
                              )}
                            </div>

                            {selectedCaseListItems.length > 0 && (
                              <button
                                type="button"
                                onClick={handleAddSelectedCaseListItems}
                                disabled={isAddingCase}
                                className={`px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                                  isAddingCase ? 'opacity-70 cursor-not-allowed' : ''
                                }`}
                              >
                                {isAddingCase ? (
                                  <>
                                    <span className="inline-block mr-2 h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                                    Adding...
                                  </>
                                ) : (
                                  `Add Selected Cases (${selectedCaseListItems.length})`
                                )}
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Controls */}
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-lg font-medium">Search Results</h3>
                        </div>

                        {/* Table */}
                        <div className="overflow-hidden border border-gray-200 rounded-lg">
                          <div className="overflow-x-auto" style={{ maxHeight: '500px' }}>
                            <table className="min-w-full divide-y divide-gray-200">
                              <thead className="bg-gray-50 sticky top-0">
                                <tr>
                                  <th className="px-3 py-3 text-left">
                                    <div className="flex items-center">
                                      <input
                                        type="checkbox"
                                        checked={selectAllCaseList}
                                        onChange={handleSelectAllCaseListChange}
                                        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                      />
                                    </div>
                                  </th>
                                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    #
                                  </th>
                                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Case Type/Number/Year
                                  </th>
                                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Petitioner Name versus Respondent Name
                                  </th>
                                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Court Name
                                  </th>
                                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                {caseNumberSearchResults.case_list.map(
                                  (caseItem: CaseListItem, _index: number) => (
                                    <tr key={caseItem.cnr_number} className="hover:bg-gray-50">
                                      <td className="px-3 py-3 whitespace-nowrap">
                                        <div className="flex items-center">
                                          {isCaseInQueue(caseItem.cnr_number) ? (
                                            <span className="text-xs text-gray-500 italic">
                                              In Queue
                                            </span>
                                          ) : (
                                            <input
                                              type="checkbox"
                                              checked={selectedCaseListItems.includes(
                                                caseItem.cnr_number
                                              )}
                                              onChange={() =>
                                                toggleCaseListItemSelection(caseItem.cnr_number)
                                              }
                                              className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                            />
                                          )}
                                        </div>
                                      </td>
                                      <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                                        {caseItem.sr_no}
                                      </td>
                                      <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                                        {caseItem.case_number_type_year || '-'}
                                      </td>
                                      <td className="px-3 py-3 text-sm text-gray-500">
                                        {caseItem.petitioner_vs_respondent ? (
                                          <div>
                                            {renderWithLineBreaks(
                                              caseItem.petitioner_vs_respondent
                                            )}
                                          </div>
                                        ) : (
                                          '-'
                                        )}
                                      </td>
                                      <td className="px-3 py-3 text-sm text-gray-500">
                                        {caseItem.court_name ? (
                                          <div>{renderWithLineBreaks(caseItem.court_name)}</div>
                                        ) : (
                                          '-'
                                        )}
                                      </td>
                                      <td className="px-3 py-3 whitespace-nowrap text-right text-sm font-medium">
                                        {isCaseInQueue(caseItem.cnr_number) ? (
                                          <span
                                            className={`inline-flex items-center px-3 py-1 rounded text-xs ${
                                              getCaseQueueStatus(caseItem.cnr_number) === 'pending'
                                                ? 'bg-yellow-100 text-yellow-800'
                                                : getCaseQueueStatus(caseItem.cnr_number) ===
                                                  'completed'
                                                ? 'bg-green-100 text-green-800'
                                                : getCaseQueueStatus(caseItem.cnr_number) ===
                                                  'failed'
                                                ? 'bg-red-100 text-red-800'
                                                : 'bg-blue-100 text-blue-800' // processing
                                            }`}
                                          >
                                            {getCaseQueueStatus(caseItem.cnr_number) ===
                                              'pending' && (
                                              <svg
                                                className="h-3 w-3 mr-1 text-yellow-500"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                              >
                                                <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  strokeWidth={2}
                                                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                                />
                                              </svg>
                                            )}
                                            {getCaseQueueStatus(caseItem.cnr_number) ===
                                              'completed' && (
                                              <svg
                                                className="h-3 w-3 mr-1 text-green-500"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                              >
                                                <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  strokeWidth={2}
                                                  d="M5 13l4 4L19 7"
                                                />
                                              </svg>
                                            )}
                                            {getCaseQueueStatus(caseItem.cnr_number) ===
                                              'failed' && (
                                              <svg
                                                className="h-3 w-3 mr-1 text-red-500"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                              >
                                                <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  strokeWidth={2}
                                                  d="M6 18L18 6M6 6l12 12"
                                                />
                                              </svg>
                                            )}
                                            {getCaseQueueStatus(caseItem.cnr_number) ===
                                              'processing' && (
                                              <svg
                                                className="h-3 w-3 mr-1 text-blue-500 animate-spin"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                              >
                                                <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  strokeWidth={2}
                                                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                                />
                                              </svg>
                                            )}
                                            {getFormattedStatus(caseItem.cnr_number)}
                                          </span>
                                        ) : (
                                          <button
                                            onClick={() =>
                                              handleAddCaseFromList(caseItem.cnr_number)
                                            }
                                            className="text-white bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-xs"
                                            disabled={
                                              isAddingCase ||
                                              selectedCaseListItems.includes(caseItem.cnr_number)
                                            }
                                          >
                                            {isAddingCase &&
                                            selectedCaseListItems.length === 1 &&
                                            selectedCaseListItems[0] === caseItem.cnr_number ? (
                                              <span className="inline-flex items-center">
                                                <span className="h-3 w-3 mr-1 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                                                Adding...
                                              </span>
                                            ) : selectedCaseListItems.includes(
                                                caseItem.cnr_number
                                              ) ? (
                                              <span className="inline-flex items-center">
                                                <span className="mr-1">✓</span> Selected
                                              </span>
                                            ) : (
                                              'Add Case'
                                            )}
                                          </button>
                                        )}
                                      </td>
                                    </tr>
                                  )
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* Show this when API call completes but no cases are found */
                      !isCaseNumberSearchLoading &&
                      caseNumberSearchResults.case_list !== undefined &&
                      !caseNumberSearchError &&
                      caseNumberSearchAttempted && (
                        <div className="mt-8 p-6 bg-gray-50 rounded-lg text-center">
                          <div className="flex flex-col items-center justify-center">
                            <div className="text-gray-400 mb-3">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-12 w-12"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={1.5}
                                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                            </div>
                            <h3 className="text-lg font-medium text-gray-700 mb-1">
                              No Cases Found
                            </h3>
                            <p className="text-gray-500 mb-4">
                              We couldn&apos;t find any cases matching your search criteria. Please
                              try with different parameters.
                            </p>
                            <div className="text-sm text-gray-600 bg-white p-3 rounded-md border border-gray-200 w-full max-w-lg">
                              <div className="font-medium mb-1">Search tips:</div>
                              <ul className="list-disc list-inside space-y-1">
                                <li>Check if the case number is entered correctly</li>
                                <li>Verify the case year</li>
                                <li>Make sure you&apos;ve selected the correct case type</li>
                                <li>Try searching in different court complexes</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      )
                    )}

                    {/* Loading spinner */}
                    {isCaseNumberSearchLoading && (
                      <div className="flex justify-center mt-8">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'party' && (
                  <form onSubmit={handlePartyNameSearch} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Party Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={partyName}
                          onChange={(e) => setPartyName(e.target.value)}
                          className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Enter Party Name"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Year <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={partyNameYear}
                          onChange={(e) => setPartyNameYear(e.target.value)}
                          className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Enter Year"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Case Status <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={partyNameCaseStatus}
                          onChange={(e) => setPartyNameCaseStatus(e.target.value)}
                          className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md"
                          required
                        >
                          <option value="" disabled>
                            Select Status
                          </option>
                          <option value="Pending">Pending</option>
                          <option value="Disposed">Disposed</option>
                          <option value="Both">Both</option>
                        </select>
                      </div>
                      <div className="col-span-3">
                        {partyNameSearchError && (
                          <div className="text-red-500 mb-4">{partyNameSearchError}</div>
                        )}
                        <button
                          type="submit"
                          className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-md"
                          disabled={isPartyNameSearchLoading}
                        >
                          {isPartyNameSearchLoading ? 'Searching...' : 'Submit'}
                        </button>
                      </div>
                    </div>

                    {/* Party Name Search Results Section */}
                    {partyNameSearchResults.case_list &&
                    partyNameSearchResults.case_list.length > 0 ? (
                      <div className="mt-8">
                        {/* Summary Information */}
                        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden mb-6">
                          <div className="p-4 border-b border-gray-200">
                            <div className="flex flex-wrap justify-between items-center gap-3">
                              <div>
                                <h3 className="text-lg font-medium text-gray-900">
                                  Search Results
                                </h3>
                                <div className="mt-1">
                                  {partyNameSearchResults.total_establishments && (
                                    <p className="text-sm text-gray-600">
                                      <span className="font-medium">Court Establishments:</span>{' '}
                                      {partyNameSearchResults.total_establishments}
                                    </p>
                                  )}
                                  {partyNameSearchResults.total_cases && (
                                    <p className="text-sm text-gray-600">
                                      <span className="font-medium">Total Cases:</span>{' '}
                                      {partyNameSearchResults.total_cases}
                                    </p>
                                  )}
                                </div>
                              </div>

                              {/* Add Case Success and Error Messages */}
                              <div className="flex-1 mx-4">
                                {addCaseSuccess && (
                                  <div className="text-sm text-green-600 font-medium bg-green-50 py-1 px-3 rounded border border-green-200">
                                    ✓ {addCaseSuccess}
                                  </div>
                                )}
                                {addCaseError && (
                                  <div className="text-sm text-red-600 font-medium bg-red-50 py-1 px-3 rounded border border-red-200">
                                    ✗ {addCaseError}
                                  </div>
                                )}
                              </div>

                              {selectedPartyNameCaseItems.length > 0 && (
                                <button
                                  type="button"
                                  onClick={handleAddSelectedPartyNameCases}
                                  disabled={isAddingCase}
                                  className={`px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                                    isAddingCase ? 'opacity-70 cursor-not-allowed' : ''
                                  }`}
                                >
                                  {isAddingCase ? (
                                    <>
                                      <span className="inline-block mr-2 h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                                      Adding...
                                    </>
                                  ) : (
                                    `Add Selected Cases (${selectedPartyNameCaseItems.length})`
                                  )}
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Controls */}
                          <div className="flex justify-between items-center p-4 border-b border-gray-200">
                            <h3 className="text-sm font-medium">Search Results</h3>
                            <div className="flex items-center space-x-2">
                              <label
                                htmlFor="partyNameItemsPerPage"
                                className="text-sm text-gray-600"
                              >
                                Show:
                              </label>
                              <select
                                id="partyNameItemsPerPage"
                                value={partyNameItemsPerPage}
                                onChange={handlePartyNameItemsPerPageChange}
                                className="text-sm border-gray-300 rounded-md shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                              >
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                              </select>
                            </div>
                          </div>

                          {/* Table */}
                          <div className="overflow-hidden border-gray-200">
                            <div className="overflow-x-auto" style={{ maxHeight: '500px' }}>
                              <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50 sticky top-0">
                                  <tr>
                                    <th className="px-3 py-3 text-left">
                                      <div className="flex items-center">
                                        <input
                                          type="checkbox"
                                          checked={selectAllPartyNameCases}
                                          onChange={handleSelectAllPartyNameCases}
                                          className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                        />
                                      </div>
                                    </th>
                                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                      #
                                    </th>
                                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                      Case Number
                                    </th>
                                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                      Petitioner
                                    </th>
                                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                      Respondent
                                    </th>
                                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                      Actions
                                    </th>
                                  </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                  {paginatedPartyNameCases.map(
                                    (caseItem: CaseListItem, _index: number) => (
                                      <tr key={caseItem.cnr_number} className="hover:bg-gray-50">
                                        <td className="px-3 py-3 whitespace-nowrap">
                                          <div className="flex items-center">
                                            {isCaseInQueue(caseItem.cnr_number) ? (
                                              <span className="text-xs text-gray-500 italic">
                                                In Queue
                                              </span>
                                            ) : (
                                              <input
                                                type="checkbox"
                                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                                checked={selectedPartyNameCaseItems.includes(
                                                  caseItem.cnr_number
                                                )}
                                                onChange={() =>
                                                  togglePartyNameCaseSelection(caseItem.cnr_number)
                                                }
                                              />
                                            )}
                                          </div>
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                                          {caseItem.sr_no}
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">
                                          {caseItem.case_number_type_year}
                                        </td>
                                        <td className="px-3 py-3 text-sm text-gray-500">
                                          {caseItem.petitioner}
                                        </td>
                                        <td className="px-3 py-3 text-sm text-gray-500">
                                          {caseItem.respondent}
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap text-sm font-medium">
                                          {isCaseInQueue(caseItem.cnr_number) ? (
                                            <span
                                              className={`inline-flex items-center px-3 py-1 rounded text-xs ${
                                                getCaseQueueStatus(caseItem.cnr_number) ===
                                                'pending'
                                                  ? 'bg-yellow-100 text-yellow-800'
                                                  : getCaseQueueStatus(caseItem.cnr_number) ===
                                                    'completed'
                                                  ? 'bg-green-100 text-green-800'
                                                  : getCaseQueueStatus(caseItem.cnr_number) ===
                                                    'failed'
                                                  ? 'bg-red-100 text-red-800'
                                                  : 'bg-blue-100 text-blue-800' // processing
                                              }`}
                                            >
                                              {getCaseQueueStatus(caseItem.cnr_number) ===
                                                'pending' && (
                                                <svg
                                                  className="h-3 w-3 mr-1 text-yellow-500"
                                                  fill="none"
                                                  viewBox="0 0 24 24"
                                                  stroke="currentColor"
                                                >
                                                  <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                                  />
                                                </svg>
                                              )}
                                              {getCaseQueueStatus(caseItem.cnr_number) ===
                                                'completed' && (
                                                <svg
                                                  className="h-3 w-3 mr-1 text-green-500"
                                                  fill="none"
                                                  viewBox="0 0 24 24"
                                                  stroke="currentColor"
                                                >
                                                  <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M5 13l4 4L19 7"
                                                  />
                                                </svg>
                                              )}
                                              {getCaseQueueStatus(caseItem.cnr_number) ===
                                                'failed' && (
                                                <svg
                                                  className="h-3 w-3 mr-1 text-red-500"
                                                  fill="none"
                                                  viewBox="0 0 24 24"
                                                  stroke="currentColor"
                                                >
                                                  <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M6 18L18 6M6 6l12 12"
                                                  />
                                                </svg>
                                              )}
                                              {getCaseQueueStatus(caseItem.cnr_number) ===
                                                'processing' && (
                                                <svg
                                                  className="h-3 w-3 mr-1 text-blue-500 animate-spin"
                                                  fill="none"
                                                  viewBox="0 0 24 24"
                                                  stroke="currentColor"
                                                >
                                                  <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                                  />
                                                </svg>
                                              )}
                                              {getFormattedStatus(caseItem.cnr_number)}
                                            </span>
                                          ) : (
                                            <button
                                              onClick={() =>
                                                handleAddPartyNameCase(caseItem.cnr_number)
                                              }
                                              className="text-white bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-xs"
                                              disabled={
                                                isAddingCase ||
                                                selectedPartyNameCaseItems.includes(
                                                  caseItem.cnr_number
                                                )
                                              }
                                            >
                                              {isAddingCase &&
                                              selectedPartyNameCaseItems.length === 1 &&
                                              selectedPartyNameCaseItems[0] ===
                                                caseItem.cnr_number ? (
                                                <span className="inline-flex items-center">
                                                  <span className="h-3 w-3 mr-1 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                                                  Adding...
                                                </span>
                                              ) : selectedPartyNameCaseItems.includes(
                                                  caseItem.cnr_number
                                                ) ? (
                                                <span className="inline-flex items-center">
                                                  <span className="mr-1">✓</span> Selected
                                                </span>
                                              ) : (
                                                'Add Case'
                                              )}
                                            </button>
                                          )}
                                        </td>
                                      </tr>
                                    )
                                  )}
                                </tbody>
                              </table>
                            </div>
                          </div>

                          {/* Pagination Footer */}
                          <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
                            <div className="flex items-center justify-between">
                              <div className="text-sm text-gray-700">
                                Showing {partyNameStartIndex + 1} to{' '}
                                {Math.min(partyNameEndIndex, deduplicated_party_name_cases.length)}{' '}
                                of {deduplicated_party_name_cases.length} results
                              </div>
                              {partyNameTotalPages > 1 && <PartyNamePaginationComponent />}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* Show this when API call completes but no cases are found */
                      !isPartyNameSearchLoading &&
                      partyNameSearchResults.case_list !== undefined &&
                      !partyNameSearchError &&
                      partyNameSearchAttempted && (
                        <div className="mt-8 p-6 bg-gray-50 rounded-lg text-center">
                          <div className="flex flex-col items-center justify-center">
                            <div className="text-gray-400 mb-3">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-12 w-12"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={1.5}
                                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                            </div>
                            <h3 className="text-lg font-medium text-gray-700 mb-1">
                              No Cases Found
                            </h3>
                            <p className="text-gray-500 mb-4">
                              We couldn&apos;t find any cases for the specified party name. Please
                              try with different parameters.
                            </p>
                            <div className="text-sm text-gray-600 bg-white p-3 rounded-md border border-gray-200 w-full max-w-lg">
                              <div className="font-medium mb-1">Search tips:</div>
                              <ul className="list-disc list-inside space-y-1">
                                <li>Verify the party name spelling</li>
                                <li>Try using a different case status</li>
                                <li>Try searching for a partial name instead of the full name</li>
                                <li>Try searching for a different year</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      )
                    )}

                    {/* Loading spinner */}
                    {isPartyNameSearchLoading && (
                      <div className="flex justify-center mt-8">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
                      </div>
                    )}
                  </form>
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
                            : 'Advocate Name'}{' '}
                          <span className="text-red-500">*</span>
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
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Case Status <span className="text-red-500">*</span>
                        </label>
                        <select
                          className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md"
                          value={advocateCaseStatus}
                          onChange={(e) => setAdvocateCaseStatus(e.target.value)}
                          required
                        >
                          <option value="" disabled>
                            Select Status
                          </option>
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
                    {advocateSearchResults.case_details.length > 0 ? (
                      <div className="mt-8">
                        {/* Summary Information */}
                        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                            <div>
                              {advocateSearchResults.total_establishments && (
                                <p className="text-sm text-gray-600">
                                  <span className="font-medium">
                                    Total Number of Establishments in Court Complex:
                                  </span>{' '}
                                  {advocateSearchResults.total_establishments}
                                </p>
                              )}
                              {advocateSearchResults.total_cases && (
                                <p className="text-sm font-medium">
                                  <span className="font-medium">Total number of cases:</span>{' '}
                                  {advocateSearchResults.total_cases}
                                </p>
                              )}
                            </div>

                            {/* Add Case Success and Error Messages */}
                            <div className="flex-1 mx-4">
                              {addCaseSuccess && (
                                <div className="text-sm text-green-600 font-medium bg-green-50 py-1 px-3 rounded border border-green-200">
                                  ✓ {addCaseSuccess}
                                </div>
                              )}
                              {addCaseError && (
                                <div className="text-sm text-red-600 font-medium bg-red-50 py-1 px-3 rounded border border-red-200">
                                  ✗ {addCaseError}
                                </div>
                              )}
                            </div>

                            {selectedCases.length > 0 && (
                              <button
                                type="button"
                                onClick={handleAddSelectedCases}
                                disabled={isAddingCase}
                                className={`px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                                  isAddingCase ? 'opacity-70 cursor-not-allowed' : ''
                                }`}
                              >
                                {isAddingCase ? (
                                  <>
                                    <span className="inline-block mr-2 h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                                    Adding...
                                  </>
                                ) : (
                                  `Add Selected Cases (${selectedCases.length})`
                                )}
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Controls */}
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-lg font-medium">Search Results</h3>
                          <div className="flex items-center space-x-2">
                            <label htmlFor="itemsPerPage" className="text-sm text-gray-600">
                              Show:
                            </label>
                            <select
                              id="itemsPerPage"
                              value={itemsPerPage}
                              onChange={handleItemsPerPageChange}
                              className="text-sm border-gray-300 rounded-md shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                            >
                              <option value={5}>5</option>
                              <option value={10}>10</option>
                              <option value={25}>25</option>
                              <option value={50}>50</option>
                            </select>
                          </div>
                        </div>

                        {/* Table */}
                        <div className="overflow-hidden border border-gray-200 rounded-lg">
                          <div className="overflow-x-auto" style={{ maxHeight: '500px' }}>
                            <table className="min-w-full divide-y divide-gray-200">
                              <thead className="bg-gray-50 sticky top-0">
                                <tr>
                                  <th className="px-3 py-3 text-left">
                                    <div className="flex items-center">
                                      <input
                                        type="checkbox"
                                        checked={selectAll}
                                        onChange={handleSelectAllChange}
                                        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                      />
                                    </div>
                                  </th>
                                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    #
                                  </th>
                                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Case Type/Number/Year
                                  </th>
                                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Petitioner Name Vs Respondent Name
                                  </th>
                                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Advocate
                                  </th>
                                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    View
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                {paginatedCases.map((caseItem: CaseDetail, index: number) => (
                                  <tr key={caseItem.cnr_no} className="hover:bg-gray-50">
                                    <td className="px-3 py-3 whitespace-nowrap">
                                      <div className="flex items-center">
                                        {isCaseInQueue(caseItem.cnr_no) ? (
                                          <span className="text-xs text-gray-500 italic">
                                            In Queue
                                          </span>
                                        ) : (
                                          <input
                                            type="checkbox"
                                            checked={selectedCases.includes(caseItem.cnr_no)}
                                            onChange={() => toggleCaseSelection(caseItem.cnr_no)}
                                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                          />
                                        )}
                                      </div>
                                    </td>
                                    <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                                      {indexOfFirstCase + index + 1}
                                    </td>
                                    <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                                      {caseItem.case_type_number_year || '-'}
                                    </td>
                                    <td className="px-3 py-3 text-sm text-gray-500">
                                      {caseItem.parties ? (
                                        <div>{renderWithLineBreaks(caseItem.parties)}</div>
                                      ) : (
                                        '-'
                                      )}
                                    </td>
                                    <td className="px-3 py-3 text-sm text-gray-500">
                                      {caseItem.advocate ? (
                                        <div>{renderWithLineBreaks(caseItem.advocate)}</div>
                                      ) : (
                                        '-'
                                      )}
                                    </td>
                                    <td className="px-3 py-3 whitespace-nowrap text-right text-sm font-medium">
                                      {isCaseInQueue(caseItem.cnr_no) ? (
                                        <span
                                          className={`inline-flex items-center px-3 py-1 rounded text-xs ${
                                            getCaseQueueStatus(caseItem.cnr_no) === 'pending'
                                              ? 'bg-yellow-100 text-yellow-800'
                                              : getCaseQueueStatus(caseItem.cnr_no) === 'completed'
                                              ? 'bg-green-100 text-green-800'
                                              : getCaseQueueStatus(caseItem.cnr_no) === 'failed'
                                              ? 'bg-red-100 text-red-800'
                                              : 'bg-blue-100 text-blue-800' // processing
                                          }`}
                                        >
                                          {getCaseQueueStatus(caseItem.cnr_no) === 'pending' && (
                                            <svg
                                              className="h-3 w-3 mr-1 text-yellow-500"
                                              fill="none"
                                              viewBox="0 0 24 24"
                                              stroke="currentColor"
                                            >
                                              <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                              />
                                            </svg>
                                          )}
                                          {getCaseQueueStatus(caseItem.cnr_no) === 'completed' && (
                                            <svg
                                              className="h-3 w-3 mr-1 text-green-500"
                                              fill="none"
                                              viewBox="0 0 24 24"
                                              stroke="currentColor"
                                            >
                                              <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M5 13l4 4L19 7"
                                              />
                                            </svg>
                                          )}
                                          {getCaseQueueStatus(caseItem.cnr_no) === 'failed' && (
                                            <svg
                                              className="h-3 w-3 mr-1 text-red-500"
                                              fill="none"
                                              viewBox="0 0 24 24"
                                              stroke="currentColor"
                                            >
                                              <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M6 18L18 6M6 6l12 12"
                                              />
                                            </svg>
                                          )}
                                          {getCaseQueueStatus(caseItem.cnr_no) === 'processing' && (
                                            <svg
                                              className="h-3 w-3 mr-1 text-blue-500 animate-spin"
                                              fill="none"
                                              viewBox="0 0 24 24"
                                              stroke="currentColor"
                                            >
                                              <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                              />
                                            </svg>
                                          )}
                                          {getFormattedStatus(caseItem.cnr_no)}
                                        </span>
                                      ) : (
                                        <button
                                          onClick={() => handleAddCase(caseItem.cnr_no)}
                                          className="text-white bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-xs"
                                          disabled={
                                            isAddingCase || selectedCases.includes(caseItem.cnr_no)
                                          }
                                        >
                                          {isAddingCase &&
                                          selectedCases.length === 1 &&
                                          selectedCases[0] === caseItem.cnr_no ? (
                                            <span className="inline-flex items-center">
                                              <span className="h-3 w-3 mr-1 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                                              Adding...
                                            </span>
                                          ) : selectedCases.includes(caseItem.cnr_no) ? (
                                            <span className="inline-flex items-center">
                                              <span className="mr-1">✓</span> Selected
                                            </span>
                                          ) : (
                                            'Add Case'
                                          )}
                                        </button>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && <PaginationComponent />}
                      </div>
                    ) : (
                      /* Show this when API call completes but no advocate cases are found */
                      !isAdvocateSearchLoading &&
                      advocateSearchResults.case_details !== undefined &&
                      !advocateSearchError &&
                      advocateSearchAttempted && (
                        <div className="mt-8 p-6 bg-gray-50 rounded-lg text-center">
                          <div className="flex flex-col items-center justify-center">
                            <div className="text-gray-400 mb-3">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-12 w-12"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={1.5}
                                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                            </div>
                            <h3 className="text-lg font-medium text-gray-700 mb-1">
                              No Cases Found
                            </h3>
                            <p className="text-gray-500 mb-4">
                              We couldn&apos;t find any cases for the specified advocate. Please try
                              with different parameters.
                            </p>
                            <div className="text-sm text-gray-600 bg-white p-3 rounded-md border border-gray-200 w-full max-w-lg">
                              <div className="font-medium mb-1">Search tips:</div>
                              <ul className="list-disc list-inside space-y-1">
                                <li>Verify the advocate name spelling</li>
                                <li>Try using a different case status</li>
                                <li>
                                  Check if the advocate is registered in the selected court complex
                                </li>
                                <li>Try searching for a partial name instead of the full name</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      )
                    )}

                    {/* Loading spinner */}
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
