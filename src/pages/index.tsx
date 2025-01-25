import OutlineButton from '@components/Button/OutlineButton'
import Layout from '@components/Layout/Layout'
import { useRouter } from 'next/router'
import logo from '@img/logos/chatgpt.png'
import Image from 'next/image'

const LandingPage = () => {
  const router = useRouter()

  const handleGetStarted = () => {
    router.push('/chat')
  }

  return (
    <Layout>
      <div className="bg-bg_color-sidebar mx-8 mt-12 rounded-2xl">
        <div className="flex h-full">
          {/* The Introduction Box  */}
          <div className="w-[70%] px-16 py-12">
            <div className="text-2xl font-medium">Introducing Lexi</div>

            {/* Description */}
            <div className="text-lg text-text_color-secondary my-8">
              Draft cases, analyse thousands of documents at once and research answers to complex
              questions - all from a single place. Supercharge your workflows with Lexi.
            </div>

            {/* Get Started Button */}
            <OutlineButton text="Get Started" onClick={handleGetStarted} />
          </div>
          {/* End of the Introduction Box  */}
          <div className="w-[30%] p-4 flex justify-center items-center">
            <Image src={logo} alt="logo" className="w-[40%] 2xl:w-[30%] h-auto" />
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default LandingPage
