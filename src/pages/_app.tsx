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

const queryClient = new QueryClient()

type AppContentProps = {
  Component: AppProps['Component']
  pageProps: AppProps['pageProps']
}

function AppContent({ Component, pageProps }: AppContentProps): React.ReactElement {
  useKeyboardShortcuts()

  return <Component {...pageProps} />
}

export default function App({ Component, pageProps }: AppProps): React.ReactElement {
  // Get the publishable key with a fallback for build time
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || 'pk_test_fallback'

  // During build time, if no publishable key is available, render without Clerk
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && typeof window === 'undefined') {
    // This is during build time (server-side) and no key is available
    return (
      <ReduxProvider store={store}>
        <QueryClientProvider client={queryClient}>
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
        </QueryClientProvider>
      </ReduxProvider>
    )
  }

  return (
    <ReduxProvider store={store}>
      <QueryClientProvider client={queryClient}>
        <ClerkProvider
          publishableKey={publishableKey}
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
      </QueryClientProvider>
    </ReduxProvider>
  )
}
