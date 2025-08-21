import { useEffect, useRef, useState } from 'react'
import Layout from '@components/Layout/Layout'
import type { GetWorkflowResponse, WorkflowStep } from '@api/workflows'
import { getWorkflowById } from '@api/workflows'
import { useCreateAgent } from '@api/agents'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { FiLoader, FiCheckCircle, FiChevronUp, FiChevronDown } from 'react-icons/fi'
import WorkflowForm from '@components/Workflows/WorkflowForm'
import TruncatedText from '@components/Text/TruncatedText'
import { UserCall, getCallDetails, useUserCalls } from '@api/scribe'
import { useAppDispatch } from '@redux/store'
import { showContentModal } from '@redux/slices/modalSlice'
import { useToast } from '@apideck/components'
import { useRouter } from 'next/router'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'

const formatAgentType = (agentType: string) => {
  const agentName = agentType.split('_')[0].toLowerCase()

  // Custom label mappings
  const labelMappings: Record<string, string> = {
    research: 'Strategizing',
    drafting: 'Client Memo'
  }

  // Return custom label if exists, otherwise capitalize the agent name
  return labelMappings[agentName] || agentName.charAt(0).toUpperCase() + agentName.slice(1)
}

// Collapsible card component
const CollapsibleCard = ({
  title,
  children,
  animationDelay = 0,
  defaultCollapsed = false
}: {
  title: string
  children: React.ReactNode
  animationDelay?: number
  defaultCollapsed?: boolean
}) => {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true)
    }, animationDelay)
    return () => clearTimeout(timer)
  }, [animationDelay])

  return (
    <div
      className={`transform transition-all duration-500 ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
      }`}
    >
      <div className="mt-6 bg-white/85 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300 overflow-hidden">
        <div className="flex items-center justify-between p-6 pb-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors group"
            aria-label={isCollapsed ? 'Expand card' : 'Collapse card'}
          >
            {isCollapsed ? (
              <FiChevronDown className="w-5 h-5 text-gray-500 group-hover:text-gray-700 transition-colors" />
            ) : (
              <FiChevronUp className="w-5 h-5 text-gray-500 group-hover:text-gray-700 transition-colors" />
            )}
          </button>
        </div>

        <div
          className={`transition-all duration-300 ease-in-out overflow-hidden ${
            isCollapsed ? 'max-h-0 opacity-0' : 'max-h-[2000px] opacity-100'
          }`}
        >
          <div className="px-6 pb-6">{children}</div>
        </div>
      </div>
    </div>
  )
}

const DEFAULT_PROMPT =
  'Using the context, create an advice memo to the client about the case explaining the rules and applications and what the next steps are.'

export default function WorkflowsPage(): React.ReactElement {
  const queryClient = useQueryClient()
  const dispatch = useAppDispatch()
  const router = useRouter()
  const { addToast } = useToast()
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT)
  const [workflowId, setWorkflowId] = useState<string>('')
  const [inputLocked, setInputLocked] = useState(false)
  const [pollingStopped, setPollingStopped] = useState(false)
  const [logs, setLogs] = useState<string[]>([])
  const [selectedData, setSelectedData] = useState<UserCall | null>(null)
  const previousStatusesRef = useRef<Record<number, string | undefined>>({})
  const toastShownForMeetingRef = useRef<string | null>(null)
  const { clerkUserId } = useSelector((state: RootState) => state.user)

  const { mutate: startWorkflow, isPending: isStarting } = useCreateAgent()
  const { data: userCalls } = useUserCalls(clerkUserId)

  // Handle incoming meeting ID from query parameters
  useEffect(() => {
    const { meetingId } = router.query

    if (meetingId && typeof meetingId === 'string') {
      // Find and auto-select the meeting if user calls are loaded
      if (userCalls && userCalls.length > 0) {
        const matchingCall = userCalls.find((call) => call.meeting_id === meetingId)

        if (matchingCall) {
          // Only select and show toast if this meeting isn't already selected
          // and we haven't shown a toast for this meetingId yet
          if (
            selectedData?.meeting_id !== meetingId &&
            toastShownForMeetingRef.current !== meetingId
          ) {
            setSelectedData(matchingCall)
            toastShownForMeetingRef.current = meetingId
            addToast({
              title: 'Meeting Selected',
              description: `"${matchingCall.meeting_name}" has been selected for the workflow`,
              type: 'success',
              autoClose: true,
              closeAfter: 3000
            })
          }
        } else {
          // Meeting ID not found in user's calls - only show toast once
          if (toastShownForMeetingRef.current !== `not-found-${meetingId}`) {
            toastShownForMeetingRef.current = `not-found-${meetingId}`
            addToast({
              title: 'Meeting Not Found',
              description: 'The requested meeting could not be found in your transcriptions',
              type: 'warning',
              autoClose: true,
              closeAfter: 4000
            })
          }
        }
      }
    }
  }, [router.query, userCalls, selectedData, addToast])

  const canSubmit = prompt.trim().length > 0 && !isStarting && !inputLocked && selectedData !== null

  const {
    data: workflowResp,
    isFetching: isPolling,
    error: workflowError
  } = useQuery<GetWorkflowResponse>({
    queryKey: ['workflows', workflowId],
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

  // Track step status transitions to append logs
  useEffect(() => {
    const steps = workflow?.steps || []
    if (steps.length === 0) return

    const newLogs: string[] = []
    steps.forEach((step, index) => {
      const prev = previousStatusesRef.current[index]
      if (prev !== step.status) {
        const label = step.agent_type || 'step'
        const status = step.status || 'pending'
        newLogs.push(`Step ${index + 1} (${label}) -> ${status}`)
        previousStatusesRef.current[index] = step.status
      }
    })

    if (newLogs.length > 0) {
      setLogs((prevLogs) => [...prevLogs, ...newLogs])
    }
  }, [workflow])

  // Function to aggregate call data
  const aggregateCallData = async (selectedCall: UserCall): Promise<string> => {
    try {
      const callDetails = await getCallDetails(selectedCall.meeting_id)
      const sections = [
        `Meeting: ${selectedCall.meeting_name}`,
        `Call Notes: ${callDetails.meeting_notes || 'No call notes available'}`,
        // Question-answer pairs
        ...(callDetails.cross_questions || []).map(
          (q) => `Q: ${q.question}\nA: ${q.answer || 'No answer provided'}`
        )
      ]
      return sections.filter((section) => section.trim()).join('\n\n---\n\n')
    } catch (error) {
      console.error('Error aggregating call data:', error)
      // Fallback to basic meeting name if API fails
      return `Meeting: ${selectedCall.meeting_name}\nCall Notes: Error loading call details`
    }
  }

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault()

    // Check if meeting is selected
    if (!selectedData) {
      addToast({
        title: 'Meeting Required',
        description: 'Please select a meeting before proceeding',
        type: 'error',
        autoClose: true
      })
      return
    }

    if (!canSubmit) return
    setInputLocked(true)

    try {
      // Aggregate call data
      const aggregatedData = await aggregateCallData(selectedData)

      const payload = {
        prompt: prompt.trim(),
        data: aggregatedData
      }

      startWorkflow(payload, {
        onSuccess: (res) => {
          setWorkflowId(res.workflow_id)
          setPollingStopped(false)
          setLogs((prev) => [...prev, 'Workflow created'])
          setLogs((prev) => [...prev, `Using meeting: ${selectedData.meeting_name}`])
        },
        onError: (err) => {
          console.error('Failed to create workflow:', err)
          setLogs((prev) => [...prev, `Error: Failed to create workflow`])
          addToast({
            title: 'Workflow Error',
            description: 'Failed to create workflow. Please try again.',
            type: 'error',
            autoClose: true
          })
        },
        onSettled: () => {
          setInputLocked(false)
        }
      })
    } catch (error) {
      console.error('Error preparing workflow data:', error)
      addToast({
        title: 'Data Error',
        description: 'Failed to prepare meeting data. Please try again.',
        type: 'error',
        autoClose: true
      })
      setInputLocked(false)
    }
  }

  const handleDataSelect = (data: UserCall) => {
    setSelectedData(data)
    setLogs((prev) => [...prev, `Selected transcription: ${data.meeting_name}`])
  }

  const resetWorkflow = () => {
    setPrompt(DEFAULT_PROMPT)
    setWorkflowId('')
    setInputLocked(false)
    setPollingStopped(false)
    setLogs([])
    setSelectedData(null)
    previousStatusesRef.current = {}
    toastShownForMeetingRef.current = null
    queryClient.removeQueries({ queryKey: ['workflows'] })
  }

  const steps = workflow?.steps || []

  return (
    <Layout title="Workflows – Lawify">
      <div className="flex flex-col items-center justify-center min-h-full bg-gradient-to-br from-blue-50 via-white to-purple-50">
        {/* Animated background blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute -top-40 -right-40 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-10"
            style={{ animation: 'pulse 8s ease-in-out infinite' }}
          />
          <div
            className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-10"
            style={{ animation: 'pulse 12s ease-in-out infinite', animationDelay: '3s' }}
          />
          <div
            className="absolute top-40 left-1/2 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-10"
            style={{ animation: 'pulse 10s ease-in-out infinite', animationDelay: '6s' }}
          />
        </div>

        {/* Content container */}
        <div className="w-full max-w-3xl mx-auto px-4 py-8 z-10">
          {/* Header section */}
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-semibold mb-4">Start a Workflow</h2>

            <div className="flex items-center gap-2">
              {workflowId && (
                <button
                  className="px-4 py-2 text-sm rounded-lg border border-gray-200 hover:bg-gray-50 transition-all duration-200 hover:shadow-md"
                  onClick={() => setPollingStopped((v) => !v)}
                >
                  {pollingStopped ? 'Resume updates' : isPolling ? 'Stop updates' : 'Stop updates'}
                </button>
              )}
              <button
                className="px-4 py-2 text-sm rounded-lg border border-gray-200 hover:bg-gray-50 transition-all duration-200 hover:shadow-md"
                onClick={resetWorkflow}
              >
                New workflow
              </button>
            </div>
          </div>

          {/* Workflow form */}
          <WorkflowForm
            prompt={prompt}
            setPrompt={setPrompt}
            handleSubmit={handleSubmit}
            canSubmit={canSubmit}
            inputLocked={inputLocked}
            onDataSelect={handleDataSelect}
            selectedData={selectedData}
          />

          {/* Workflow Info */}
          {workflow && (
            <CollapsibleCard title="Workflow" animationDelay={300}>
              <div className="mb-4">
                <span className="text-xs text-gray-500">ID: {workflow.workflow_id}</span>
              </div>

              {/* Context display */}
              <div className="mt-4">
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
                      Synthesizing
                    </span>
                    {contextText ? (
                      <div className="text-sm text-gray-700">
                        <span className="font-medium">Context:</span>{' '}
                        <TruncatedText
                          content={contextText}
                          title="Workflow Context"
                          stripHashtags={false}
                          className="inline"
                        />
                      </div>
                    ) : (
                      <div className="text-sm text-gray-600">
                        Analyzing context and preparing workflow...
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CollapsibleCard>
          )}

          {/* Progress */}
          {steps.length > 0 && (
            <div className="mt-6 transform transition-all duration-500 translate-y-0 opacity-100">
              {/* Progress Header */}
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-2">Progress</h2>
                <div className="text-sm text-gray-600">
                  {(() => {
                    const stepsCompleted = steps.filter((s) => s.status === 'completed').length
                    const totalSteps = steps.length
                    return `${stepsCompleted} of ${totalSteps} steps completed`
                  })()}
                </div>
              </div>

              {/* Progressive Steps */}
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
                    const isInProgress = step.status === 'in_progress' || step.status === 'pending'

                    // Calculate step number
                    const stepIndex = steps.findIndex((s) => s === step)
                    const stepNumber = stepIndex + 1

                    const totalSteps = steps.length
                    const isDraftingAgent = step.agent_type?.toLowerCase().includes('drafting')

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
                                {stepNumber} out of {totalSteps}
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
                                    className="text-indigo-600 hover:text-indigo-800 text-sm font-medium hover:underline transition-colors"
                                  >
                                    View more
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
            </div>
          )}

          {/* Activity log */}
          {logs.length > 0 && (
            <CollapsibleCard title="Activity" animationDelay={900} defaultCollapsed={true}>
              <ul className="text-sm text-gray-700 space-y-2">
                {logs.map((l, i) => (
                  <li key={`${l}-${i}`} className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                    <span>{l}</span>
                    <span className="text-xs text-gray-400">{new Date().toLocaleTimeString()}</span>
                  </li>
                ))}
              </ul>
            </CollapsibleCard>
          )}

          {/* Error */}
          {workflowError && (
            <div className="mt-6 bg-red-50/85 backdrop-blur-sm rounded-xl p-4 border border-red-200 shadow-lg">
              <p className="text-sm text-red-600 font-medium">Failed to load workflow updates.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}
