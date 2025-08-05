import Button from '@components/Button/Button'
import { FiList } from 'react-icons/fi'

interface CaseOrdersTabProps {
  orders: Array<{
    order_date: string
    order_details: string
    order_number: string
    file_url?: string
    is_downloaded: boolean
  }>
}

export const CaseOrdersTab: React.FC<CaseOrdersTabProps> = ({ orders }) => {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Orders</h3>
        <Button text="Add Order" onClick={() => {}} bg="black" />
      </div>
      {orders && orders.length > 0 ? (
        <div className="space-y-3">
          {orders.map((order, index) => (
            <div key={index} className="bg-white border border-border_color-primary rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h4 className="font-medium text-gray-900">{order.order_number}</h4>
                    <span className="text-sm text-gray-500">{order.order_date}</span>
                  </div>
                  <p className="text-sm text-gray-700 mt-2">{order.order_details}</p>
                </div>
                <div className="flex gap-2">
                  {order.file_url && (
                    <Button
                      text="Download"
                      onClick={() => window.open(order.file_url, '_blank')}
                      bg="white"
                    />
                  )}
                  <span
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      order.is_downloaded
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {order.is_downloaded ? 'Downloaded' : 'Available'}
                  </span>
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
    </div>
  )
}
