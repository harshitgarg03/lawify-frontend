import axios from 'axios'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getAPIBaseURL } from '@constants/env.constants'
import { createCnrStatusMap } from '@helpers/caseQueue'

import {
  AdvocateSearchParams,
  AdvocateSearchResponse,
  PartyNameSearchParams,
  CaseNumberSearchParams,
  CaseNumberSearchResponse,
  State,
  District,
  CourtComplex,
  CourtEstablishment,
  CaseType,
  QueueItem,
  UserCaseQueueStatusResponse,
  CnrSearchParams,
  CnrSearchResponse,
  CaseDetails,
  CaseBasicInfo
} from '@models/caseSearch'

const API_BASE_URL = getAPIBaseURL()

// Advocate Search API Functions
export const fetchCasesByAdvocateName = async (
  data: AdvocateSearchParams
): Promise<AdvocateSearchResponse> => {
  try {
    const response = await axios.post<AdvocateSearchResponse>(
      `${API_BASE_URL}/district-court-track/fetch-by-advocate-name`,
      data,
      {
        headers: {
          'Content-Type': 'application/json',
          accept: 'application/json'
        }
      }
    )
    return response.data
  } catch (error) {
    console.error('Error fetching cases by advocate name:', error)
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

export const useAdvocateSearch = (data: AdvocateSearchParams | null, enabled = false) => {
  return useQuery({
    queryKey: ['advocateSearch', data],
    queryFn: () => fetchCasesByAdvocateName(data as AdvocateSearchParams),
    enabled: !!data && enabled
  })
}

// Party Name Search API Functions
export const fetchCasesByPartyName = async (
  data: PartyNameSearchParams
): Promise<CaseNumberSearchResponse> => {
  try {
    const response = await axios.post<CaseNumberSearchResponse>(
      `${API_BASE_URL}/district-court-track/fetch-by-party-name`,
      data,
      {
        headers: {
          'Content-Type': 'application/json',
          accept: 'application/json'
        }
      }
    )
    return response.data
  } catch (error) {
    console.error('Error fetching cases by party name:', error)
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

export const usePartyNameSearch = (data: PartyNameSearchParams | null, enabled = false) => {
  return useQuery({
    queryKey: ['partyNameSearch', data],
    queryFn: () => fetchCasesByPartyName(data as PartyNameSearchParams),
    enabled: !!data && enabled
  })
}

// Case Number Search API Functions
export const fetchCasesByCaseNumber = async (
  data: CaseNumberSearchParams
): Promise<CaseNumberSearchResponse> => {
  try {
    const response = await axios.post<CaseNumberSearchResponse>(
      `${API_BASE_URL}/district-court-track/fetch-by-case-number`,
      {
        ...data,
        rgyear: data.case_year // API expects rgyear but we've standardized on case_year in our interface
      },
      {
        headers: {
          'Content-Type': 'application/json',
          accept: 'application/json'
        }
      }
    )
    return response.data
  } catch (error) {
    console.error('Error fetching cases by case number:', error)
    if (axios.isAxiosError(error)) {
      console.error('Case number search error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      })
    }
    throw error
  }
}

export const useCaseNumberSearch = (data: CaseNumberSearchParams | null, enabled = false) => {
  return useQuery({
    queryKey: ['caseNumberSearch', data],
    queryFn: () => fetchCasesByCaseNumber(data as CaseNumberSearchParams),
    enabled: !!data && enabled
  })
}

// States API Functions
export const fetchStates = async (activeOnly = true): Promise<State[]> => {
  try {
    const response = await axios.get<{ states: State[] }>(
      `${API_BASE_URL}/district-court-track/states?active_only=${activeOnly}`
    )
    return response.data.states || []
  } catch (error) {
    console.error('Error fetching states:', error)
    return []
  }
}

export const useStates = (activeOnly = true, courtType: string | null = null) => {
  return useQuery({
    queryKey: ['states', activeOnly],
    queryFn: () => fetchStates(activeOnly),
    enabled: courtType === 'District Courts'
  })
}

// Districts API Functions
export const fetchDistricts = async (stateId: number): Promise<District[]> => {
  try {
    const response = await axios.get<{ districts: District[] }>(
      `${API_BASE_URL}/district-court-track/districts/state/${stateId}`
    )
    return response.data.districts || []
  } catch (error) {
    console.error('Error fetching districts:', error)
    return []
  }
}

export const useDistricts = (stateId: number | null) => {
  return useQuery({
    queryKey: ['districts', stateId],
    queryFn: () => fetchDistricts(stateId as number),
    enabled: !!stateId
  })
}

// Court Complexes API Functions
export const fetchCourtComplexes = async (districtId: number): Promise<CourtComplex[]> => {
  try {
    const response = await axios.get<{ court_complexes: CourtComplex[] } | CourtComplex[]>(
      `${API_BASE_URL}/district-court-track/court-complexes/district/${districtId}?active_only=true`
    )

    // Handle different response formats
    if (response.data && Array.isArray(response.data)) {
      return response.data
    } else if (response?.data?.court_complexes) {
      return response.data.court_complexes
    }
    return []
  } catch (error) {
    console.error('Error fetching court complexes:', error)
    return []
  }
}

export const useCourtComplexes = (districtId: number | null) => {
  return useQuery({
    queryKey: ['courtComplexes', districtId],
    queryFn: () => fetchCourtComplexes(districtId as number),
    enabled: !!districtId
  })
}

// Court Establishments API Functions
export const fetchCourtEstablishments = async (
  complexOrgId: number
): Promise<CourtEstablishment[]> => {
  try {
    const response = await axios.get<
      { court_establishments: CourtEstablishment[] } | CourtEstablishment[]
    >(
      `${API_BASE_URL}/district-court-track/court-establishments/complex/${complexOrgId}?active_only=true`
    )

    // Handle different response formats
    if (response.data && Array.isArray(response.data)) {
      return response.data
    } else if (response?.data?.court_establishments) {
      return response.data.court_establishments
    }
    return []
  } catch (error) {
    console.error('Error fetching court establishments:', error)
    return []
  }
}

export const useCourtEstablishments = (complexOrgId: number | null, hasEstablishments = false) => {
  return useQuery({
    queryKey: ['courtEstablishments', complexOrgId],
    queryFn: () => fetchCourtEstablishments(complexOrgId as number),
    enabled: !!complexOrgId && hasEstablishments
  })
}

// Case Types API Functions
export const fetchCaseTypes = async (
  stateOrgId: number,
  districtOrgId: number,
  complexOrgId: number
): Promise<CaseType[]> => {
  try {
    const params = new URLSearchParams({
      state_id: stateOrgId.toString(),
      district_id: districtOrgId.toString(),
      court_complex_id: complexOrgId.toString()
    })

    const response = await axios.get<{ case_types: CaseType[] }>(
      `${API_BASE_URL}/district-court-track/case-types/criteria?${params.toString()}`
    )

    return response.data.case_types || []
  } catch (error) {
    console.error('Error fetching case types:', error)
    return []
  }
}

export const useCaseTypes = (
  stateOrgId: number | null,
  districtOrgId: number | null,
  complexOrgId: number | null,
  activeTab: string | null
) => {
  return useQuery({
    queryKey: ['caseTypes', stateOrgId, districtOrgId, complexOrgId],
    queryFn: () =>
      fetchCaseTypes(stateOrgId as number, districtOrgId as number, complexOrgId as number),
    enabled: !!stateOrgId && !!districtOrgId && !!complexOrgId && activeTab === 'case'
  })
}

// Case Queue API Functions
export const fetchUserCaseQueue = async (userId: number): Promise<QueueItem[]> => {
  try {
    const response = await axios.get<{ queue_items: QueueItem[] }>(
      `${API_BASE_URL}/cnr-queue/user/${userId}`
    )
    return response.data.queue_items || []
  } catch (error) {
    console.error('Error fetching user case queue:', error)
    return []
  }
}

export const useUserCaseQueue = (userId: number | null) => {
  return useQuery({
    queryKey: ['userCaseQueue', userId],
    queryFn: () => fetchUserCaseQueue(userId as number),
    enabled: !!userId
  })
}

// New API function: Fetch CNR Queue Status
/**
 * Fetches the status of CNR numbers in the user's queue
 * @param userId - The user ID to fetch the queue for
 * @returns A response containing queue items with CNR numbers and their statuses
 */
export const fetchUserCnrQueueStatus = async (
  userId: string
): Promise<UserCaseQueueStatusResponse> => {
  try {
    const response = await axios.get<{ queue_items: QueueItem[] }>(
      `${API_BASE_URL}/cnr-queue/user/${userId}`,
      {
        headers: {
          Accept: 'application/json, text/plain, */*',
          'Content-Type': 'application/json'
        }
      }
    )

    // Create a map of CNR numbers to statuses
    const cnrStatusMap = createCnrStatusMap(response.data.queue_items || [])

    return {
      queueItems: response.data.queue_items || [],
      cnrStatusMap
    }
  } catch (error) {
    console.error('Error fetching user CNR queue status:', error)
    if (axios.isAxiosError(error)) {
      console.error('API Error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      })
    }
    // Return empty results
    return {
      queueItems: [],
      cnrStatusMap: new Map<string, string>()
    }
  }
}

/**
 * React Query hook to fetch the user's CNR queue status
 * @param userId - The user ID to fetch the queue for
 * @returns A query result with the user's CNR queue status
 */
export const useUserCnrQueueStatus = (userId: string | null) => {
  return useQuery({
    queryKey: ['userCnrQueueStatus', userId],
    queryFn: () => fetchUserCnrQueueStatus(userId as string),
    enabled: !!userId,
    // Refresh data every 30 seconds (30000 ms) to keep the status up-to-date
    refetchInterval: 30000
  })
}

// Add Cases to Queue
interface CnrMapping {
  cnr_number: string
  case_number?: string
  court_type?: string
}

interface AddCasesToQueueParams {
  user_id: number | string
  cnr_mappings: CnrMapping[]
  case_details: {
    source: string
    advocate_name?: string
  }
}

export const addCasesToQueue = async (params: AddCasesToQueueParams) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/cnr-queue/add`, params, {
      headers: {
        'Content-Type': 'application/json',
        accept: 'application/json'
      }
    })
    return response.data
  } catch (error) {
    console.error('Error adding cases to queue:', error)
    if (axios.isAxiosError(error)) {
      console.error('API Error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      })
    }
    throw error
  }
}

export const useAddCasesToQueue = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (params: AddCasesToQueueParams) => addCasesToQueue(params),
    onSuccess: (_, variables) => {
      // Invalidate the user's case queue to refresh it after adding new cases
      queryClient.invalidateQueries({ queryKey: ['userCaseQueue', variables.user_id] })
      // Also invalidate the CNR queue status query
      queryClient.invalidateQueries({ queryKey: ['userCnrQueueStatus', variables.user_id] })
    }
  })
}

// CNR Search API Functions
export const fetchCaseByCnr = async (data: CnrSearchParams): Promise<CnrSearchResponse> => {
  try {
    const response = await axios.post<CnrSearchResponse>(
      `${API_BASE_URL}/district-court-track/basic-info-by-cnr`,
      data,
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        }
      }
    )
    return response.data
  } catch (error) {
    console.error('Error fetching case by CNR number:', error)
    if (axios.isAxiosError(error)) {
      console.error('CNR search error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      })
    }
    throw error
  }
}

export const useCnrSearch = (data: CnrSearchParams | null, enabled = false) => {
  return useQuery({
    queryKey: ['cnrSearch', data],
    queryFn: () => fetchCaseByCnr(data as CnrSearchParams),
    enabled: !!data && enabled
  })
}

// High Court API Functions
export const fetchHighCourtStates = async (activeOnly = true): Promise<State[]> => {
  try {
    console.log('Fetching high court states with activeOnly:', activeOnly)
    const response = await axios.get<{ states: State[] }>(
      `${API_BASE_URL}/high-court-track/states?active_only=${activeOnly}`
    )
    console.log('High court states response:', response.data)
    return response.data.states || []
  } catch (error) {
    console.error('Error fetching high court states:', error)
    return []
  }
}

export const useHighCourtStates = (activeOnly = true, courtType: string | null = null) => {
  console.log('useHighCourtStates called with courtType:', courtType)
  return useQuery({
    queryKey: ['highCourtStates', activeOnly],
    queryFn: () => fetchHighCourtStates(activeOnly),
    enabled: courtType === 'High Courts'
  })
}

export const fetchHighCourtBenches = async (stateId: number): Promise<District[]> => {
  try {
    console.log('Fetching high court benches with stateId:', stateId)
    const response = await axios.get<{ benches: District[] }>(
      `${API_BASE_URL}/high-court-track/benches?org_stateid=${stateId}`
    )
    console.log('High court benches response:', response.data)
    return response.data.benches || []
  } catch (error) {
    console.error('Error fetching high court benches:', error)
    return []
  }
}

export const useHighCourtBenches = (stateId: number | null) => {
  return useQuery({
    queryKey: ['highCourtBenches', stateId],
    queryFn: () => fetchHighCourtBenches(stateId as number),
    enabled: !!stateId
  })
}

// Case Details API Functions
export const fetchCaseDetails = async (cnrNumber: string): Promise<CaseDetails> => {
  try {
    const response = await axios.post<CaseDetails>(
      `${API_BASE_URL}/district-court-track/details-by-cnr`,
      { cnr_number: cnrNumber },
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        }
      }
    )
    return response.data
  } catch (error) {
    console.error('Error fetching case details:', error)
    if (axios.isAxiosError(error)) {
      console.error('Case details error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      })
    }
    throw error
  }
}

export const useCaseDetails = (cnrNumber: string | null) => {
  return useQuery({
    queryKey: ['caseDetails', cnrNumber],
    queryFn: () => fetchCaseDetails(cnrNumber as string),
    enabled: !!cnrNumber
  })
}

// Case Basic Info API Functions
export const fetchCaseBasicInfo = async (cnrNumber: string): Promise<CaseBasicInfo> => {
  try {
    const response = await axios.post<CaseBasicInfo>(
      `${API_BASE_URL}/district-court-track/basic-info-by-cnr`,
      { cnr_number: cnrNumber },
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        }
      }
    )
    return response.data
  } catch (error) {
    console.error('Error fetching case basic info:', error)
    if (axios.isAxiosError(error)) {
      console.error('Case basic info error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      })
    }
    throw error
  }
}

export const useCaseBasicInfo = (cnrNumber: string | null) => {
  return useQuery({
    queryKey: ['caseBasicInfo', cnrNumber],
    queryFn: () => fetchCaseBasicInfo(cnrNumber as string),
    enabled: !!cnrNumber
  })
}
