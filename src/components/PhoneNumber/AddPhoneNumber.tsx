import React, { useState, useRef, useEffect } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { COUNTRIES_WITH_CODES, Country, DEFAULT_COUNTRY } from '@constants/phoneNumbers.constants'
import Button from '@components/Button/Button'
import { useToast } from '@apideck/components'
import { createErrorToast, createSuccessToast } from '@helpers/toast'
import { useCreateMobileNumber } from '@api/mobileNumbers'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'

interface AddPhoneNumberProps {
  onSuccess?: () => void
}

const AddPhoneNumber: React.FC<AddPhoneNumberProps> = ({ onSuccess }) => {
  const { id: userId, accessToken } = useSelector((state: RootState) => state.user)
  const createMobile = useCreateMobileNumber(accessToken || undefined)
  const { addToast } = useToast()
  const [phoneNumber, setPhoneNumber] = useState('')
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(DEFAULT_COUNTRY)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const countries: Country[] = COUNTRIES_WITH_CODES

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
        setSearchTerm('')
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Filter countries based on search term
  const filteredCountries = countries.filter(
    (country) =>
      country.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      country.dialCode.includes(searchTerm)
  )

  const cleanPhoneNumber = (phone: string): string => {
    // Remove all non-digit characters
    return phone.replace(/\D/g, '')
  }

  const validatePhoneNumber = (phone: string): boolean => {
    const cleaned = cleanPhoneNumber(phone)

    // Check if the number is empty after cleaning
    if (!cleaned) {
      createErrorToast(addToast, 'Please enter a valid phone number')
      return false
    }

    // Check if the number starts with a plus sign (international format)
    if (phone.startsWith('+')) {
      // International format should be between 8 and 15 digits
      if (cleaned.length < 8 || cleaned.length > 15) {
        createErrorToast(addToast, 'International number should be between 8 and 15 digits')
        return false
      }
    } else {
      // Local format (assuming 10 digits for US numbers)
      if (cleaned.length !== 10) {
        createErrorToast(addToast, 'Phone number should be 10 digits')
        return false
      }
    }

    return true
  }

  // Format phone number based on country
  const formatPhoneNumber = (value: string, country: Country | null): string => {
    if (!value || !country) return value

    // Remove all non-digit characters
    const digits = value.replace(/\D/g, '')

    // Basic formatting for different countries
    if (country.code === 'US' || country.code === 'CA') {
      if (digits.length <= 3) return digits
      if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`
      return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`
    }

    // Default formatting for other countries
    if (digits.length <= 4) return digits
    if (digits.length <= 7) return `${digits.slice(0, 4)} ${digits.slice(4)}`
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`
  }

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value, selectedCountry)
    setPhoneNumber(formatted)
  }

  const handleCountrySelect = (country: Country) => {
    setSelectedCountry(country)
    setIsDropdownOpen(false)
    setSearchTerm('')
    const formatted = formatPhoneNumber(phoneNumber, country)
    setPhoneNumber(formatted)

    // Focus on phone input after selecting country
    setTimeout(() => {
      inputRef.current?.focus()
    }, 100)
  }

  const handleAddPhoneNumber = () => {
    const formattedMobileNumber = generatePhoneNumber(phoneNumber)
    if (!validatePhoneNumber(formattedMobileNumber)) {
      return
    }

    if (!createMobile.isPending) {
      const mobileNumber = cleanPhoneNumber(formattedMobileNumber)

      createMobile.mutate(
        {
          user_id: userId,
          mobile_number: mobileNumber
        },
        {
          onSuccess: () => {
            setPhoneNumber('')
            createSuccessToast(addToast, 'Phone number added successfully')
            onSuccess?.()
          },
          onError: () => {
            createErrorToast(addToast, 'Failed to add phone number. Please try again.')
          }
        }
      )
    }
  }

  const generatePhoneNumber = (mobileNumber: string) => {
    const formattedMobileNumber = (selectedCountry?.dialCode ?? '') + mobileNumber
    return formattedMobileNumber
  }

  return (
    <div className="flex gap-4">
      <div className="w-[400px]">
        <div className="relative">
          <div className="flex">
            {/* Country Code Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                disabled={createMobile.isPending}
                className="flex items-center gap-2 px-3 py-2 border border-border_color-primary rounded-l-md bg-white hover:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex items-center gap-2">
                  {selectedCountry && (
                    <>
                      <span className="text-lg">{selectedCountry.flag}</span>
                      <span className="text-sm font-medium text-gray-900">
                        {selectedCountry.dialCode}
                      </span>
                    </>
                  )}
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-gray-400 transition-transform ${
                    isDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isDropdownOpen && (
                <div className="absolute z-50 w-64 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-64 overflow-hidden">
                  <div className="p-2 border-b border-gray-200">
                    <div className="relative">
                      <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search countries..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-8 pr-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    {filteredCountries.map((country) => (
                      <button
                        key={country.code}
                        onClick={() => handleCountrySelect(country)}
                        className="w-full flex items-center gap-2 px-3 py-2 hover:bg-blue-50 focus:outline-none focus:bg-blue-50 transition-colors text-left"
                      >
                        <span className="text-lg">{country.flag}</span>
                        <span className="flex-1 text-sm font-medium text-gray-900">
                          {country.name}
                        </span>
                        <span className="text-sm text-gray-500">{country.dialCode}</span>
                      </button>
                    ))}
                    {filteredCountries.length === 0 && (
                      <div className="px-3 py-2 text-sm text-gray-500 text-center">
                        No countries found
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Phone Number Input */}
            <input
              ref={inputRef}
              type="tel"
              value={phoneNumber}
              onChange={handlePhoneChange}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && phoneNumber.trim() && !createMobile.isPending) {
                  handleAddPhoneNumber()
                }
              }}
              placeholder="Enter phone number"
              disabled={createMobile.isPending}
              className="flex-1 px-4 py-2 border border-border_color-primary rounded-r-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
        </div>
      </div>
      <Button
        text={createMobile.isPending ? 'Adding...' : 'Add Number'}
        onClick={handleAddPhoneNumber}
        bg="black"
        disabled={!phoneNumber.trim() || createMobile.isPending}
      />
    </div>
  )
}

export default AddPhoneNumber
