// Types for court-related data

// State information
export interface State {
  stateid: number
  org_state_id: number
  state: string
  isactive: boolean
}

// District information
export interface District {
  districtid: number
  district: string
  org_district_id: string
  state_id: number
  isactive: boolean
}

// Court complex information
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

// Court establishment information
export interface CourtEstablishment {
  courtestablishmentid: number
  courtestablishment: string
  courtcomplex_id: number
  org_courtestablishment_id?: number
  isactive: boolean
}
