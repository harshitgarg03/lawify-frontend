/**
 * Interface for dropdown option objects
 */
export interface Option {
  value: string
  label: string
  enabled?: boolean
}

/**
 * Enum representing the different court forum types
 */
export enum CourtForum {
  DISTRICT_COURT = 'district-court',
  HIGH_COURT = 'high-court',
  SUPREME_COURT = 'supreme-court'
}

/**
 * Array of forum options for dropdowns
 */
export const FORUM_OPTIONS: Option[] = [
  { value: CourtForum.DISTRICT_COURT, label: 'District Court', enabled: true },
  { value: CourtForum.HIGH_COURT, label: 'High Court', enabled: false },
  { value: CourtForum.SUPREME_COURT, label: 'Supreme Court', enabled: false }
]
