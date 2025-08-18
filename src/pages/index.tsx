import OutlineButton from '@components/Button/OutlineButton'
import Layout from '@components/Layout/Layout'
import { useRouter } from 'next/router'
import logo from '@img/logos/lexi_logo.png'
import Image from 'next/image'
import { NAVIGATION_ITEMS_WiTHOUT_HOME } from '@constants/pages.constants'

const LandingPage = () => {
  const router = useRouter()

  const handleGetStarted = () => {
    router.push('/chat')
  }

  return (
    <Layout>
      <div className="flex flex-col items-center overflow-y-auto scrollbar-hide max-h-[calc(100vh-100px)]">
        {/* The Introduction Box  */}
        <div className="bg-bg_color-sidebar rounded-2xl max-w-5xl w-full mx-8 mt-12">
          <div className="grid grid-cols-12 h-full">
            {/* Text Column */}
            <div className="col-span-8 px-16 py-12">
              <div className="text-2xl font-medium">Introducing Lexi</div>

              {/* Description */}
              <div className="text-lg text-text_color-secondary my-8">
                Onboard your clients end-to-end: capture meeting notes,collect evidence, and produce
                a client memo — all from one place. Supercharge your onboarding with Lexi.
              </div>

              {/* Get Started Button */}
              <OutlineButton text="Get Started" onClick={handleGetStarted} />
            </div>

            {/* Image Column */}
            <div className="col-span-4 p-4 flex justify-center items-center">
              <Image src={logo} alt="logo" className="w-[40%] 2xl:w-[30%] h-auto" />
            </div>
          </div>
        </div>
        {/* End of the Introduction Box  */}

        {/* Feature Boxes */}
        <div className="grid grid-cols-2 w-full max-w-5xl gap-8 mx-8 mt-8">
          {NAVIGATION_ITEMS_WiTHOUT_HOME.map(({ icon: Icon, label, onClick, description }) => (
            <div
              key={label}
              className="border border-black rounded-2xl p-8 flex flex-col relative overflow-hidden"
            >
              {/* Background Icon */}
              <div className="absolute right-0 top-1/2 -translate-y-1/2 opacity-10 transform translate-x-1/4">
                <Icon className="w-48 h-48 text-text_color-secondary" />
              </div>

              {/* Content */}
              <div className="relative z-10">
                {/* Icon */}
                <div className="text-4xl mb-4">
                  <Icon className="w-12 h-12 border border-black rounded-xl p-2 text-text_color-secondary" />
                </div>

                {/* Name */}
                <div className="text-xl mb-4">{label}</div>

                {/* Description */}
                <div className="text-text_color-secondary">{description}</div>

                {/* Launch Button */}
                <div>
                  <OutlineButton text="Launch" onClick={onClick(router)} overrideStyle="mt-8" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  )
}

export default LandingPage
