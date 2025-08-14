import { useState } from 'react'
import Button from '@components/Button/Button'
import { FiList } from 'react-icons/fi'
import AddOrderModal from '@components/Modal/AddOrderModal'

interface CaseOrdersTabProps {
  orders: Array<{
    order_date: string
    order_details: string
    order_number: string
    file_url?: string
    is_downloaded: boolean
  }>
  onOrderClick?: (url: string, orderNum: string, date: string) => void
  cnrNumber?: string
  onOrdersRefresh?: () => void
}

export const CaseOrdersTab: React.FC<CaseOrdersTabProps> = ({
  orders,
  onOrderClick,
  cnrNumber = '',
  onOrdersRefresh
}) => {
  const [showAddOrderModal, setShowAddOrderModal] = useState(false)

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Orders</h3>
        <Button text="Add Order" onClick={() => setShowAddOrderModal(true)} bg="black" />
      </div>
      {orders && orders.length > 0 ? (
        <div className="space-y-3">
          {orders.map((order, index) => (
            <div
              key={index}
              className={`bg-white border border-border_color-primary rounded-lg p-4 ${
                order.file_url && order.is_downloaded ? 'cursor-pointer hover:bg-gray-50' : ''
              }`}
              onClick={() => {
                if (order.file_url && order.is_downloaded && onOrderClick) {
                  onOrderClick(order.file_url, order.order_number, order.order_date)
                }
              }}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h4 className="font-medium text-gray-900">{order.order_number}</h4>
                    <span className="text-sm text-gray-500">{order.order_date}</span>
                  </div>
                  {order.file_url && order.is_downloaded ? (
                    <p className="text-sm text-primary-600 hover:text-primary-700 mt-2 underline">
                      {order.order_details}
                    </p>
                  ) : (
                    <p className="text-sm text-gray-700 mt-2">{order.order_details}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  {order.file_url && order.is_downloaded ? (
                    <Button
                      text="Download"
                      onClick={() => {
                        const downloadFile = async () => {
                          try {
                            // Fetch the PDF as a blob to force download
                            const response = await fetch(order.file_url!)
                            const blob = await response.blob()

                            // Create object URL and download
                            const url = window.URL.createObjectURL(blob)
                            const link = document.createElement('a')
                            link.href = url
                            link.download = `${order.order_number}.pdf`
                            document.body.appendChild(link)
                            link.click()

                            // Cleanup
                            document.body.removeChild(link)
                            window.URL.revokeObjectURL(url)
                          } catch (error) {
                            console.error('Download failed:', error)
                            // Fallback to opening in new tab if fetch fails
                            window.open(order.file_url!, '_blank')
                          }
                        }
                        downloadFile()
                      }}
                      bg="white"
                    />
                  ) : (
                    <span className="text-sm text-gray-500">Not available</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-gray-50 rounded-lg p-6 text-center">
          <FiList className="mx-auto text-gray-400 text-3xl mb-2" />
          <p className="text-gray-600">No orders found</p>
          <p className="text-sm text-gray-500 mt-1">Court orders will be displayed here</p>
        </div>
      )}

      {/* Add Order Modal */}
      <AddOrderModal
        isOpen={showAddOrderModal}
        onClose={() => setShowAddOrderModal(false)}
        cnrNumber={cnrNumber}
        onOrderAdded={onOrdersRefresh}
      />
    </div>
  )
}
