import React, { useState, useRef, useEffect } from 'react'
import { IoIosArrowDown, IoIosArrowUp, IoIosClose } from 'react-icons/io'

interface Option {
  value: string
  label: string
  enabled?: boolean
}

interface SearchableDropdownProps {
  options: Option[]
  placeholder?: string
  onChange: (selectedOption: Option | null) => void
  value?: Option | null
  disabled?: boolean
  className?: string
  id?: string
  name?: string
  required?: boolean
}

const SearchableDropdown: React.FC<SearchableDropdownProps> = ({
  options,
  placeholder = 'Select an option',
  onChange,
  value = null,
  disabled = false,
  className = '',
  id,
  name,
  required = false
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Filter options based on search term
  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  // Handle option selection
  const handleSelect = (option: Option) => {
    if (option.enabled === false) return
    onChange(option)
    setSearchTerm('')
    setIsOpen(false)
  }

  // Handle clear selection
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange(null)
    setSearchTerm('')
  }

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
    if (!isOpen) {
      setIsOpen(true)
    }
  }

  // Handle input focus
  const handleInputFocus = () => {
    if (!disabled) {
      setIsOpen(true)
    }
  }

  // Toggle dropdown
  const toggleDropdown = () => {
    if (!disabled) {
      setIsOpen(!isOpen)
    }
  }

  return (
    <div ref={dropdownRef} className={`relative w-full ${className}`}>
      <div
        className={`flex items-center border rounded-md px-3 py-2 
          ${isOpen ? 'border-primary-600' : 'border-border_color-primary'} 
          ${disabled ? 'bg-slate-100 cursor-not-allowed' : 'bg-white cursor-pointer'}
          hover:border-primary-400 transition-colors duration-200`}
        onClick={toggleDropdown}
      >
        {value ? (
          <div className="flex items-center justify-between w-full">
            <div className="flex-grow font-normal text-text_color-primary truncate py-0.5">
              {value.label}
            </div>
            <div className="flex items-center">
              {!disabled && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="p-1 hover:bg-slate-100 rounded-full mr-1"
                  aria-label="Clear selection"
                >
                  <IoIosClose className="text-slate-600 text-lg" />
                </button>
              )}
              {isOpen ? (
                <IoIosArrowUp className="text-slate-600" />
              ) : (
                <IoIosArrowDown className="text-slate-600" />
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between w-full">
            <input
              type="text"
              className={`w-full outline-none focus:outline-none focus:ring-0 focus:ring-offset-0 focus:shadow-none border-none font-normal py-0.5 px-0 leading-normal ${
                searchTerm ? 'text-text_color-primary' : 'text-text_color-tertiary'
              } bg-transparent ${disabled ? 'cursor-not-allowed' : 'cursor-text'}`}
              placeholder={placeholder}
              value={searchTerm}
              onChange={handleInputChange}
              onFocus={handleInputFocus}
              onClick={(e) => e.stopPropagation()}
              disabled={disabled}
              id={id}
              name={name}
              required={required}
            />
            {isOpen ? (
              <IoIosArrowUp className="text-slate-600" />
            ) : (
              <IoIosArrowDown className="text-slate-600" />
            )}
          </div>
        )}
      </div>

      {isOpen && !disabled && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-border_color-primary rounded-md shadow-lg max-h-60 overflow-auto">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => (
              <div
                key={option.value}
                className={`px-3 py-2 ${
                  option.enabled === false 
                    ? 'cursor-not-allowed text-text_color-tertiary bg-slate-50' 
                    : 'cursor-pointer hover:bg-bg_color-hover'
                } ${
                  value?.value === option.value
                    ? 'bg-primary-100 text-primary-700'
                    : option.enabled === false 
                      ? 'text-text_color-tertiary' 
                      : 'text-text_color-primary'
                }`}
                onClick={() => handleSelect(option)}
              >
                {option.label}
              </div>
            ))
          ) : (
            <div className="px-3 py-2 text-text_color-tertiary">No options found</div>
          )}
        </div>
      )}
    </div>
  )
}

export default SearchableDropdown
