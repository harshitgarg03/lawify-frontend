import React, { useState, useEffect } from 'react'
import { IoIosArrowBack, IoIosArrowForward } from 'react-icons/io'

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

  // Pagination props
  paginated?: boolean
  itemsPerPage?: number
  currentPage?: number
  onPageChange?: (page: number) => void
  onItemsPerPageChange?: (itemsPerPage: number) => void
  paginationControlled?: boolean // If true, parent component controls pagination state
  totalItems?: number // For server-side pagination
  paginationClassName?: string
  itemsPerPageOptions?: number[] // Options for items per page dropdown
}

/**
 * A reusable data table component that renders data in a tabular format
 * with optional pagination support
 */
const DataTable: React.FC<DataTableProps> = ({
  columns,
  data,
  keyExtractor,
  noDataMessage = 'No data available',
  className = '',
  headerClassName = 'bg-gray-50',
  rowClassName = () => 'hover:bg-gray-50',
  paginated = false,
  itemsPerPage: externalItemsPerPage = 10,
  currentPage: externalCurrentPage = 1,
  onPageChange,
  onItemsPerPageChange,
  paginationControlled = false,
  totalItems,
  paginationClassName = '',
  itemsPerPageOptions = [10, 25, 50, 100]
}) => {
  // Internal pagination state (used if paginationControlled is false)
  const [currentPage, setCurrentPage] = useState(externalCurrentPage)
  const [itemsPerPage, setItemsPerPage] = useState(externalItemsPerPage)

  // Reset to page 1 when data or itemsPerPage changes
  useEffect(() => {
    if (!paginationControlled) {
      setCurrentPage(1)
    }
  }, [data, itemsPerPage, paginationControlled])

  // Update internal state when external props change
  useEffect(() => {
    if (paginationControlled) {
      setCurrentPage(externalCurrentPage)
      setItemsPerPage(externalItemsPerPage)
    }
  }, [externalCurrentPage, externalItemsPerPage, paginationControlled])

  // Handle pagination
  const handlePageChange = (page: number) => {
    if (paginationControlled) {
      onPageChange?.(page)
    } else {
      setCurrentPage(page)
    }
  }

  const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newItemsPerPage = parseInt(e.target.value, 10)
    if (paginationControlled) {
      onItemsPerPageChange?.(newItemsPerPage)
    } else {
      setItemsPerPage(newItemsPerPage)
    }
  }

  // Calculate pagination values
  const actualTotalItems = totalItems || data.length
  const totalPages = Math.ceil(actualTotalItems / itemsPerPage)
  const showPagination = paginated && totalPages > 1

  // Get current page data
  const currentData = paginationControlled
    ? data // If controlled, assume data is already paginated
    : data.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pageNumbers: (number | string)[] = []
    const maxVisiblePages = 5

    if (totalPages <= maxVisiblePages) {
      // Show all pages if we have fewer than maxVisiblePages
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i)
      }
    } else {
      // Always show first page
      pageNumbers.push(1)

      // Determine range to show around current page
      let start = Math.max(2, currentPage - 1)
      let end = Math.min(totalPages - 1, currentPage + 1)

      // Adjust range to always show 3 pages when possible
      if (currentPage <= 2) {
        end = Math.min(4, totalPages - 1)
      } else if (currentPage >= totalPages - 1) {
        start = Math.max(2, totalPages - 3)
      }

      // Add ellipsis if needed before middle pages
      if (start > 2) {
        pageNumbers.push('...')
      }

      // Add middle pages
      for (let i = start; i <= end; i++) {
        pageNumbers.push(i)
      }

      // Add ellipsis if needed after middle pages
      if (end < totalPages - 1) {
        pageNumbers.push('...')
      }

      // Always show last page
      pageNumbers.push(totalPages)
    }

    return pageNumbers
  }

  if (!data || data.length === 0) {
    return <div className="p-4 text-center text-gray-500">{noDataMessage}</div>
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="border rounded-md overflow-hidden">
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
            {currentData.map((item, index) => (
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

      {showPagination && (
        <div
          className={`flex flex-col sm:flex-row justify-between items-center mt-4 text-sm ${paginationClassName}`}
        >
          <div className="flex items-center mb-4 sm:mb-0">
            <span className="text-gray-600 mr-2">Rows per page:</span>
            <select
              value={itemsPerPage}
              onChange={handleItemsPerPageChange}
              className="border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary-400"
            >
              {itemsPerPageOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <span className="ml-4 text-gray-600">
              Showing {Math.min((currentPage - 1) * itemsPerPage + 1, actualTotalItems)} -{' '}
              {Math.min(currentPage * itemsPerPage, actualTotalItems)} of {actualTotalItems}
            </span>
          </div>

          <div className="flex items-center">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-400 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Previous page"
            >
              <IoIosArrowBack className={currentPage === 1 ? 'text-gray-300' : 'text-gray-700'} />
            </button>

            <div className="flex items-center mx-2">
              {getPageNumbers().map((page, index) =>
                typeof page === 'number' ? (
                  <button
                    key={index}
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-1 rounded-md mx-1 focus:outline-none focus:ring-2 focus:ring-primary-400 ${
                      currentPage === page
                        ? 'bg-primary-100 text-primary-700 font-medium'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {page}
                  </button>
                ) : (
                  <span key={index} className="px-2 mx-1">
                    {page}
                  </span>
                )
              )}
            </div>

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-400 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Next page"
            >
              <IoIosArrowForward
                className={currentPage === totalPages ? 'text-gray-300' : 'text-gray-700'}
              />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DataTable
