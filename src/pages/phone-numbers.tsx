import Layout from '@components/Layout/Layout'

const PhoneNumbersPage = () => {
  return (
    <Layout>
      <div className="p-8 h-full">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-semibold mb-4">Phone Numbers</h1>
          <p className="text-text_color-secondary mb-8">
            Manage your phone numbers and add new ones to your account.
          </p>
          {/* Content will be added here */}
        </div>
      </div>
    </Layout>
  )
}

export default PhoneNumbersPage
