import React, { useState } from 'react'
import { SearchableDropdown } from '@components/Dropdown'
import Layout from '@components/Layout/Layout'
import Button from '@components/Button/Button'
import OutlineButton from '@components/Button/OutlineButton'

interface Option {
  value: string
  label: string
}

// Define enum for steps
enum SearchStep {
  FORUM_SELECTION = 'FORUM_SELECTION',
  CASE_SEARCH = 'CASE_SEARCH'
}

const SearchNewCasePage: React.FC = () => {
  // Step tracking with enum
  const [currentStep, setCurrentStep] = useState<SearchStep>(SearchStep.FORUM_SELECTION)

  // Forum selection
  const [selectedForum, setSelectedForum] = useState<Option | null>(null)

  // Case search field
  const [caseNumber, setCaseNumber] = useState<string>('')

  // Forum options (court types)
  const forumOptions: Option[] = [
    { value: 'district-court', label: 'District Court' },
    { value: 'supreme-court', label: 'Supreme Court' },
    { value: 'high-court', label: 'High Court' }
  ]

  // Handle forum selection
  const handleForumChange = (option: Option | null) => {
    setSelectedForum(option)
  }

  // Handle proceed to next step
  const handleProceed = () => {
    if (selectedForum) {
      setCurrentStep(SearchStep.CASE_SEARCH)
    }
  }

  // Handle back button
  const handleBack = () => {
    setCurrentStep(SearchStep.FORUM_SELECTION)
  }

  // Handle case number input
  const handleCaseNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCaseNumber(e.target.value)
  }

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (selectedForum && caseNumber) {
      // Process the case search - this would typically involve an API call
      console.log({
        forum: selectedForum,
        caseNumber: caseNumber
      })

      // Here you would handle the submission, perhaps redirecting to results page
      // or showing search results
    }
  }

  return (
    <Layout title="Search New Case" description="Search for a new case">
      <div className="flex flex-col items-center p-6 max-w-2xl mx-auto">
        <h1 className="text-2xl font-semibold mb-8 text-text_color-primary">Search New Case</h1>

        {/* Progress indicator */}
        <div className="w-full mb-8">
          <div className="flex items-center justify-between">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center 
                ${
                  currentStep === SearchStep.FORUM_SELECTION ||
                  currentStep === SearchStep.CASE_SEARCH
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}
            >
              1
            </div>
            <div
              className={`flex-1 h-1 mx-2 
                ${currentStep === SearchStep.CASE_SEARCH ? 'bg-primary-600' : 'bg-gray-200'}`}
            ></div>
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center 
                ${
                  currentStep === SearchStep.CASE_SEARCH
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}
            >
              2
            </div>
          </div>
        </div>

        {/* Step 1: Forum Selection */}
        {currentStep === SearchStep.FORUM_SELECTION && (
          <div className="w-full">
            <h2 className="text-xl font-medium mb-4 text-text_color-primary">Select Court Forum</h2>
            <p className="text-text_color-secondary mb-6">
              Please select the type of court for your case.
            </p>

            <div className="mb-6">
              <SearchableDropdown
                options={forumOptions}
                placeholder="Select court forum..."
                onChange={handleForumChange}
                value={selectedForum}
              />
            </div>

            <Button text="Continue" onClick={handleProceed} bg="black" disabled={!selectedForum} />
          </div>
        )}

        {/* Step 2: Case Search */}
        {currentStep === SearchStep.CASE_SEARCH && (
          <form onSubmit={handleSubmit} className="w-full">
            <h2 className="text-xl font-medium mb-4 text-text_color-primary">Search for Case</h2>
            <p className="text-text_color-secondary mb-6">
              Enter the case number to search for in {selectedForum?.label}.
            </p>

            <div className="mb-6">
              <label className="block mb-2 text-sm font-medium text-text_color-secondary">
                Case Number
              </label>
              <input
                type="text"
                className="w-full p-2 border border-border_color-primary rounded-md focus:border-primary-600 outline-none"
                placeholder="Enter case number..."
                value={caseNumber}
                onChange={handleCaseNumberChange}
                required
              />
            </div>

            <div className="flex justify-between">
              <OutlineButton text="Back" onClick={handleBack} />

              <Button
                text="Search"
                onClick={(e) => {
                  e.preventDefault()
                  if (caseNumber) handleSubmit(e)
                }}
                bg="black"
                disabled={!caseNumber}
              />
            </div>
          </form>
        )}
      </div>
    </Layout>
  )
}

export default SearchNewCasePage
