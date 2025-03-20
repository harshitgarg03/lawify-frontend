import React from 'react'

interface CaseSelectionCheckboxProps {
  isSelected: boolean
  isDisabled?: boolean
  onChange: () => void
}

const CaseSelectionCheckbox: React.FC<CaseSelectionCheckboxProps> = ({
  isSelected,
  isDisabled = false,
  onChange
}) => {
  return (
    <div className="flex items-center justify-center">
      <input
        type="checkbox"
        checked={isSelected}
        onChange={onChange}
        disabled={isDisabled}
        className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-2 focus:ring-primary-500 cursor-pointer disabled:cursor-not-allowed"
      />
    </div>
  )
}

export default CaseSelectionCheckbox
