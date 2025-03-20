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
      className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-400 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
      onClick={onClick}
      disabled={!hasSelectedCases || isAddingToQueue}
    >
      {isAddingToQueue ? 'Adding...' : `Add Selected Cases (${selectedCount})`}
    </button>
  )
}

export default AddSelectedCasesButton
