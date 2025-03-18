import React, { useState } from 'react'
import Layout from '@components/Layout/Layout'
import ForumSelection from '@components/Dropdown/ForumSelection'
import CaseSearch from '@components/CaseSearch/CaseSearch'
import StepIndicator from '@components/StepIndicator/StepIndicator'

interface Option {
  value: string
  label: string
}

// Define enum for steps
enum Step {
  FORUM_SELECTION = 'FORUM_SELECTION',
  CASE_SEARCH = 'CASE_SEARCH'
}

// Define the steps for the StepIndicator
const STEPS = [
  { id: Step.FORUM_SELECTION, label: 'Select Court' },
  { id: Step.CASE_SEARCH, label: 'Search Case' }
]

const SearchNewCasePage: React.FC = () => {
  // Current step
  const [currentStep, setCurrentStep] = useState<Step>(Step.FORUM_SELECTION)

  // Selected forum
  const [selectedForum, setSelectedForum] = useState<Option | null>(null)

  // Handle forum selection
  const handleForumSelect = (forum: Option | null) => {
    setSelectedForum(forum)
  }

  // Handle continue to next step
  const handleContinue = () => {
    if (selectedForum) {
      setCurrentStep(Step.CASE_SEARCH)
    }
  }

  return (
    <Layout title="Search Cases" description="Search for new cases">
      <div className="flex flex-col w-full h-full">
        {/* Forum Selection */}
        {currentStep == Step.FORUM_SELECTION && (
          <div className="flex flex-col items-center p-6 max-w-2xl mx-auto">
            <h1 className="text-2xl font-semibold mb-8 text-text_color-primary">Search Cases</h1>

            {/* Progress indicator */}
            <StepIndicator
              steps={STEPS}
              currentStepId={currentStep}
              showLabel={false}
              className="mb-8"
            />

            {/* Render appropriate component based on current step */}
            <ForumSelection
              onForumSelect={handleForumSelect}
              onContinue={handleContinue}
              selectedForum={selectedForum}
            />
          </div>
        )}

        {/* Case Search */}
        {currentStep == Step.CASE_SEARCH && (
          <div className="flex flex-col items-center p-6 max-w-2xl mx-auto">
            <h1 className="text-2xl font-semibold mb-8 text-text_color-primary">Search Cases</h1>
            <CaseSearch selectedForum={selectedForum} />
          </div>
        )}
      </div>
    </Layout>
  )
}

export default SearchNewCasePage
