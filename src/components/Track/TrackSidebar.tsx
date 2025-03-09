import { useState } from 'react'
import { useRouter } from 'next/router'
import { TRACK_NAVIGATION_ITEMS, TrackNavigationItem } from '@constants/track.constants'
import { FiChevronDown, FiChevronRight } from 'react-icons/fi'

const TrackSidebar = () => {
  const router = useRouter()
  const currentPath = router.pathname
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({
    // Default expand the Cases menu item if we're on a cases page
    Cases: currentPath.includes('/track/cases')
  })

  const toggleExpand = (label: string) => {
    setExpandedItems((prev) => ({
      ...prev,
      [label]: !prev[label]
    }))
  }

  const renderNavItem = (item: TrackNavigationItem, level = 0) => {
    const isActive = currentPath === item.route
    const hasSubItems = item.subItems && item.subItems.length > 0
    const isExpanded = expandedItems[item.label] || false

    // Check if any subitems are active to highlight parent
    const isChildActive =
      hasSubItems &&
      (item.subItems || []).some(
        (subItem) => currentPath === subItem.route || currentPath.startsWith(subItem.route)
      )

    return (
      <div key={item.label} className="mb-1">
        <div
          className={`flex items-center px-4 py-2 rounded-md cursor-pointer
            ${isActive || isChildActive ? 'bg-gray-200 text-primary-600' : 'hover:bg-gray-100'}
            ${level > 0 ? 'ml-6' : ''}`}
          onClick={() => {
            if (hasSubItems) {
              toggleExpand(item.label)
            } else {
              item.onClick(router)()
            }
          }}
        >
          <span className="mr-3">
            <item.icon size={18} />
          </span>
          <span className="flex-grow">{item.label}</span>
          {hasSubItems && (
            <span>{isExpanded ? <FiChevronDown size={18} /> : <FiChevronRight size={18} />}</span>
          )}
        </div>

        {/* Render sub-items if expanded */}
        {hasSubItems && isExpanded && (
          <div className="mt-1">
            {(item.subItems || []).map((subItem) => renderNavItem(subItem, level + 1))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="w-64 bg-white border-r h-full">
      <div className="p-4">
        <h2 className="text-lg font-semibold mb-4">Track Navigation</h2>
        <div className="space-y-1">{TRACK_NAVIGATION_ITEMS.map((item) => renderNavItem(item))}</div>
      </div>
    </div>
  )
}

export default TrackSidebar
