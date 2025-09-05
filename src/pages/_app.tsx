import '@styles/scrollbar.css'
import '@styles/tailwind.css'
import { ModalProvider, ToastProvider } from '@apideck/components'
import { AppProps } from 'next/app'
import { ClerkProvider } from '@clerk/nextjs'
import { store } from '@redux/store'
import { Provider as ReduxProvider } from 'react-redux'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import ApplicationProvider from '@components/ApplicationProvider'
import { Elements } from '@stripe/react-stripe-js'
import { getStripe } from '@utils/stripe'
import { getClerkPublishableKey } from '@constants/env.constants'
import ContentSidePanel from '@components/Modal/ContentSidePanel'
import NavigationStateClearer from '@components/StateClearing/NavigationStateClearer'

const queryClient = new QueryClient()
const stripePromise = getStripe()

type AppContentProps = {
  Component: AppProps['Component']
  pageProps: AppProps['pageProps']
}

function AppContent({ Component, pageProps }: AppContentProps): React.ReactElement {
  return <Component {...pageProps} />
}

export default function App({ Component, pageProps }: AppProps): React.ReactElement {
  return (
    <ReduxProvider store={store}>
      <QueryClientProvider client={queryClient}>
        <Elements stripe={stripePromise}>
          <ClerkProvider
            publishableKey={getClerkPublishableKey()}
            appearance={{
              elements: {
                footer: 'hidden'
              }
            }}
          >
            <ToastProvider>
              <ModalProvider>
                <ApplicationProvider>
                  <NavigationStateClearer />
                  <AppContent Component={Component} pageProps={pageProps} />
                  <ContentSidePanel />
                </ApplicationProvider>
              </ModalProvider>
            </ToastProvider>
          </ClerkProvider>
        </Elements>
      </QueryClientProvider>
    </ReduxProvider>
  )
}
