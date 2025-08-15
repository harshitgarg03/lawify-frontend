import { privateClient, ApiError } from './client'

export interface CaseData {
  id: number
  cnr_number: string
  court_type: string
  case_type: string
  registration_number: string
  registration_date: string
  case_stage: string
  filing_number: string
  parties: string
  advocate_names: string
  judge: string
  hearing_date: string
  purpose: string
  act_name: string
  section: string
  user_id: string
}

export interface CalendarApiResponse {
  success: boolean
  message: string
  total_cases: number
  cases: CaseData[]
}

export const getCasesByDate = async (date: string): Promise<CalendarApiResponse> => {
  console.log('🔍 getCasesByDate called with date:', date)
  try {
    const requestPayload = { hearing_date: date }
    console.log('📤 Sending request to /calendar/specific-date with payload:', requestPayload)

    const response = await privateClient.post<CalendarApiResponse>(
      '/calendar/specific-date',
      requestPayload
    )

    console.log('✅ API Response received:', response.data)
    return response.data
  } catch (error) {
    console.error('❌ API Error occurred:', error)

    if (error instanceof ApiError) {
      console.error('ApiError details:', {
        message: error.message,
        status: error.status,
        code: error.code
      })
      return {
        success: false,
        message: error.message,
        total_cases: 0,
        cases: []
      }
    } else {
      console.error('Unexpected error:', error)
      return {
        success: false,
        message: 'Failed to fetch cases',
        total_cases: 0,
        cases: []
      }
    }
  }
}

export const getCasesByDateRange = async (
  startDate: string,
  endDate: string
): Promise<CalendarApiResponse> => {
  console.log('🔍 getCasesByDateRange called with:', { startDate, endDate })
  try {
    const requestPayload = { start_date: startDate, end_date: endDate }
    console.log('📤 Sending request to /calendar/date-range with payload:', requestPayload)

    const response = await privateClient.post<CalendarApiResponse>(
      '/calendar/date-range',
      requestPayload
    )

    console.log('✅ API Response received:', response.data)
    return response.data
  } catch (error) {
    console.error('❌ API Error occurred:', error)

    if (error instanceof ApiError) {
      console.error('ApiError details:', {
        message: error.message,
        status: error.status,
        code: error.code
      })
      return {
        success: false,
        message: error.message,
        total_cases: 0,
        cases: []
      }
    } else {
      console.error('Unexpected error:', error)
      return {
        success: false,
        message: 'Failed to fetch cases',
        total_cases: 0,
        cases: []
      }
    }
  }
}

export interface YearlyStatisticsRequest {
  year: string
}

export interface CaseStagesSummary {
  Trials: number
  Disposed: number
}

export interface MonthlyBreakdown {
  total_cases: number
  case_stages: CaseStagesSummary
}

export interface YearlyStatisticsData {
  year: string
  user_total_cases: number
  case_stages_summary: CaseStagesSummary
  monthly_breakdown: Record<string, MonthlyBreakdown>
}

export interface YearlyStatisticsResponse {
  success: boolean
  message: string
  data: YearlyStatisticsData
}

export const getYearlyStatistics = async (year: string): Promise<YearlyStatisticsResponse> => {
  console.log('🔍 getYearlyStatistics called with year:', year)
  try {
    const requestPayload: YearlyStatisticsRequest = { year }
    console.log('📤 Sending request to /calendar/yearly-statistics with payload:', requestPayload)

    const response = await privateClient.post<YearlyStatisticsResponse>(
      '/calendar/yearly-statistics',
      requestPayload
    )

    console.log('✅ API Response received:', response.data)
    return response.data
  } catch (error) {
    console.error('❌ API Error occurred:', error)

    if (error instanceof ApiError) {
      console.error('ApiError details:', {
        message: error.message,
        status: error.status,
        code: error.code
      })
      return {
        success: false,
        message: error.message,
        data: {
          year,
          user_total_cases: 0,
          case_stages_summary: {
            Trials: 0,
            Disposed: 0
          },
          monthly_breakdown: {}
        }
      }
    } else {
      console.error('Unexpected error:', error)
      return {
        success: false,
        message: 'Failed to fetch yearly statistics',
        data: {
          year,
          user_total_cases: 0,
          case_stages_summary: {
            Trials: 0,
            Disposed: 0
          },
          monthly_breakdown: {}
        }
      }
    }
  }
}

export const formatDateForAPI = (date: Date): string => {
  const day = date.getDate().toString().padStart(2, '0')
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const year = date.getFullYear().toString()
  return `${day}-${month}-${year}`
}
