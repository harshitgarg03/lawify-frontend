import Layout from '@components/Layout/Layout'
import { useRouter } from 'next/router'
import { CONVERSATION_PAGE_ROUTE } from '@constants/pages.constants'
import { FiMessageCircle, FiCheckCircle, FiArrowRight, FiFileText } from 'react-icons/fi'
import { useState, useEffect } from 'react'
import StepIndicator from '@components/StepIndicator/StepIndicator'

const LandingPage = () => {
  const router = useRouter()
  const [isVisible, setIsVisible] = useState(false)

  const processSteps = [
    { id: 'share-story', label: 'Share Your Story' },
    { id: 'upload-docs', label: 'Upload Documents' },
    { id: 'get-advice', label: 'Get Advice' }
  ]

  useEffect(() => {
    setIsVisible(true)
  }, [])

  const handleGetStarted = () => {
    router.push(CONVERSATION_PAGE_ROUTE)
  }

  return (
    <Layout>
      <div className="w-full h-full relative ">
        {/* Calm Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-sage-50 via-bg_color-page to-accent-50">
          {/* Subtle texture overlay */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%238da58b' fill-opacity='0.03'%3E%3Ccircle cx='20' cy='20' r='1'/%3E%3C/g%3E%3C/svg%3E")`
            }}
          ></div>
          {/* Gentle floating elements */}
          <div className="absolute top-32 left-16 w-24 h-24 bg-sage-200 rounded-full opacity-20 animate-pulse"></div>
          <div className="absolute bottom-40 right-20 w-32 h-32 bg-accent-200 rounded-full opacity-15 animate-pulse"></div>
        </div>

        <div className="relative z-10 flex flex-col items-center justify-center h-full px-4">
          {/* Step Indicator - Pill */}
          <StepIndicator
            steps={processSteps}
            variant="pill"
            className={`mb-16 transition-all duration-1000 transform ${
              isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          />

          {/* Hero Section */}
          <div
            className={`text-center max-w-4xl mx-auto transition-all duration-1000 delay-200 transform ${
              isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
            }`}
          >
            <h1 className="text-5xl md:text-6xl font-bold text-text_color-primary my-12 leading-tight">
              Legal help that
              <br />
              <span className="text-sage-500 block mt-2">feels right</span>
            </h1>
            <p className="text-xl md:text-2xl text-text_color-secondary my-12 leading-relaxed font-light max-w-3xl mx-auto">
              No intimidating law offices or confusing paperwork.
              <br />
              Just honest, clear guidance when you need it most.
            </p>

            {/* Get Started Button */}
            <div className="relative inline-block mb-8 mt-6">
              <button
                onClick={handleGetStarted}
                className="group bg-sage-400 hover:bg-sage-500 text-white text-lg font-semibold px-10 py-4 rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
              >
                <span className="flex items-center">
                  Start Your Consultation
                  <FiArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
            </div>

            {/* Trust Badge */}
            <div className="flex items-center justify-center space-x-8 text-text_color-tertiary">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-sage-400 rounded-full"></div>
                <span className="text-sm font-medium">100% Confidential</span>
              </div>
              <div className="w-px h-4 bg-sage-200"></div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-accent-400 rounded-full"></div>
                <span className="text-sm font-medium">Secure & Private</span>
              </div>
            </div>
          </div>

          {/* Process Steps - Glass Cards */}
          <div
            className={`grid md:grid-cols-3 gap-8 max-w-4xl mx-auto mt-24 transition-all duration-1000 delay-500 transform ${
              isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
            }`}
          >
            <div className="group h-full">
              <div className="bg-white/60 backdrop-blur-sm border border-sage-200/50 rounded-2xl p-6 hover:bg-white/80 hover:shadow-lg transition-all duration-300 h-full">
                <div className="flex flex-col h-full">
                  <div className="flex justify-center mb-4">
                    <div className="w-12 h-12 bg-sage-100/80 rounded-full flex items-center justify-center">
                      <FiMessageCircle className="w-6 h-6 text-sage-600" />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-text_color-primary mb-3 text-left">
                    Share Your Story
                  </h3>
                  <p className="text-text_color-secondary text-sm leading-relaxed text-left">
                    Talk naturally about your situation. We listen and ask the right questions.
                  </p>
                </div>
              </div>
            </div>

            <div className="group h-full">
              <div className="bg-white/60 backdrop-blur-sm border border-sage-200/50 rounded-2xl p-6 hover:bg-white/80 hover:shadow-lg transition-all duration-300 h-full">
                <div className="flex flex-col h-full">
                  <div className="flex justify-center mb-4">
                    <div className="w-12 h-12 bg-sage-100/80 rounded-full flex items-center justify-center">
                      <FiFileText className="w-6 h-6 text-sage-600" />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-text_color-primary mb-3 text-left">
                    Upload Documents
                  </h3>
                  <p className="text-text_color-secondary text-sm leading-relaxed text-left">
                    Share relevant paperwork to give us complete context for your case.
                  </p>
                </div>
              </div>
            </div>

            <div className="group h-full">
              <div className="bg-white/60 backdrop-blur-sm border border-sage-200/50 rounded-2xl p-6 hover:bg-white/80 hover:shadow-lg transition-all duration-300 h-full">
                <div className="flex flex-col h-full">
                  <div className="flex justify-center mb-4">
                    <div className="w-12 h-12 bg-sage-100/80 rounded-full flex items-center justify-center">
                      <FiCheckCircle className="w-6 h-6 text-sage-600" />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-text_color-primary mb-3 text-left">
                    Get Advice
                  </h3>
                  <p className="text-text_color-secondary text-sm leading-relaxed text-left">
                    Receive clear, practical guidance explained in language you understand.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default LandingPage
