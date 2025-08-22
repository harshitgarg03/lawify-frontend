import { useState, useEffect, useCallback } from 'react'
import Layout from '@components/Layout/Layout'
import Head from 'next/head'
import { useRouter } from 'next/router'
import StepIndicator from '@components/StepIndicator/StepIndicator'
import { useAppSelector } from '@redux/store'
import { selectMessages } from '@redux/slices/conversationSlice'
import { useQuery } from '@tanstack/react-query'
import { FiLoader, FiCheckCircle } from 'react-icons/fi'
import { useCreateAgent } from '@api/agents'
import { getWorkflowById } from '@api/workflows'
import type { GetWorkflowResponse, WorkflowStep } from '@api/workflows'
import { useToast } from '@apideck/components'
import TruncatedText from '@components/Text/TruncatedText'
import { useDispatch } from 'react-redux'
import { showContentModal } from '@redux/slices/modalSlice'

const formatAgentType = (agentType: string) => {
  const agentName = agentType.split('_')[0].toLowerCase()
  const labelMappings: Record<string, string> = {
    research: 'Legal Research',
    analysis: 'Case Analysis',
    drafting: 'Advice Drafting',
    review: 'Final Review'
  }
  return labelMappings[agentName] || agentName.charAt(0).toUpperCase() + agentName.slice(1)
}

const ADVICE_SYSTEM_PROMPT = `Based on all of this information, you will generate an advice draft for this person. If you do not have any information, instead of using placeholders, just make it generic (e.g. "Dear User") or leave it like that. Provide clear, practical legal guidance based on the conversation and context provided.`

const AdvicePage = () => {
  const router = useRouter()
  const dispatch = useDispatch()
  const { addToast } = useToast()
  const [workflowId, setWorkflowId] = useState<string>('')
  const [inputLocked, setInputLocked] = useState(false)
  const [pollingStopped, setPollingStopped] = useState(false)

  // Get conversation messages from Redux
  const messages = useAppSelector(selectMessages)

  // DEBUG: Check what messages we're getting from Redux
  console.log('=== ADVICE PAGE DEBUG ===')
  console.log('Messages from Redux:', messages)
  console.log('Messages count:', messages.length)
  if (messages.length > 0) {
    console.log(
      'Messages content:',
      messages.map((msg) => ({
        speaker: msg.speaker,
        content: msg.content.substring(0, 50) + '...',
        sessionId: msg.sessionId
      }))
    )
  } else {
    console.log('No messages found - checking full Redux state...')
    // Get the full conversation state to debug
    const fullConversationState = useAppSelector((state) => state.conversation)
    console.log('Full conversation state:', fullConversationState)
  }
  console.log('=== END DEBUG ===')

  const { mutate: startWorkflow, isPending: isStarting } = useCreateAgent()

  // Step configuration for the process indicator
  const processSteps = [
    { id: 'share', label: 'Share Your Story' },
    { id: 'upload', label: 'Upload Documents' },
    { id: 'advice', label: 'Get Advice' }
  ]

  const { data: workflowResp, error: workflowError } = useQuery<GetWorkflowResponse>({
    queryKey: ['advice-workflow', workflowId],
    queryFn: () => getWorkflowById(workflowId),
    enabled: !!workflowId && !pollingStopped,
    refetchInterval: (query) => {
      const data = query.state.data as GetWorkflowResponse | undefined
      if (!data) return 1000
      const steps: WorkflowStep[] = data.workflow?.steps || []
      const allDone =
        steps.length > 0 &&
        steps.every(
          (s: WorkflowStep) => s.status && s.status !== 'pending' && s.status !== 'in_progress'
        )
      return allDone ? false : 1000
    }
  })

  const workflow = workflowResp?.workflow
  const contextText = workflow?.metadata?.context || ''

  // Prepare conversation context for advice generation
  const prepareConversationContext = useCallback((): string => {
    if (messages.length === 0) {
      return 'No conversation data available. Please provide generic legal advice for common legal concerns.'
    }

    // Filter out any empty or very short messages
    const meaningfulMessages = messages.filter(
      (msg) => msg.content && msg.content.trim().length > 5
    )

    if (meaningfulMessages.length === 0) {
      return 'Limited conversation data available. Please provide generic legal advice focusing on common legal concerns and next steps.'
    }

    const conversationSummary = meaningfulMessages
      .map((msg) => `${msg.speaker === 'user' ? 'Client' : 'Sarah'}: ${msg.content.trim()}`)
      .join('\n\n')

    return `Conversation Summary:\n\n${conversationSummary}\n\nBased on this conversation, please provide relevant legal advice including potential next steps and considerations.`
  }, [messages])

  // Reset workflow and try again
  const retryAdviceGeneration = () => {
    setWorkflowId('')
    setInputLocked(false)
    setPollingStopped(false)
  }

  // Auto-start advice generation on page load
  useEffect(() => {
    if (!workflowId && !isStarting && !inputLocked) {
      const conversationContext = prepareConversationContext()

      const payload = {
        prompt: ADVICE_SYSTEM_PROMPT,
        data: conversationContext
      }

      setInputLocked(true)
      startWorkflow(payload, {
        onSuccess: (res) => {
          setWorkflowId(res.workflow_id)
          setPollingStopped(false)
        },
        onError: (err) => {
          console.error('Failed to create advice workflow:', err)
          addToast({
            title: 'Advice Generation Error',
            description: 'Failed to start generating advice. Please try again.',
            type: 'error',
            autoClose: true
          })
        },
        onSettled: () => {
          setInputLocked(false)
        }
      })
    }
  }, [
    workflowId,
    isStarting,
    inputLocked,
    messages,
    startWorkflow,
    addToast,
    prepareConversationContext
  ])

  const steps = workflow?.steps || []

  return (
    <>
      <Head>
        <title>Legal Advice - Donna Legal</title>
        <meta
          name="description"
          content="Get personalized legal advice based on your consultation"
        />
        <meta property="og:title" content="Legal Advice - Donna Legal" />
        <meta
          property="og:description"
          content="Get personalized legal advice based on your consultation"
        />
      </Head>

      <Layout>
        <div className="w-full h-full relative">
          {/* Background Elements - Sage Green Design System */}
          <div className="absolute inset-0 bg-gradient-to-br from-sage-50 via-bg_color-page to-accent-50">
            {/* Subtle texture pattern */}
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%238da58b' fill-opacity='0.03'%3E%3Ccircle cx='20' cy='20' r='2'/%3E%3C/g%3E%3C/svg%3E")`,
                backgroundRepeat: 'repeat'
              }}
            />

            {/* Gentle floating elements */}
            <div className="absolute top-32 left-16 w-24 h-24 bg-sage-200 rounded-full opacity-20 animate-pulse" />
            <div className="absolute bottom-40 right-20 w-32 h-32 bg-accent-200 rounded-full opacity-15 animate-pulse" />
            <div
              className="absolute top-1/2 left-1/4 w-16 h-16 bg-sage-300 rounded-full opacity-10 animate-pulse"
              style={{ animationDelay: '1s' }}
            />
          </div>

          <div className="relative z-10 flex flex-col justify-between h-full px-4 py-8">
            {/* Top Section - Step Indicator */}
            <div className="flex justify-center">
              <StepIndicator steps={processSteps} variant="pill" currentStepId="advice" />
            </div>

            {/* Middle Section - Title and Content */}
            <div className="flex-1 flex flex-col justify-center">
              {/* Title */}
              <div className="text-center mb-16">
                <h1 className="text-3xl md:text-4xl font-semibold">
                  <span className="text-text_color-primary">Your Legal</span>{' '}
                  <span className="text-sage-600">Advice</span>
                </h1>
                <p className="text-xl font-light text-text_color-secondary mt-4 max-w-2xl mx-auto">
                  Personalized legal guidance based on your consultation and documents
                </p>
              </div>

              {/* Main Content - Scrollable Advice Container */}
              <div className="max-w-4xl mx-auto w-full">
                <div className="max-h-96 overflow-y-auto scrollbar-hide space-y-4">
                  {/* No Messages Warning */}
                  {messages.length === 0 && !workflow && !isStarting && (
                    <div className="bg-amber-50/85 backdrop-blur-sm rounded-2xl shadow-xl border border-amber-200/50 p-8">
                      <div className="text-center">
                        <div className="text-amber-500 mb-4">
                          <FiLoader className="w-8 h-8 mx-auto" />
                        </div>
                        <h3 className="text-lg font-semibold text-text_color-primary mb-2">
                          Limited Conversation Data
                        </h3>
                        <p className="text-text_color-secondary mb-4">
                          We&apos;ll provide general legal guidance since no conversation was
                          recorded.
                        </p>
                        <div className="text-xs text-amber-600 bg-amber-100/50 rounded-lg p-2 inline-block">
                          Tip: Start a conversation to get personalized advice
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Workflow Failed to Start */}
                  {!workflow && !isStarting && inputLocked && (
                    <div className="bg-red-50/85 backdrop-blur-sm rounded-2xl shadow-xl border border-red-200/50 p-8">
                      <div className="text-center">
                        <div className="text-red-500 mb-4">
                          <FiCheckCircle className="w-8 h-8 mx-auto" />
                        </div>
                        <h3 className="text-lg font-semibold text-text_color-primary mb-2">
                          Unable to Generate Advice
                        </h3>
                        <p className="text-text_color-secondary mb-4">
                          We encountered an issue while preparing your legal advice.
                        </p>
                        <button
                          onClick={retryAdviceGeneration}
                          className="px-4 py-2 bg-sage-400 text-white rounded-lg hover:bg-sage-500 transition-colors text-sm font-medium"
                        >
                          Try Again
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Synthesis Section */}
                  {workflow && (
                    <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300 p-6">
                      <div className="mb-4">
                        <span className="text-xs text-gray-500">
                          Workflow ID: {workflow.workflow_id}
                        </span>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="mt-0.5">
                          {contextText ? (
                            <span className="text-green-600">
                              <FiCheckCircle className="w-5 h-5" />
                            </span>
                          ) : (
                            <span className="text-indigo-500 inline-block animate-spin">
                              <FiLoader className="w-5 h-5" />
                            </span>
                          )}
                        </div>
                        <div className="flex-1">
                          <span className="text-sm font-semibold text-gray-900 mb-2 block">
                            Synthesis
                          </span>
                          {contextText ? (
                            <div className="text-sm text-gray-700">
                              <span className="font-medium">Analysis:</span>{' '}
                              <TruncatedText
                                content={contextText}
                                title="Case Analysis"
                                stripHashtags={false}
                                className="inline"
                              />
                            </div>
                          ) : (
                            <div className="text-sm text-gray-600">
                              Preparing your legal analysis...
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Progress Steps */}
                  {steps.length > 0 && (
                    <div className="space-y-4">
                      {(() => {
                        // Show completed steps + first in-progress/pending step
                        const completedSteps = steps.filter((s) => s.status === 'completed')
                        const inProgressStep = steps.find(
                          (s) => s.status === 'in_progress' || s.status === 'pending'
                        )

                        // Build visible steps array
                        const visibleSteps = inProgressStep
                          ? [...completedSteps, inProgressStep]
                          : completedSteps

                        return visibleSteps.map((step, idx) => {
                          const isInProgress =
                            step.status === 'in_progress' || step.status === 'pending'
                          const stepIndex = steps.findIndex((s) => s === step)
                          const stepNumber = stepIndex + 1
                          const totalSteps = steps.length
                          const isDraftingAgent = step.agent_type
                            ?.toLowerCase()
                            .includes('drafting')

                          return (
                            <div
                              key={`${step.agent_type}-${idx}`}
                              className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6 hover:shadow-2xl transition-all duration-300"
                            >
                              <div className="flex items-start gap-3">
                                <div className="mt-0.5">
                                  {isInProgress ? (
                                    <span className="text-indigo-500 inline-block animate-spin">
                                      <FiLoader className="w-5 h-5" />
                                    </span>
                                  ) : (
                                    <span className="text-green-600">
                                      <FiCheckCircle className="w-5 h-5" />
                                    </span>
                                  )}
                                </div>
                                <div className="flex-1">
                                  {/* Agent Name and Step Counter */}
                                  <div className="flex items-center gap-2 mb-2">
                                    <span className="text-sm font-semibold text-gray-900">
                                      {formatAgentType(step.agent_type)}
                                    </span>
                                    <span className="text-xs text-gray-400 font-medium">
                                      {stepNumber} of {totalSteps}
                                    </span>
                                  </div>

                                  {step.prompt && (
                                    <div className="text-sm text-gray-700 mb-2">
                                      <span className="font-medium">Task:</span>{' '}
                                      {step.prompt.length > 100
                                        ? step.prompt.substring(0, 100) + '...'
                                        : step.prompt}
                                    </div>
                                  )}

                                  {step.notes && step.status === 'completed' && (
                                    <div className="text-sm text-gray-700">
                                      <span className="font-medium">Output:</span>{' '}
                                      {isDraftingAgent ? (
                                        <button
                                          onClick={() => {
                                            dispatch(
                                              showContentModal({
                                                title: `${formatAgentType(step.agent_type)} Output`,
                                                content: step.notes
                                              })
                                            )
                                          }}
                                          className="text-sage-600 hover:text-sage-800 text-sm font-medium hover:underline transition-colors"
                                        >
                                          View Legal Advice
                                        </button>
                                      ) : (
                                        <TruncatedText
                                          content={step.notes}
                                          title={`${formatAgentType(step.agent_type)} Output`}
                                          stripHashtags={true}
                                          className="inline"
                                        />
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )
                        })
                      })()}
                    </div>
                  )}

                  {/* Error State */}
                  {workflowError && (
                    <div className="bg-red-50/85 backdrop-blur-sm rounded-xl p-6 border border-red-200 shadow-lg">
                      <div className="text-center">
                        <h3 className="text-lg font-semibold text-red-700 mb-2">
                          Generation Error
                        </h3>
                        <p className="text-sm text-red-600 mb-4">
                          We encountered an issue while generating your advice. This may be due to a
                          temporary service interruption.
                        </p>
                        <div className="flex justify-center gap-3">
                          <button
                            onClick={retryAdviceGeneration}
                            className="px-4 py-2 bg-sage-400 text-white rounded-lg hover:bg-sage-500 transition-colors text-sm font-medium"
                          >
                            Retry Generation
                          </button>
                          <button
                            onClick={() => router.push('/conversation')}
                            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                          >
                            Start Over
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Section - Navigation buttons */}
            <div className="flex justify-center gap-4">
              <button
                onClick={() => router.push('/files')}
                className="px-6 py-3 bg-white/80 text-text_color-primary border border-sage-200/50 rounded-full hover:bg-white hover:shadow-md transition-all duration-300"
              >
                Back to Files
              </button>
              <button
                onClick={() => router.push('/')}
                className="px-6 py-3 bg-sage-400 text-white rounded-full hover:bg-sage-500 hover:shadow-md transition-all duration-300"
              >
                Start New Case
              </button>
            </div>
          </div>
        </div>
      </Layout>
    </>
  )
}

export default AdvicePage
