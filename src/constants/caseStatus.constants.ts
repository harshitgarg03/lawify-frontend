/**
 * Case status constants for use throughout the application
 */

// Case status values
export const CASE_STATUS = {
  PENDING: 'Pending',
  DISPOSED: 'Disposed',
  BOTH: 'Any Status' // Represents "Any Status"
}

// Case status labels
export const CASE_STATUS_LABELS = {
  [CASE_STATUS.PENDING]: 'Pending',
  [CASE_STATUS.DISPOSED]: 'Disposed',
  [CASE_STATUS.BOTH]: 'Any Status'
}

// Case status options for dropdowns
export const CASE_STATUS_OPTIONS = [
  { value: CASE_STATUS.BOTH, label: CASE_STATUS_LABELS[CASE_STATUS.BOTH] },
  { value: CASE_STATUS.PENDING, label: CASE_STATUS_LABELS[CASE_STATUS.PENDING] },
  { value: CASE_STATUS.DISPOSED, label: CASE_STATUS_LABELS[CASE_STATUS.DISPOSED] }
]

// Default case status
export const DEFAULT_CASE_STATUS = {
  value: CASE_STATUS.PENDING,
  label: CASE_STATUS_LABELS[CASE_STATUS.PENDING]
}
