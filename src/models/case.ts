export interface CaseTemplate {
  id: number
  template_type: string
  case_description: string
}

// Case type information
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

// Case detail in search results
export interface CaseDetail {
  case_number: string
  case_type_number_year: string
  parties: string
  advocate: string
  cnr_no: string
}

// Case list item for search results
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

// Queue item for case tracking
export interface QueueItem {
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
