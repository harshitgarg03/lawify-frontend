import { ReactNode, useState } from 'react'
import Layout from '@components/Layout/Layout'
import TrackSidebar from '@components/Track/TrackSidebar'
import { FiMenu, FiChevronLeft } from 'react-icons/fi'

interface TrackLayoutProps {
  children: ReactNode
}

const TrackLayout = ({ children }: TrackLayoutProps) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => !prev)
  }

  return (
    <Layout>
      <div className="flex h-full relative">
        {/* Sidebar with transition */}
        <div
          className={`transition-all duration-300 ease-in-out border-r border-gray-200 h-full relative ${
            sidebarCollapsed ? 'w-0 opacity-0 overflow-hidden' : 'w-64 opacity-100'
          }`}
        >
          <div className="w-64">
            <TrackSidebar />
          </div>

          {/* Toggle button inside sidebar */}
          <button
            onClick={toggleSidebar}
            className="absolute top-4 right-[-12px] bg-white p-2 rounded-full shadow-md hover:shadow-lg transition-all z-50 border border-gray-200"
            title="Hide navigation"
          >
            <FiChevronLeft
              size={18}
              className={`transition-transform duration-300 ${
                sidebarCollapsed ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        {/* Toggle button when sidebar is collapsed - positioned at center-left */}
        {sidebarCollapsed && (
          <div className="absolute top-1/2 left-0 transform -translate-y-1/2 z-10">
            <button
              onClick={toggleSidebar}
              className="bg-white p-2 rounded-r-md shadow-md hover:shadow-lg transition-all border border-gray-200 border-l-0"
              title="Show navigation"
            >
              <FiMenu size={18} />
            </button>
          </div>
        )}

        {/* Main content */}
        <div className="flex-1 overflow-auto transition-all duration-300">{children}</div>
      </div>
    </Layout>
  )
}

export default TrackLayout
