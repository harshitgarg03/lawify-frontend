// Types for search functionality

import { CaseDetail, CaseListItem } from './case'

// Generic select option for dropdown components
export interface SelectOption {
  value: number
  label: string
}

// Response structure for advocate name search
export interface AdvocateSearchResponse {
  total_establishments?: string
  total_cases?: string
  case_details: CaseDetail[]
}

// Response structure for case number search
export interface CaseNumberSearchResponse {
  total_establishments?: string | null
  total_cases?: string | null
  case_list: CaseListItem[]
  error: string | null
}

// Search parameters for advocate name search
export interface AdvocateSearchParams {
  radAdvt: string
  advocateName: string
  caseStatus: string
  caseListDate: string
  stateCode: string
  distCode: string
  courtComplexCode: string
}

// Search parameters for party name search
export interface PartyNameSearchParams {
  petres_name: string
  rgyearP: string
  case_status: string
  state_code: string
  dist_code: string
  court_complex_code: string
  est_code: string | null
}
