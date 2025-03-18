import React from 'react'

interface Step {
  id: string
  label: string
}

interface StepIndicatorProps {
  steps: Step[]
  currentStepId: string
  className?: string
  showLabel?: boolean
}

const StepIndicator: React.FC<StepIndicatorProps> = ({
  steps,
  currentStepId,
  className = '',
  showLabel = true
}) => {
  // Find the index of the current step
  const currentStepIndex = steps.findIndex((step) => step.id === currentStepId)

  return (
    <div className={`w-full ${className}`}>
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          // Determine if this step is active, completed, or upcoming
          const isActive = step.id === currentStepId
          const isCompleted = index < currentStepIndex

          // Style classes based on step status
          const circleClasses =
            isActive || isCompleted ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-600'

          // Only render connector line if it's not the last step
          const showConnector = index < steps.length - 1

          // Style connector line based on whether the next step is active/completed
          const connectorClasses = index < currentStepIndex ? 'bg-primary-600' : 'bg-gray-200'

          return (
            <React.Fragment key={step.id}>
              {/* Step indicator circle */}
              <div
                className={`relative w-10 h-10 rounded-full flex items-center justify-center ${circleClasses}`}
                title={step.label}
              >
                {/* Step number or icon could go here */}
                {index + 1}

                {/* Optional: Show label below the step if desired */}
                {showLabel && step.label && (
                  <span className="absolute -bottom-6 text-xs text-text_color-secondary whitespace-nowrap">
                    {step.label}
                  </span>
                )}
              </div>

              {/* Connector line between steps */}
              {showConnector && <div className={`flex-1 h-1 mx-2 ${connectorClasses}`}></div>}
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}

export default StepIndicator
