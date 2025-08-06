export const getStatusBadge = (status: string) => {
  const statusConfig = {
    DISPOSED: { bg: 'bg-red-100', text: 'text-red-800', label: 'DISPOSED' },
    PENDING: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'PENDING' },
    ACTIVE: { bg: 'bg-green-100', text: 'text-green-800', label: 'ACTIVE' }
  }

  const config = statusConfig[status as keyof typeof statusConfig] || statusConfig['PENDING']

  return {
    className: `inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.text}`,
    label: config.label
  }
}
