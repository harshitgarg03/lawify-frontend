import { SignIn } from '@clerk/nextjs'
import Layout from '@components/Layout/Layout'

export default function Page() {
  return (
    <Layout>
      <div className="flex-grow flex flex-col items-center justify-center">
        <SignIn />
      </div>
    </Layout>
  )
}
