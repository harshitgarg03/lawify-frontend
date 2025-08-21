import React from 'react'
import { FiArrowRight } from 'react-icons/fi'

interface Step {
  id: string
  label: string
}

interface StepIndicatorProps {
  steps: Step[]
  currentStepId?: string
  className?: string
  showLabel?: boolean
  variant?: 'default' | 'pill'
}

const StepIndicator: React.FC<StepIndicatorProps> = ({
  steps,
  currentStepId,
  className = '',
  showLabel = true,
  variant = 'default'
}) => {
  // Find the index of the current step
  const currentStepIndex = currentStepId ? steps.findIndex((step) => step.id === currentStepId) : -1

  // Pill variant renders differently
  if (variant === 'pill') {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <div className="bg-white/80 backdrop-blur-sm rounded-full px-8 py-4 border border-sage-200 shadow-sm">
          <div className="flex items-center space-x-6 text-text_color-primary">
            {steps.map((step, index) => {
              const isActive = step.id === currentStepId
              const isCompleted = currentStepIndex > -1 && index < currentStepIndex
              const showConnector = index < steps.length - 1

              // Pill variant styling - all inactive by default unless currentStepId is provided
              const circleClasses = isActive
                ? 'bg-sage-400 text-white'
                : isCompleted
                ? 'bg-sage-400 text-white'
                : 'bg-sage-200 text-sage-400'

              const textClasses = isActive
                ? 'font-medium text-text_color-primary'
                : isCompleted
                ? 'font-medium text-text_color-primary'
                : 'font-medium text-text_color-secondary'

              return (
                <React.Fragment key={step.id}>
                  <div className="flex items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${circleClasses}`}
                    >
                      {index + 1}
                    </div>
                    <span className={`ml-3 ${textClasses}`}>{step.label}</span>
                  </div>
                  {showConnector && <FiArrowRight className="w-4 h-4 text-sage-300" />}
                </React.Fragment>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  // Default variant
  return (
    <div className={`w-full ${className}`}>
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          // Determine if this step is active, completed, or upcoming
          const isActive = step.id === currentStepId
          const isCompleted = currentStepIndex > -1 && index < currentStepIndex

          // Style classes based on step status
          const circleClasses =
            isActive || isCompleted ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-600'

          // Only render connector line if it's not the last step
          const showConnector = index < steps.length - 1

          // Style connector line based on whether the next step is active/completed
          const connectorClasses =
            currentStepIndex > -1 && index < currentStepIndex ? 'bg-primary-600' : 'bg-gray-200'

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
