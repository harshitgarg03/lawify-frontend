import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createCnrStatusMap } from '@helpers/caseQueue'
import { privateClient, publicClient } from './client'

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
  CaseDetailsResponse
} from '@models/caseSearch'

// Manual Refetch Interfaces
export interface ManualRefetchParams {
  cnr_number: string
  operation_type: 'update'
  court_type: 'districtcourt'
  case_number: string
  case_details: Record<string, any>
  court_code: number
  state_code: number
  court_complex_code: number
}

export interface ManualRefetchResponse {
  success: boolean
  message: string
  queue_item?: {
    cnr_number: string
    user_id: string
    status: string
    added_at: string
    processed_at?: string
  }
}

// Advocate Search API Functions
export const fetchCasesByAdvocateName = async (
  data: AdvocateSearchParams
): Promise<AdvocateSearchResponse> => {
  try {
    const response = await publicClient.post<AdvocateSearchResponse>(
      '/district-court-track/fetch-by-advocate-name',
      data
    )
    return response.data
  } catch (error) {
    console.error('Error fetching cases by advocate name:', error)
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
    const response = await publicClient.post<CaseNumberSearchResponse>(
      '/district-court-track/fetch-by-party-name',
      data
    )
    return response.data
  } catch (error) {
    console.error('Error fetching cases by party name:', error)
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
    const response = await publicClient.post<CaseNumberSearchResponse>(
      '/district-court-track/fetch-by-case-number',
      {
        ...data,
        rgyear: data.case_year // API expects rgyear but we've standardized on case_year in our interface
      }
    )
    return response.data
  } catch (error) {
    console.error('Error fetching cases by case number:', error)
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
    const response = await publicClient.get<{ states: State[] }>(
      `/district-court-track/states?active_only=${activeOnly}`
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
    const response = await publicClient.get<{ districts: District[] }>(
      `/district-court-track/districts/state/${stateId}`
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
    const response = await publicClient.get<{ court_complexes: CourtComplex[] } | CourtComplex[]>(
      `/district-court-track/court-complexes/district/${districtId}?active_only=true`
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
    const response = await publicClient.get<
      { court_establishments: CourtEstablishment[] } | CourtEstablishment[]
    >(`/district-court-track/court-establishments/complex/${complexOrgId}?active_only=true`)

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

    const response = await publicClient.get<{ case_types: CaseType[] }>(
      `/district-court-track/case-types/criteria?${params.toString()}`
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
export const fetchUserCaseQueue = async (): Promise<QueueItem[]> => {
  try {
    const response = await privateClient.get<{ queue_items: QueueItem[] }>(`/cnr-queue/user`)
    return response.data.queue_items || []
  } catch (error) {
    console.error('Error fetching user case queue:', error)
    return []
  }
}

export const useUserCaseQueue = (userId: string) => {
  return useQuery({
    queryKey: ['userCaseQueue', userId],
    queryFn: () => fetchUserCaseQueue(),
    enabled: !!userId
  })
}

// New API function: Fetch CNR Queue Status
/**
 * Fetches the status of CNR numbers in the user's queue
 * @returns A response containing queue items with CNR numbers and their statuses
 */
export const fetchUserCnrQueueStatus = async (): Promise<UserCaseQueueStatusResponse> => {
  try {
    const response = await privateClient.get<{ queue_items: QueueItem[] }>('/cnr-queue/user')

    // Create a map of CNR numbers to statuses
    const cnrStatusMap = createCnrStatusMap(response.data.queue_items || [])

    return {
      queueItems: response.data.queue_items || [],
      cnrStatusMap
    }
  } catch (error) {
    console.error('Error fetching user CNR queue status:', error)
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
export const useUserCnrQueueStatus = (userId: string) => {
  return useQuery({
    queryKey: ['userCnrQueueStatus', userId],
    queryFn: () => fetchUserCnrQueueStatus(),
    enabled: !!userId,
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
  cnr_mappings: CnrMapping[]
  case_details: {
    source: string
    advocate_name?: string
  }
}

export const addCasesToQueue = async (params: AddCasesToQueueParams) => {
  try {
    const response = await privateClient.post('/cnr-queue/add', params)
    return response.data
  } catch (error) {
    console.error('Error adding cases to queue:', error)
    throw error
  }
}

export const useAddCasesToQueue = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (params: AddCasesToQueueParams) => addCasesToQueue(params),
    onSuccess: () => {
      // Invalidate the user's case queue to refresh it after adding new cases
      queryClient.invalidateQueries({ queryKey: ['userCaseQueue'] })
      // Also invalidate the CNR queue status query
      queryClient.invalidateQueries({ queryKey: ['userCnrQueueStatus'] })
    }
  })
}

// CNR Search API Functions
export const fetchCaseByCnr = async (data: CnrSearchParams): Promise<CnrSearchResponse> => {
  try {
    const response = await publicClient.post<CnrSearchResponse>(
      '/district-court-track/basic-info-by-cnr',
      data
    )
    return response.data
  } catch (error) {
    console.error('Error fetching case by CNR number:', error)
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
    const response = await publicClient.get<{ states: State[] }>(
      `/high-court-track/states?active_only=${activeOnly}`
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
    const response = await publicClient.get<{ benches: District[] }>(
      `/high-court-track/benches?org_stateid=${stateId}`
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
export const fetchCaseDetails = async (cnrNumber: string): Promise<CaseDetailsResponse> => {
  try {
    const response = await privateClient.get<CaseDetailsResponse>(
      `/case-details/optimized/${cnrNumber}`
    )

    return response.data
  } catch (error) {
    console.error('Error fetching case details:', error)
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
export const fetchCaseBasicInfo = async (cnrNumber: string): Promise<CnrSearchResponse> => {
  try {
    const response = await publicClient.post<CnrSearchResponse>(
      '/district-court-track/basic-info-by-cnr',
      { cnr_number: cnrNumber }
    )
    return response.data
  } catch (error) {
    console.error('Error fetching case basic info:', error)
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

// Manual Refetch API Functions
export const manualRefetchCaseData = async (
  params: ManualRefetchParams
): Promise<ManualRefetchResponse> => {
  try {
    console.log('Making manual refetch API call:', params)
    const response = await privateClient.post<ManualRefetchResponse>(
      '/district-court-track/manual-refetch',
      params
    )
    console.log('Manual refetch API response:', response.data)
    return response.data
  } catch (error: any) {
    console.error('Error triggering manual refetch:', error)
    console.error('Error details:', {
      message: error?.message,
      response: error?.response?.data,
      status: error?.response?.status
    })
    throw error
  }
}

export const useManualRefetch = (options?: {
  onSuccess?: (data: ManualRefetchResponse) => void
  onError?: (error: any) => void
}) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (params: ManualRefetchParams) => manualRefetchCaseData(params),
    onSuccess: (data) => {
      console.log('Manual refetch successful:', data)
      // Invalidate case details to trigger refresh
      queryClient.invalidateQueries({ queryKey: ['caseDetails'] })
      // Invalidate user queue
      queryClient.invalidateQueries({ queryKey: ['userCaseQueue'] })
      
      // Call custom success handler if provided
      if (options?.onSuccess) {
        options.onSuccess(data)
      }
    },
    onError: (error) => {
      console.error('Manual refetch mutation error:', error)
      
      // Call custom error handler if provided
      if (options?.onError) {
        options.onError(error)
      }
    }
  })
}
