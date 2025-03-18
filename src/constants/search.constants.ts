/**
 * Constants for search functionality
 */
import { CASE_STATUS } from './caseStatus.constants'

// Case status options for search dropdowns in capitalized format
export const SEARCH_CASE_STATUS = {
  PENDING: 'Pending',
  DISPOSED: 'Disposed',
  BOTH: 'Both'
}

// Mapping from API values to search display values
export const API_TO_SEARCH_CASE_STATUS = {
  [CASE_STATUS.PENDING]: SEARCH_CASE_STATUS.PENDING,
  [CASE_STATUS.DISPOSED]: SEARCH_CASE_STATUS.DISPOSED,
  [CASE_STATUS.BOTH]: SEARCH_CASE_STATUS.BOTH
}

// Mapping from search display values to API values
export const SEARCH_TO_API_CASE_STATUS = {
  [SEARCH_CASE_STATUS.PENDING]: CASE_STATUS.PENDING,
  [SEARCH_CASE_STATUS.DISPOSED]: CASE_STATUS.DISPOSED,
  [SEARCH_CASE_STATUS.BOTH]: CASE_STATUS.BOTH
}
