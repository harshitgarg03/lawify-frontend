import React from 'react'
import { Option } from '@models/forum'

interface DistrictCourtCaseSearchProps {
  selectedForum?: Option
}

const DistrictCourtCaseSearch: React.FC<DistrictCourtCaseSearchProps> = () => {
  return (
    <div className="w-full">
      <h2 className="text-xl font-medium mb-4 text-text_color-primary">
        District Court Case Search
      </h2>
      <p className="text-text_color-secondary mb-6">
        Search for cases in District Court. This component will be implemented with District Court
        specific search parameters.
      </p>
      <div className="p-4 bg-slate-50 rounded-md border border-border_color-secondary">
        <p className="text-text_color-secondary italic">
          District Court search functionality will be implemented here.
        </p>
      </div>
    </div>
  )
}

export default DistrictCourtCaseSearch
