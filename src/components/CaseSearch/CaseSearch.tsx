import React from 'react'

interface Option {
  value: string
  label: string
}

interface CaseSearchProps {
  selectedForum: Option | null
}

const CaseSearch: React.FC<CaseSearchProps> = ({ selectedForum }) => {
  return (
    <div className="w-full">
      <h2 className="text-xl font-medium mb-4 text-text_color-primary">Case Search</h2>
      <p className="text-text_color-secondary mb-6">This component will be implemented later.</p>
      {selectedForum && (
        <div className="p-4 bg-slate-50 rounded-md">
          <p>Selected forum: {selectedForum.label}</p>
        </div>
      )}
    </div>
  )
}

export default CaseSearch
