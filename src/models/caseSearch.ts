export interface State {
  stateid: number
  org_state_id: number
  state: string
  isactive: boolean
}

export interface District {
  districtid: number
  district: string
  org_district_id: string
  state_id: number
  isactive: boolean
}

export interface CourtComplex {
  courtcomplexid: number
  org_state_id: number
  org_district_id: number
  org_courtcomplex_id: number
  courtcomplex: string
  iscourtestablishmentexist: boolean
  isactive: boolean
  districtid: number
}

export interface CourtEstablishment {
  courtestablishmentid: number
  courtestablishment: string
  courtcomplex_id: number
  org_courtestablishment_id?: number
  isactive: boolean
}

export interface SelectOption {
  value: number
  label: string
}

export interface CaseType {
  casetypeid: number
  org_state_id: number
  org_district_id: number
  org_courtcomplex_id: number
  org_courtestablishment_id: number
  org_casetype_id: string
  casetype: string
  isactive: boolean
}

export interface CaseDetail {
  case_number: string
  case_type_number_year: string
  parties: string
  advocate: string
  cnr_no: string
}

export interface AdvocateSearchResponse {
  total_establishments?: string
  total_cases?: string
  case_details: CaseDetail[]
}

export interface QueueItem {
  id: number
  cnr_number: string
  user_id: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  added_at: string
  processed_at: string | null
  error_message: string | null
  advocate_names: string[]
}

/**
 * Response from the user CNR queue status API
 */
export interface UserCaseQueueStatusResponse {
  queueItems: QueueItem[]
  cnrStatusMap: Map<string, string>
}

export interface CaseListItem {
  sr_no: string
  court_name: string
  case_number_type_year: string
  petitioner: string
  respondent: string
  petitioner_vs_respondent: string
  cnr_number: string
  est_id: string
}

export interface CaseNumberSearchResponse {
  total_establishments?: string | null
  total_cases?: string | null
  case_list: CaseListItem[]
  error: string | null
}

export interface AdvocateSearchParams {
  radAdvt: string
  advocateName: string
  caseStatus: string
  caseListDate: string
  stateCode: string
  distCode: string
  courtComplexCode: string
}

export interface PartyNameSearchParams {
  petres_name: string
  rgyearP: string
  case_status: string
  state_code: string
  dist_code: string
  court_complex_code: string
  est_code: string | null
}

export interface CaseNumberSearchParams {
  state_code: string
  dist_code: string
  court_complex_code: string
  est_code: string
  case_type: string
  case_no: string
  case_year: string
}

export interface CnrSearchParams {
  cnr_number: string
}

export interface Petitioner {
  Petitioner: string
}

export interface Respondent {
  Respondent: string
}

export interface CnrSearchResponse {
  'Case Type': string
  'Filing Number': string
  'Filing Date': string
  'Registration Number': string
  'Registration Date': string
  'CNR Number': string
  'Case Stage': string
  'Petitioner/Applicant Details': Petitioner[]
  'Respondent/Defendant Details': Respondent[]
}

// NEW SCHEMA - To be used for fetching comprehensive case details
export interface BasicInformation {
  uuid?: string
  case_type: string
  filing_number: string
  filing_date: string
  registration_number: string
  registration_date: string
  case_stage: string
  case_name: string
}

export interface QueueInformation {
  added_at: string
  processed_at: string | null
  status: 'pending' | 'processing' | 'completed' | 'failed'
  error_message?: string | null
}

export interface Party {
  uuid?: string
  party_name: string
  advocate_name: string
}

export interface PartyInformation {
  petitioners: Party[]
  respondents: Party[]
}

export interface ActAndSection {
  uuid?: string
  act_name: string
  section: string
}

export interface Order {
  uuid?: string
  order_date: string
  order_details: string
  order_number: string
  file_url?: string
  is_downloaded: boolean
  download_error?: string
}

export interface CaseHistory {
  uuid?: string
  judge: string
  business_date: string
  hearing_date: string
  purpose: string
  notes?: string
}

export interface CaseTransfer {
  uuid?: string
  id?: number
  registration_number: string | null
  transfer_date: string | null
  from_court: string | null
  to_court: string | null
}

export interface CaseDetailsData {
  cnr_number: string
  case_name?: string
  basic_information: BasicInformation
  queue_information: QueueInformation
  party_information: PartyInformation
  acts_and_sections: ActAndSection[]
  orders: Order[]
  history: CaseHistory[]
  transfers: CaseTransfer[]
}

export interface CaseDetailsResponse {
  message: string
  success: boolean
  data: CaseDetailsData
}
