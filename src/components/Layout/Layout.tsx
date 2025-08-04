import Head from 'next/head'
import { ReactNode } from 'react'
import Footer from '@components/Layout/Footer'
import Header from '@components/Layout/Header'
import Sidebar from '@components/Layout/Sidebar'
import { META_DEFAULT_PROPS } from '@constants/meta.constants'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '@redux/store'
import TrackSectionSidebar from '@components/Track/TrackSectionSidebar'
import { toggleSectionSidebarCollapse } from '@redux/slices/configSlice'
import { FiChevronRight, FiSidebar } from 'react-icons/fi'

type LayoutProps = {
  children: ReactNode
  title?: string
  description?: string
  favicon?: string
}

type MetaProps = Omit<LayoutProps, 'children'>

const Meta = ({ title, description, favicon }: MetaProps) => (
  <Head>
    <title>{title}</title>
    <meta name="description" content={description}></meta>
    <meta charSet="utf-8" />
    <meta name="viewport" content="initial-scale=1.0, width=device-width" />
    <link rel="icon" href={favicon} />
  </Head>
)

const Layout = ({ children, title, description, favicon }: LayoutProps) => {
  const { sidebarMode, activeSectionSidebar, isSectionSidebarCollapsed } = useSelector(
    (state: RootState) => state.config
  )
  const dispatch = useDispatch()

  return (
    <div className="font-basier-circle flex min-h-screen max-h-screen bg-bg_color-page relative">
      <Meta
        title={title ?? META_DEFAULT_PROPS.title}
        description={description ?? META_DEFAULT_PROPS.description}
        favicon={favicon ?? META_DEFAULT_PROPS.favicon}
      />

      {/* Main Sidebar - Always visible, either full width or collapsed to icons */}
      <div className={sidebarMode === 'full' ? 'w-64' : 'w-16'}>
        <Sidebar />
      </div>

      {/* Section Sidebar or Toggle Bar */}
      {activeSectionSidebar && (
        <>
          {!isSectionSidebarCollapsed ? (
            // Full Section Sidebar
            <div className="w-64 border-r border-border_color-primary">
              {activeSectionSidebar === 'track' && <TrackSectionSidebar />}
              {activeSectionSidebar !== 'track' && (
                <div className="w-64 bg-bg_color-sidebar h-full">
                  <div className="p-4 border-b border-border_color-primary">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-semibold capitalize">{activeSectionSidebar}</h2>
                      <button
                        onClick={() => dispatch(toggleSectionSidebarCollapse())}
                        className="p-1 hover:bg-bg_color-hover rounded"
                        title="Collapse section sidebar"
                      >
                        <FiSidebar size={18} />
                      </button>
                    </div>
                    <p className="text-sm text-text_color-secondary">
                      Section sidebar for {activeSectionSidebar}
                    </p>
                  </div>
                  <div className="p-4">
                    <p className="text-sm text-text_color-secondary">
                      This section sidebar is coming soon...
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            // Collapsed Toggle Bar
            <div className="w-6 bg-gray-100 border-r border-border_color-primary flex items-center justify-center relative">
              <button
                onClick={() => dispatch(toggleSectionSidebarCollapse())}
                className="bg-white p-1.5 rounded-full shadow-sm hover:shadow-md transition-all border border-gray-200 hover:bg-gray-50"
                title="Expand section sidebar"
              >
                <FiChevronRight size={14} />
              </button>
            </div>
          )}
        </>
      )}

      {/* Main Content */}
      <div className="flex flex-col flex-grow max-h-screen overflow-y-auto">
        <Header />
        <div className="flex-grow bg-bg_color-page">{children}</div>
        <Footer />
      </div>
    </div>
  )
}

export default Layout
