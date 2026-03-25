import '@styles/scrollbar.css'
import '@styles/tailwind.css'
import { ModalProvider, ToastProvider } from '@apideck/components'
import { AppProps } from 'next/app'
import { store } from '@redux/store'
import { Provider as ReduxProvider } from 'react-redux'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import ApplicationProvider from '@components/ApplicationProvider'
import ContentSidePanel from '@components/Modal/ContentSidePanel'
import NavigationStateClearer from '@components/StateClearing/NavigationStateClearer'

const queryClient = new QueryClient()

export default function App({ Component, pageProps }: AppProps): React.ReactElement {
  return (
    <ReduxProvider store={store}>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <ModalProvider>
            <ApplicationProvider>
              <NavigationStateClearer />
              <Component {...pageProps} />
              <ContentSidePanel />
            </ApplicationProvider>
          </ModalProvider>
        </ToastProvider>
      </QueryClientProvider>
    </ReduxProvider>
  )
}
