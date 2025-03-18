import React from 'react'

export interface Column {
  key: string
  header: string
  render?: (item: any, index: number) => React.ReactNode
}

export interface DataTableProps {
  columns: Column[]
  data: any[]
  keyExtractor?: (item: any, index: number) => string
  noDataMessage?: string
  className?: string
  headerClassName?: string
  rowClassName?: (item: any, index: number) => string | undefined
}

/**
 * A reusable data table component that renders data in a tabular format
 */
const DataTable: React.FC<DataTableProps> = ({
  columns,
  data,
  keyExtractor,
  noDataMessage = 'No data available',
  className = '',
  headerClassName = 'bg-gray-50',
  rowClassName = () => 'hover:bg-gray-50'
}) => {
  if (!data || data.length === 0) {
    return <div className="p-4 text-center text-gray-500">{noDataMessage}</div>
  }

  return (
    <div className={`border rounded-md overflow-hidden ${className}`}>
      <table className="min-w-full divide-y divide-gray-200">
        <thead className={headerClassName}>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {data.map((item, index) => (
            <tr
              key={keyExtractor ? keyExtractor(item, index) : index}
              className={rowClassName(item, index)}
            >
              {columns.map((column) => (
                <td
                  key={`${column.key}-${index}`}
                  className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                >
                  {(() => {
                    if (column.render) {
                      return column.render(item, index)
                    } else if (item[column.key] !== undefined) {
                      return item[column.key]
                    } else {
                      return 'N/A'
                    }
                  })()}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default DataTable
