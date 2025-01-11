import { NEW_CHAT_PAGE_ROUTE } from '@constants/routes.constants'
import { GetServerSideProps } from 'next'

export const getServerSideProps: GetServerSideProps = async () => {
  return {
    redirect: {
      destination: NEW_CHAT_PAGE_ROUTE,
      permanent: false
    }
  }
}

const IndexPage = () => null

export default IndexPage
