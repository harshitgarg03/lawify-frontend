import React from 'react'
import { Option } from '@models/forum'

interface HighCourtCaseSearchProps {
  selectedForum?: Option
}

const HighCourtCaseSearch: React.FC<HighCourtCaseSearchProps> = () => {
  return (
    <div className="w-full">
      <h2 className="text-xl font-medium mb-4 text-text_color-primary">High Court Case Search</h2>
      <p className="text-text_color-secondary mb-6">
        Search for cases in High Court. This component will be implemented with High Court specific
        search parameters.
      </p>
      <div className="p-4 bg-slate-50 rounded-md border border-border_color-secondary">
        <p className="text-text_color-secondary italic">
          High Court search functionality will be implemented here.
        </p>
      </div>
    </div>
  )
}

export default HighCourtCaseSearch
