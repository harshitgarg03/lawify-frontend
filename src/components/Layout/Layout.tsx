import Head from 'next/head'
import { ReactNode } from 'react'
import Footer from '@components/Layout/Footer'
import Header from '@components/Layout/Header'
import Sidebar from '@components/Layout/Sidebar'
import { META_DEFAULT_PROPS } from '@constants/meta.constants'
import { useSelector } from 'react-redux'
import { RootState } from '@redux/store'
import TrackSectionSidebar from '@components/Track/TrackSectionSidebar'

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
  const { isSidebarOpen, sidebarMode, activeSectionSidebar } = useSelector((state: RootState) => state.config)

  return (
    <div className="font-basier-circle flex min-h-screen max-h-screen bg-bg_color-page">
      <Meta
        title={title ?? META_DEFAULT_PROPS.title}
        description={description ?? META_DEFAULT_PROPS.description}
        favicon={favicon ?? META_DEFAULT_PROPS.favicon}
      />

      {/* Main Sidebar */}
      {isSidebarOpen && (
        <div className={sidebarMode === 'section' ? 'w-16' : 'w-64'}>
          <Sidebar />
        </div>
      )}

      {/* Section Sidebar */}
      {activeSectionSidebar === 'track' && (
        <div className="w-64">
          <TrackSectionSidebar />
        </div>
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
