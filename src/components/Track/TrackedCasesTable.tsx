import React from 'react'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import { useUserCaseQueue } from '@api/caseSearch'
import { DataTable, Column } from '@components/Table'
import { QueueItem } from '@models/caseSearch'
import CaseQueueStatusBadge from '@components/CaseSearch/CaseQueueStatusBadge'
import { useRouter } from 'next/router'
import IconButton from '@components/Button/IconButton'
import { FaFileExport, FaEye } from 'react-icons/fa6'

const TrackedCasesTable: React.FC = () => {
  const router = useRouter()
  // Get user ID from Redux store
  const { clerkUserId } = useSelector((state: RootState) => state.user)

  // Fetch user's case queue
  const { data: queueItems, isLoading, isError, error } = useUserCaseQueue(clerkUserId)

  const handleViewCase = (cnrNumber: string) => {
    router.push(`/track/cases/${cnrNumber}`)
  }

  const handleViewCaseDetails = (cnrNumber: string) => {
    router.push(`/track/cases/details/${cnrNumber}`)
  }

  // Define table columns
  const columns: Column[] = [
    {
      key: 'cnr_number',
      header: 'CNR Number',
      maxWidth: '180px'
    },
    {
      key: 'advocate',
      header: 'Advocate',
      maxWidth: '250px',
      render: (item: QueueItem) => item.advocate_names.join(', ')
    },
    {
      key: 'status',
      header: 'Status',
      maxWidth: '150px',
      render: (item: QueueItem) => <CaseQueueStatusBadge status={item.status} />
    },
    {
      key: 'processed_at',
      header: 'Processed At',
      maxWidth: '200px',
      render: (item: QueueItem) =>
        item.processed_at ? new Date(item.processed_at).toLocaleString() : '-'
    },
    {
      key: 'actions',
      header: 'Actions',
      maxWidth: '150px',
      render: (item: QueueItem) => (
        <div className="flex gap-2">
          <IconButton
            icon={<FaEye />}
            onClick={() => handleViewCaseDetails(item.cnr_number)}
            size={5}
            overrideStyle="hover:bg-blue-100 text-blue-600"
          />
          <IconButton
            icon={<FaFileExport />}
            onClick={() => handleViewCase(item.cnr_number)}
            size={5}
            overrideStyle="hover:bg-gray-100"
          />
        </div>
      )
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
    <div>
      <div className="px-6 py-4 border-b border-border_color-primary">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <h3 className="text-lg font-medium text-gray-800">Tracked Cases</h3>
            <div className="flex items-center mt-1">
              <span className="text-sm font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md">
                {queueItems.length} cases tracked
              </span>
            </div>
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
        paginationClassName="mt-4 px-6"
      />
    </div>
  )
}

export default TrackedCasesTable
