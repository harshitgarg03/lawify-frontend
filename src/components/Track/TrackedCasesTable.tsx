import React from 'react'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useUserCaseQueue } from '@api/caseSearch'
import { DataTable, Column } from '@components/Table'
import { QueueItem } from '@models/caseSearch'
import CaseQueueStatusBadge from '@components/CaseSearch/CaseQueueStatusBadge'

const TrackedCasesTable: React.FC = () => {
  // Get user ID from Redux store
  const { id: userId } = useSelector((state: RootState) => state.user)

  // Fetch user's case queue
  const { data: queueItems, isLoading, isError, error } = useUserCaseQueue(userId)

  // Define table columns
  const columns: Column[] = [
    {
      key: 'cnr_number',
      header: 'CNR Number',
      maxWidth: '180px'
    },
    {
      key: 'status',
      header: 'Status',
      maxWidth: '150px',
      render: (item: QueueItem) => <CaseQueueStatusBadge status={item.status} />
    },
    {
      key: 'added_at',
      header: 'Added At',
      maxWidth: '200px',
      render: (item: QueueItem) => new Date(item.added_at).toLocaleString()
    },
    {
      key: 'processed_at',
      header: 'Processed At',
      maxWidth: '200px',
      render: (item: QueueItem) =>
        item.processed_at ? new Date(item.processed_at).toLocaleString() : '-'
    },
    {
      key: 'error_message',
      header: 'Error Message',
      maxWidth: '300px',
      noWrap: false,
      render: (item: QueueItem) => item.error_message || '-'
    },
    {
      key: 'source',
      header: 'Source',
      maxWidth: '150px',
      render: (item: QueueItem) => item.case_details?.source || '-'
    }
  ]

  if (isLoading) {
    return <div className="p-4 text-center">Loading tracked cases...</div>
  }

  if (isError) {
    return (
      <div className="p-4 text-center text-red-600">
        Error loading tracked cases: {error instanceof Error ? error.message : 'Unknown error'}
      </div>
    )
  }

  if (!queueItems || queueItems.length === 0) {
    return <div className="p-4 text-center text-gray-500">No tracked cases found.</div>
  }

  return (
    <div className="mt-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
        <div>
          <h3 className="text-lg font-medium text-gray-800">Tracked Cases</h3>
          <div className="flex items-center mt-1">
            <span className="text-sm font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md">
              {queueItems.length} cases tracked
            </span>
          </div>
        </div>
      </div>
      <DataTable
        columns={columns}
        data={queueItems}
        keyExtractor={(item: QueueItem) => item.id.toString()}
        noDataMessage="No tracked cases found."
        paginated={true}
        defaultItemsPerPage={10}
        paginationClassName="mt-4"
      />
    </div>
  )
}

export default TrackedCasesTable
