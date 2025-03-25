import React from 'react'
import DistrictCourtCaseSearch from './District/DistrictCourtCaseSearch'
import HighCourtCaseSearch from './HighCourt/HighCourtCaseSearch'
import SupremeCourtCaseSearch from './SupremeCourtCaseSearch'
import { CourtForum, Option } from '@models/forum'

interface CaseSearchProps {
  selectedForum: Option | null
}

const CaseSearch: React.FC<CaseSearchProps> = ({ selectedForum }) => {
  if (!selectedForum) {
    return (
      <div className="w-full">
        <p className="text-text_color-secondary">
          No forum selected. Please go back and select a forum.
        </p>
      </div>
    )
  }

  // Render the appropriate component based on the selected forum
  switch (selectedForum.value) {
    case CourtForum.DISTRICT_COURT:
      return <DistrictCourtCaseSearch />

    case CourtForum.HIGH_COURT:
      return <HighCourtCaseSearch />

    case CourtForum.SUPREME_COURT:
      return <SupremeCourtCaseSearch />

    default:
      return (
        <div className="w-full">
          <p className="text-text_color-secondary">
            Unknown forum type: {selectedForum.label}. Please select a valid forum.
          </p>
        </div>
      )
  }
}

export default CaseSearch
