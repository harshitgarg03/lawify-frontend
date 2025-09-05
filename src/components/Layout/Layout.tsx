import Head from 'next/head'
import { ReactNode } from 'react'
import Footer from '@components/Layout/Footer'
import Header from '@components/Layout/Header'
import StepIndicator from '@components/StepIndicator/StepIndicator'
import { META_DEFAULT_PROPS } from '@constants/meta.constants'

type LayoutProps = {
  children: ReactNode
  title?: string
  description?: string
  favicon?: string
  showStepIndicator?: boolean
  currentStepId?: string
  topPanel?: ReactNode
  bottomPanel?: ReactNode
  enableScrollableContent?: boolean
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

// Process steps definition - centralized for all pages
const processSteps = [
  { id: 'share', label: 'Share Your Story' },
  { id: 'upload', label: 'Upload Documents' },
  { id: 'advice', label: 'Next Steps' }
]

const Layout = ({
  children,
  title,
  description,
  favicon,
  showStepIndicator = false,
  currentStepId,
  topPanel,
  bottomPanel,
  enableScrollableContent = false
}: LayoutProps) => {
  return (
    <div className="font-basier-circle flex flex-col h-screen bg-bg_color-page">
      <Meta
        title={title ?? META_DEFAULT_PROPS.title}
        description={description ?? META_DEFAULT_PROPS.description}
        favicon={favicon ?? META_DEFAULT_PROPS.favicon}
      />

      <Header />

      {/* Step Indicator - shown on process pages */}
      {showStepIndicator && (
        <div className="bg-bg_color-page pt-8">
          <div className="flex justify-center mb-16">
            <StepIndicator steps={processSteps} variant="pill" currentStepId={currentStepId} />
          </div>
        </div>
      )}

      {/* Top panel - fixed header section for page titles */}
      {topPanel && <div className="flex-shrink-0 bg-bg_color-page">{topPanel}</div>}

      {/* Main content area - conditional three-section structure */}
      {topPanel || (enableScrollableContent && bottomPanel) ? (
        <div className="flex-grow bg-bg_color-page h-full flex flex-col">
          {/* Flexible main content */}
          <div
            className={`flex-1 ${enableScrollableContent ? 'overflow-y-auto scrollbar-hide' : ''}`}
          >
            {children}
          </div>

          {/* Fixed bottom panel */}
          {bottomPanel && <div className="flex-shrink-0">{bottomPanel}</div>}
        </div>
      ) : (
        <div className="flex-grow bg-bg_color-page h-full">{children}</div>
      )}

      {!bottomPanel && <Footer />}
    </div>
  )
}

export default Layout
