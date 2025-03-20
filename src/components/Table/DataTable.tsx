import React, { useState, useEffect, useRef } from 'react'
import { IoIosArrowBack, IoIosArrowForward } from 'react-icons/io'
import SearchableDropdown from '@components/Dropdown/SearchableDropdown'

// Maximum number of rows to display before enabling vertical scrolling
const MAX_ROWS_BEFORE_SCROLL = 10

export interface Column {
  key: string
  header: string | (() => React.ReactNode)
  render?: (item: any, index: number) => React.ReactNode
  maxWidth?: string // Optional max width for the column
  noWrap?: boolean // Whether to prevent text wrapping (default true)
}

export interface DataTableProps {
  columns: Column[]
  data: any[]
  keyExtractor?: (item: any, index: number) => string
  noDataMessage?: string
  className?: string
  headerClassName?: string
  rowClassName?: (item: any, index: number) => string | undefined
  tableHeight?: string // Custom height for the table (overrides automatic calculation)
  defaultMaxColumnWidth?: string // Default max width for columns if not specified

  // Simplified pagination props
  paginated?: boolean
  defaultItemsPerPage?: number
  totalItems?: number // For server-side pagination
  paginationClassName?: string
  itemsPerPageOptions?: { value: string; label: string }[]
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
  tableHeight, // Now optional, will calculate dynamically if not provided
  defaultMaxColumnWidth = '200px', // Default max width for columns
  paginated = false,
  defaultItemsPerPage = 10,
  totalItems,
  paginationClassName = '',
  itemsPerPageOptions = [10, 25, 50, 100].map((num) => ({
    value: num.toString(),
    label: num.toString()
  }))
}) => {
  // Internal pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(defaultItemsPerPage)
  const [selectedItemsPerPageOption, setSelectedItemsPerPageOption] = useState(() => {
    const defaultOption = itemsPerPageOptions.find(
      (option) => parseInt(option.value) === defaultItemsPerPage
    )
    return defaultOption || itemsPerPageOptions[0]
  })

  // References for height calculation
  const tableRef = useRef<HTMLDivElement>(null)
  const [calculatedHeight, setCalculatedHeight] = useState<string | null>(null)

  // Handle pagination
  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleItemsPerPageChange = (option: { value: string; label: string } | null) => {
    if (option) {
      const newItemsPerPage = parseInt(option.value, 10)
      setItemsPerPage(newItemsPerPage)
      setSelectedItemsPerPageOption(option)
      setCurrentPage(1) // Reset to first page when changing items per page
    }
  }

  // Calculate pagination values
  const actualTotalItems = totalItems ?? data.length
  const totalPages = Math.ceil(actualTotalItems / itemsPerPage)
  const showPagination = paginated && totalPages > 1

  // Get current page data
  const currentData = paginated
    ? data.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
    : data

  // Determine if vertical scrolling should be applied - now based on currentData.length
  const shouldApplyVerticalScroll = currentData.length > MAX_ROWS_BEFORE_SCROLL

  // Determine the height to use - custom prop or calculated
  const effectiveHeight = tableHeight ?? calculatedHeight ?? '500px'

  // Reset to page 1 when data or itemsPerPage changes
  useEffect(() => {
    setCurrentPage(1)
  }, [data, itemsPerPage])

  // Calculate height based on the first MAX_ROWS_BEFORE_SCROLL rows
  useEffect(() => {
    if (tableRef.current && currentData.length > MAX_ROWS_BEFORE_SCROLL && !tableHeight) {
      // Get all rows including header
      const rows = tableRef.current.querySelectorAll('tr')
      const headerHeight = rows[0]?.offsetHeight || 0

      // Collect heights of rows (excluding header)
      const heights: number[] = []
      for (let i = 1; i <= Math.min(MAX_ROWS_BEFORE_SCROLL, rows.length - 1); i++) {
        if (rows[i]) {
          heights.push(rows[i].offsetHeight)
        }
      }

      if (heights.length > 0) {
        // Calculate total height of MAX_ROWS_BEFORE_SCROLL rows plus header
        const totalHeight = headerHeight + heights.reduce((sum, height) => sum + height, 0)
        // Add a small buffer (2px) for borders
        setCalculatedHeight(`${totalHeight + 2}px`)
      }
    }
  }, [currentData, tableHeight])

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
      <div className="border rounded-md overflow-hidden shadow-sm">
        {/* Horizontal scroll container */}
        <div className="overflow-x-auto w-full">
          {/* Vertical scroll container (height is applied here) */}
          <div
            ref={tableRef}
            className={shouldApplyVerticalScroll ? 'overflow-y-auto border-b border-gray-200' : ''}
            style={
              shouldApplyVerticalScroll
                ? { maxHeight: effectiveHeight, height: effectiveHeight }
                : {}
            }
          >
            <table className="min-w-full divide-y divide-gray-200">
              <thead className={`${headerClassName} sticky top-0 z-10`}>
                <tr className="border-b border-gray-200">
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      className={`px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider ${
                        column.key === 'selection' ? 'w-14 text-center' : ''
                      } ${column.key === 'actions' ? 'w-28 text-center' : ''}`}
                      style={{
                        maxWidth: column.maxWidth || defaultMaxColumnWidth,
                        width:
                          column.key === 'selection'
                            ? '56px'
                            : column.key === 'actions'
                            ? '112px'
                            : undefined
                      }}
                    >
                      {typeof column.header === 'function' ? column.header() : column.header}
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
                        className={`px-6 py-4 text-sm text-gray-900 ${
                          column.key === 'selection' ? 'w-14 text-center' : ''
                        } ${column.key === 'actions' ? 'w-28 text-center' : ''}`}
                        style={{
                          maxWidth: column.maxWidth || defaultMaxColumnWidth,
                          width:
                            column.key === 'selection'
                              ? '56px'
                              : column.key === 'actions'
                              ? '112px'
                              : undefined,
                          whiteSpace: column.noWrap !== false ? 'nowrap' : 'normal',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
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
        </div>
      </div>

      {showPagination && (
        <div
          className={`flex flex-col sm:flex-row justify-between items-center mt-4 text-sm ${paginationClassName}`}
        >
          <div className="flex items-center mb-4 sm:mb-0">
            <span className="text-gray-600 mr-2">Rows per page:</span>
            <div className="w-24">
              <SearchableDropdown
                options={itemsPerPageOptions}
                value={selectedItemsPerPageOption}
                onChange={handleItemsPerPageChange}
                placeholder="Rows"
              />
            </div>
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
              {getPageNumbers().map((page) =>
                typeof page === 'number' ? (
                  <button
                    key={page}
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
                  <span key={page} className="px-2 mx-1">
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
