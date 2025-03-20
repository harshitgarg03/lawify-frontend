import React from 'react'

interface SelectAllCheckboxProps {
  isAllSelected: boolean
  onChange: () => void
  isDisabled?: boolean
}

const SelectAllCheckbox: React.FC<SelectAllCheckboxProps> = ({
  isAllSelected,
  onChange,
  isDisabled = false
}) => {
  return (
    <div className="flex items-center justify-center">
      <label className="flex items-center cursor-pointer select-none">
        <input
          type="checkbox"
          checked={isAllSelected}
          onChange={onChange}
          disabled={isDisabled}
          className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-2 focus:ring-primary-500 cursor-pointer disabled:cursor-not-allowed"
          title={isAllSelected ? 'Deselect all' : 'Select all'}
        />
      </label>
    </div>
  )
}

export default SelectAllCheckbox
