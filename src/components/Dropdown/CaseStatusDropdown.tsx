import React from 'react'
import SearchableDropdown from './SearchableDropdown'

// Default case status options
const DEFAULT_CASE_STATUS_OPTIONS = [
  { value: 'both', label: 'Any Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'disposed', label: 'Disposed' }
]

// Extend the SearchableDropdown props to create our specialized component
interface CaseStatusDropdownProps
  extends Omit<React.ComponentProps<typeof SearchableDropdown>, 'options'> {
  id?: string
  name?: string
  value?: { value: string; label: string } | null
  onChange: (selectedOption: { value: string; label: string } | null) => void
  disabled?: boolean
  className?: string
  required?: boolean
  customOptions?: { value: string; label: string }[] // Allow custom options to be passed
}

const CaseStatusDropdown: React.FC<CaseStatusDropdownProps> = ({
  id = 'caseStatus',
  name = 'caseStatus',
  value = { value: 'pending', label: 'Pending' },
  onChange,
  disabled = false,
  className = '',
  required = false,
  customOptions,
  ...restProps
}) => {
  // Use custom options if provided, otherwise use default options
  const options = customOptions || DEFAULT_CASE_STATUS_OPTIONS

  return (
    <SearchableDropdown
      id={id}
      name={name}
      options={options}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={className}
      required={required}
      placeholder="Select case status"
      {...restProps}
    />
  )
}

export default CaseStatusDropdown
