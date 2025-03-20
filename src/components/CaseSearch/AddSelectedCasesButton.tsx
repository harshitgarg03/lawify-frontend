import React from 'react'

interface AddSelectedCasesButtonProps {
  hasSelectedCases: boolean
  selectedCount: number
  isAddingToQueue: boolean
  onClick: () => void
}

const AddSelectedCasesButton: React.FC<AddSelectedCasesButtonProps> = ({
  hasSelectedCases,
  selectedCount,
  isAddingToQueue,
  onClick
}) => {
  return (
    <button
      className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-400 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors shadow-sm"
      onClick={onClick}
      disabled={!hasSelectedCases || isAddingToQueue}
    >
      <span>{isAddingToQueue ? 'Adding...' : 'Add Selected Cases'}</span>
      {selectedCount > 0 && (
        <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-white text-primary-700 rounded-full">
          {selectedCount}
        </span>
      )}
    </button>
  )
}

export default AddSelectedCasesButton
