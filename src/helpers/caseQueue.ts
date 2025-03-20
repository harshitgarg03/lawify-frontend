import { QueueItem } from '@models/caseSearch'

/**
 * Processes the case queue items and creates a map of CNR numbers to their statuses
 * @param queueItems - Array of queue items from the API response
 * @returns A Map where keys are CNR numbers and values are their statuses
 */
export const createCnrStatusMap = (queueItems: QueueItem[]): Map<string, string> => {
  const cnrStatusMap = new Map<string, string>()

  if (!queueItems || !Array.isArray(queueItems)) {
    return cnrStatusMap
  }

  // Process each queue item and add its CNR number and status to the map
  queueItems.forEach((item) => {
    if (item.cnr_number) {
      cnrStatusMap.set(item.cnr_number, item.status)
    }
  })

  return cnrStatusMap
}

/**
 * Gets the status of a CNR number from the map
 * @param cnrStatusMap - Map of CNR numbers to statuses
 * @param cnrNumber - CNR number to check
 * @returns The status of the CNR number, or undefined if not found
 */
export const getCnrStatus = (
  cnrStatusMap: Map<string, string>,
  cnrNumber: string
): string | undefined => {
  return cnrStatusMap.get(cnrNumber)
}

/**
 * Checks if a CNR number exists in the map
 * @param cnrStatusMap - Map of CNR numbers to statuses
 * @param cnrNumber - CNR number to check
 * @returns True if the CNR number exists in the map, false otherwise
 */
export const isCnrInQueue = (cnrStatusMap: Map<string, string>, cnrNumber: string): boolean => {
  return cnrStatusMap.has(cnrNumber)
}
