import React from 'react'

interface CaseQueueStatusBadgeProps {
  status: string
}

const CaseQueueStatusBadge: React.FC<CaseQueueStatusBadgeProps> = ({ status }) => {
  // Define styling and text based on status
  const getStatusConfig = () => {
    switch (status) {
      case 'pending':
        return {
          bg: 'bg-yellow-100',
          text: 'text-yellow-800',
          label: 'Pending'
        }
      case 'processing':
        return {
          bg: 'bg-blue-100',
          text: 'text-blue-800',
          label: 'Processing'
        }
      case 'completed':
        return {
          bg: 'bg-green-100',
          text: 'text-green-800',
          label: 'Completed'
        }
      case 'failed':
        return {
          bg: 'bg-red-100',
          text: 'text-red-800',
          label: 'Failed'
        }
      default:
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-800',
          label: status.charAt(0).toUpperCase() + status.slice(1)
        }
    }
  }

  const { bg, text, label } = getStatusConfig()

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${bg} ${text}`}
    >
      {label}
    </span>
  )
}

export default CaseQueueStatusBadge
