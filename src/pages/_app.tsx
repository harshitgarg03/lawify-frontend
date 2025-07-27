process.env.CLERK_API_URL = 'https://api.clerk.com'
process.env.CLERK_FRONTEND_API = 'moving-sturgeon-62.clerk.accounts.dev'

import '@styles/scrollbar.css'
import '@styles/tailwind.css'
import { ModalProvider, ToastProvider } from '@apideck/components'
import { AppProps } from 'next/app'
import { MessagesProvider } from '@hooks/useMessages'
import { ChatToolsProvider } from '@hooks/useChatTools'
import { ClerkProvider } from '@clerk/nextjs'
import { store } from '@redux/store'
import { Provider as ReduxProvider } from 'react-redux'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useKeyboardShortcuts } from '@hooks/useKeyboardShortcuts'
import ApplicationProvider from '@components/ApplicationProvider'
import { Elements } from '@stripe/react-stripe-js'
import { getStripe } from '@utils/stripe'

const queryClient = new QueryClient()
const stripePromise = getStripe()

type AppContentProps = {
  Component: AppProps['Component']
  pageProps: AppProps['pageProps']
}

function AppContent({ Component, pageProps }: AppContentProps): React.ReactElement {
  useKeyboardShortcuts()

  return <Component {...pageProps} />
}

export default function App({ Component, pageProps }: AppProps): React.ReactElement {
  return (
    <ReduxProvider store={store}>
      <QueryClientProvider client={queryClient}>
        <Elements stripe={stripePromise}>
          <ClerkProvider
            publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
            appearance={{
              elements: {
                footer: 'hidden'
              }
            }}
          >
            <ToastProvider>
              <ModalProvider>
                <ChatToolsProvider>
                  <MessagesProvider>
                    <ApplicationProvider>
                      <AppContent Component={Component} pageProps={pageProps} />
                    </ApplicationProvider>
                  </MessagesProvider>
                </ChatToolsProvider>
              </ModalProvider>
            </ToastProvider>
          </ClerkProvider>
        </Elements>
      </QueryClientProvider>
    </ReduxProvider>
  )
}
