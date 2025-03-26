import { useState, useCallback } from 'react'
import { useAddCasesToQueue, useUserCnrQueueStatus } from '@api/caseSearch'
import { createSuccessToast, createErrorToast } from '@helpers/toast'
import { useToast } from '@apideck/components'
import { isCnrInQueue } from '@helpers/caseQueue'

interface Case {
  cnr_no?: string
  cnr_number?: string
  case_type_number_year?: string
  case_number_type_year?: string
}

interface UseMultiCaseSelectionProps {
  userId: number | null
  sourceType: 'advocate_search' | 'party_name_search' | 'case_number_search' | 'cnr_search'
  additionalParams?: Record<string, string>
}

export const useMultiCaseSelection = ({
  userId,
  sourceType,
  additionalParams = {}
}: UseMultiCaseSelectionProps) => {
  const [selectedCases, setSelectedCases] = useState<Set<string>>(new Set())
  const [addingCaseIds, setAddingCaseIds] = useState<Set<string>>(new Set())
  const { addToast } = useToast()

  // Get CNR queue status to check if cases are already in the queue
  const { data: cnrQueueStatusData } = useUserCnrQueueStatus(userId?.toString() || null)

  // Check if a case is already in the queue
  const isCaseInQueue = useCallback(
    (cnrNumber: string) => {
      if (!cnrQueueStatusData || !cnrQueueStatusData.cnrStatusMap) return false
      return isCnrInQueue(cnrQueueStatusData.cnrStatusMap, cnrNumber)
    },
    [cnrQueueStatusData]
  )

  // Add cases to queue mutation
  const { mutate: addCasesToQueue, isPending: isAddingToQueue } = useAddCasesToQueue()

  // Toggle case selection
  const toggleCaseSelection = useCallback((caseItem: Case) => {
    const cnrNumber = caseItem.cnr_no || caseItem.cnr_number || ''
    if (!cnrNumber) return

    setSelectedCases((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(cnrNumber)) {
        newSet.delete(cnrNumber)
      } else {
        newSet.add(cnrNumber)
      }
      return newSet
    })
  }, [])

  // Select all cases on the current page that are not already in the queue
  const selectAllCases = useCallback(
    (cases: Case[]) => {
      setSelectedCases((prev) => {
        const newSet = new Set(prev)
        cases.forEach((caseItem) => {
          const cnrNumber = caseItem.cnr_no || caseItem.cnr_number || ''
          // Only add to selection if it has a CNR number and is not already in the queue
          if (cnrNumber && !isCaseInQueue(cnrNumber)) {
            newSet.add(cnrNumber)
          }
        })
        return newSet
      })
    },
    [isCaseInQueue]
  )

  // Deselect all cases on the current page
  const deselectAllCases = useCallback((cases: Case[]) => {
    setSelectedCases((prev) => {
      const newSet = new Set(prev)
      cases.forEach((caseItem) => {
        const cnrNumber = caseItem.cnr_no || caseItem.cnr_number || ''
        if (cnrNumber) {
          newSet.delete(cnrNumber)
        }
      })
      return newSet
    })
  }, [])

  // Check if all selectable cases on the current page are selected
  const areAllCasesSelected = useCallback(
    (cases: Case[]) => {
      // Filter cases that have CNR numbers and are not already in the queue
      const selectableCases = cases.filter((caseItem) => {
        const cnrNumber = caseItem.cnr_no || caseItem.cnr_number || ''
        return !!cnrNumber && !isCaseInQueue(cnrNumber)
      })

      if (selectableCases.length === 0) return false

      return selectableCases.every((caseItem) => {
        const cnrNumber = caseItem.cnr_no || caseItem.cnr_number || ''
        return selectedCases.has(cnrNumber)
      })
    },
    [selectedCases, isCaseInQueue]
  )

  // Toggle selection for all cases on the current page
  const toggleAllCasesSelection = useCallback(
    (cases: Case[]) => {
      if (areAllCasesSelected(cases)) {
        deselectAllCases(cases)
      } else {
        selectAllCases(cases)
      }
    },
    [areAllCasesSelected, deselectAllCases, selectAllCases]
  )

  // Check if a case is selected
  const isCaseSelected = useCallback(
    (caseItem: Case) => {
      const cnrNumber = caseItem.cnr_no || caseItem.cnr_number || ''
      return selectedCases.has(cnrNumber)
    },
    [selectedCases]
  )

  // Get CNR number from a case object
  const getCaseNumber = useCallback((caseItem: Case) => {
    return caseItem.cnr_no || caseItem.cnr_number || ''
  }, [])

  // Get display name from a case object
  const getCaseDisplayName = useCallback((caseItem: Case) => {
    return caseItem.case_type_number_year || caseItem.case_number_type_year || ''
  }, [])

  // Add selected cases to queue
  const addSelectedCasesToQueue = useCallback(() => {
    if (!userId) {
      createErrorToast(addToast, 'User ID not found. Please log in again.')
      return
    }

    if (selectedCases.size === 0) {
      createErrorToast(addToast, 'Please select at least one case to add to the queue.')
      return
    }

    // Convert Set to Array
    const cnrNumbers = Array.from(selectedCases)

    // Update UI to show cases are being added
    setAddingCaseIds(new Set(cnrNumbers))

    // Prepare params for adding to queue
    const params = {
      cnr_mappings: cnrNumbers.map((cnr) => ({ cnr_number: cnr })),
      user_id: String(userId),
      case_details: {
        source: sourceType,
        ...additionalParams
      }
    }

    // Call the mutation
    addCasesToQueue(params, {
      onSuccess: () => {
        createSuccessToast(addToast, `${cnrNumbers.length} case(s) added to your queue.`)
        // Clear selection after adding to queue
        setSelectedCases(new Set())
        // Remove from loading state
        setAddingCaseIds(new Set())
      },
      onError: (error) => {
        createErrorToast(
          addToast,
          `Failed to add cases to queue: ${
            error instanceof Error ? error.message : 'Unknown error'
          }`
        )
        // Remove from loading state
        setAddingCaseIds(new Set())
      }
    })
  }, [userId, selectedCases, addCasesToQueue, addToast, sourceType, additionalParams])

  // Add single case to queue
  const addSingleCaseToQueue = useCallback(
    (caseItem: Case) => {
      const cnrNumber = getCaseNumber(caseItem)

      if (!cnrNumber) {
        createErrorToast(addToast, 'Case has no CNR number and cannot be added to the queue.')
        return
      }

      if (!userId) {
        createErrorToast(addToast, 'User ID not found. Please log in again.')
        return
      }

      // Update UI to show the case is being added
      setAddingCaseIds((prev) => new Set(prev).add(cnrNumber))

      // Prepare params for adding to queue
      const params = {
        cnr_mappings: [{ cnr_number: cnrNumber }],
        user_id: String(userId),
        case_details: {
          source: sourceType,
          ...additionalParams
        }
      }

      // Call the mutation
      addCasesToQueue(params, {
        onSuccess: () => {
          createSuccessToast(addToast, `Case ${getCaseDisplayName(caseItem)} added to your queue.`)
          // Remove from loading state
          setAddingCaseIds((prev) => {
            const newSet = new Set(prev)
            newSet.delete(cnrNumber)
            return newSet
          })
        },
        onError: (error) => {
          createErrorToast(
            addToast,
            `Failed to add case to queue: ${
              error instanceof Error ? error.message : 'Unknown error'
            }`
          )
          // Remove from loading state
          setAddingCaseIds((prev) => {
            const newSet = new Set(prev)
            newSet.delete(cnrNumber)
            return newSet
          })
        }
      })
    },
    [
      userId,
      getCaseNumber,
      getCaseDisplayName,
      addCasesToQueue,
      addToast,
      sourceType,
      additionalParams
    ]
  )

  // Check if a case is currently being added to queue
  const isCaseBeingAdded = useCallback(
    (caseItem: Case) => {
      const cnrNumber = getCaseNumber(caseItem)
      return addingCaseIds.has(cnrNumber)
    },
    [addingCaseIds, getCaseNumber]
  )

  // Check if any cases are selected
  const hasSelectedCases = selectedCases.size > 0

  // Clear all selections
  const clearSelection = useCallback(() => {
    setSelectedCases(new Set())
  }, [])

  return {
    selectedCases,
    addingCaseIds,
    isAddingToQueue,
    toggleCaseSelection,
    isCaseSelected,
    isCaseBeingAdded,
    addSelectedCasesToQueue,
    addSingleCaseToQueue,
    hasSelectedCases,
    clearSelection,
    getCaseNumber,
    selectAllCases,
    deselectAllCases,
    areAllCasesSelected,
    toggleAllCasesSelection
  }
}
