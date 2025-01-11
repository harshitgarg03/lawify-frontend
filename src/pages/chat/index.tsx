import { GetServerSideProps } from 'next'
import { NEW_CHAT_PAGE_ROUTE } from '@constants/routes.constants'

export const getServerSideProps: GetServerSideProps = async () => {
  return {
    redirect: {
      destination: NEW_CHAT_PAGE_ROUTE,
      permanent: false
    }
  }
}

const Index = () => null

export default Index
