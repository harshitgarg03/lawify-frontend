import { useEffect, useMemo, useRef, useState } from 'react'
import Layout from '@components/Layout/Layout'
import { useCreateAgent } from '@api/agents'
import { getWorkflowById } from '@api/workflows'
import type { GetWorkflowResponse, WorkflowStep } from '@api/workflows'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { FiLoader, FiCheckCircle, FiAlertCircle } from 'react-icons/fi'

const StatusIcon = ({ status }: { status?: string }) => {
  if (!status || status === 'pending' || status === 'in_progress') {
    return (
      <span className="text-yellow-500 animate-spin">
        <FiLoader className="w-5 h-5" />
      </span>
    )
  }

  if (status === 'completed' || status === 'done' || status === 'success') {
    return (
      <span className="text-green-600">
        <FiCheckCircle className="w-5 h-5" />
      </span>
    )
  }

  return (
    <span className="text-red-600">
      <FiAlertCircle className="w-5 h-5" />
    </span>
  )
}

export default function WorkflowsPage(): React.ReactElement {
  const queryClient = useQueryClient()
  const [prompt, setPrompt] = useState('')
  const [workflowId, setWorkflowId] = useState<string>('')
  const [inputLocked, setInputLocked] = useState(false)
  const [pollingStopped, setPollingStopped] = useState(false)
  const [showFullContext, setShowFullContext] = useState(false)
  const [logs, setLogs] = useState<string[]>([])

  const previousStatusesRef = useRef<Record<number, string | undefined>>({})

  const { mutate: startWorkflow, isPending: isStarting } = useCreateAgent()

  const canSubmit = prompt.trim().length > 0 && !isStarting && !inputLocked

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
  const contextSnippet = useMemo(() => contextText.slice(0, 100), [contextText])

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

  const handleSubmit = () => {
    if (!canSubmit) return
    setInputLocked(true)
    startWorkflow(
      { prompt: prompt.trim(), data: 'this is just some test data' },
      {
        onSuccess: (res) => {
          setWorkflowId(res.workflow_id)
          setPollingStopped(false)
          setLogs((prev) => [...prev, 'Workflow created'])
        },
        onError: (err) => {
          console.error(err)
          setInputLocked(false)
        }
      }
    )
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const resetWorkflow = () => {
    setPrompt('')
    setWorkflowId('')
    setInputLocked(false)
    setPollingStopped(false)
    setShowFullContext(false)
    setLogs([])
    previousStatusesRef.current = {}
    queryClient.removeQueries({ queryKey: ['workflows'] })
  }

  const steps = workflow?.steps || []

  return (
    <Layout title="Workflows – Lexi">
      <div className="max-w-3xl mx-auto px-4 py-10">
        {/* Hero / Prompt input */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-semibold">Start a workflow</h1>
            <div className="flex items-center gap-2">
              {workflowId && (
                <button
                  className="px-3 py-1.5 text-sm rounded-md border border-gray-300 hover:bg-gray-50"
                  onClick={() => setPollingStopped((v) => !v)}
                >
                  {pollingStopped ? 'Resume updates' : isPolling ? 'Stop updates' : 'Stop updates'}
                </button>
              )}
              <button
                className="px-3 py-1.5 text-sm rounded-md border border-gray-300 hover:bg-gray-50"
                onClick={resetWorkflow}
              >
                New workflow
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Prompt</label>
            <textarea
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 min-h-[100px]"
              placeholder="Describe what you want Lexi to do..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={inputLocked}
            />
            <div className="flex items-center justify-between mt-3">
              <p className="text-xs text-gray-500">
                Press Enter to submit, Shift+Enter for new line
              </p>
              <button
                className="px-4 py-2 rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
                onClick={handleSubmit}
                disabled={!canSubmit}
              >
                {isStarting ? 'Starting…' : 'Start workflow'}
              </button>
            </div>
          </div>
        </div>

        {/* Meta / Context */}
        {workflow && (
          <div className="mt-6 bg-white border border-gray-200 rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Workflow</h2>
              <span className="text-xs text-gray-500">ID: {workflow.workflow_id}</span>
            </div>
            <div className="mt-4">
              <div className="text-sm text-gray-600">
                {!contextText && <span>Context: synthesizing…</span>}
                {!!contextText && (
                  <div>
                    <span className="font-medium mr-1">Context:</span>
                    <span>
                      {showFullContext ? contextText : contextSnippet}
                      {contextText.length > 100 && !showFullContext && '…'}
                    </span>
                    {contextText.length > 100 && (
                      <button
                        className="ml-2 text-indigo-600 hover:underline"
                        onClick={() => setShowFullContext((v) => !v)}
                      >
                        {showFullContext ? 'Show less' : 'Show more'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Steps */}
        {steps.length > 0 && (
          <div className="mt-6 bg-white border border-gray-200 rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold mb-4">Progress</h3>
            <div className="space-y-3">
              {steps.map((step, idx) => (
                <div key={`${step.agent_type}-${idx}`} className="flex items-start gap-3">
                  <div className="mt-0.5">
                    <StatusIcon status={step.status} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium capitalize">
                        {step.agent_type || 'step'}
                      </span>
                      <span className="text-xs text-gray-500">{step.status || 'pending'}</span>
                    </div>
                    {!!step.prompt && (
                      <div className="text-xs text-gray-500 mt-1">{step.prompt}</div>
                    )}
                    {!!step.notes && <div className="text-xs text-gray-500">{step.notes}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Activity log */}
        {logs.length > 0 && (
          <div className="mt-6 bg-white border border-gray-200 rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold mb-4">Activity</h3>
            <ul className="text-sm text-gray-700 list-disc pl-5 space-y-1">
              {logs.map((l, i) => (
                <li key={`${l}-${i}`}>{l}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Error */}
        {workflowError && (
          <div className="mt-6 text-sm text-red-600">Failed to load workflow updates.</div>
        )}
      </div>
    </Layout>
  )
}
