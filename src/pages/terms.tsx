import Layout from '@components/Layout/Layout'
import MarkdownRenderer from '@components/Text/MarkdownRenderer'

const terms = `
# Terms of Service

_Last updated: July 25, 2025_

Welcome to **Lawify**! These Terms of Service (“Terms”) govern your access to and use of our services, software, and platform (collectively, the “Services”). By accessing or using Lawify, you agree to be bound by these Terms and our [Privacy Policy](#).

If you are entering into this agreement on behalf of an organization, you represent that you have the authority to bind that entity to these Terms.

## 1. Who We Are

Lawify (“we”, “us”, or “our”) is a legal technology platform designed to accelerate legal workflows using agentic AI. We provide productivity tools and AI-powered services to assist legal professionals in drafting, reviewing, and managing legal work.

## 2. Eligibility

You must be at least 18 years old and legally capable of entering into binding contracts to use our Services. If you are using Lawify on behalf of a business or organization, you represent that you are authorized to do so.

## 3. User Accounts

You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.

## 4. Use of the Services

You agree to use Lawify only for lawful purposes and in compliance with all applicable laws and regulations. You may not:

- Reverse engineer, decompile, or disassemble any part of our Services
- Use our Services to generate or disseminate false or misleading legal content
- Use automated systems to scrape or overload our platform
- Infringe on any intellectual property rights of Lawify or third parties

## 5. Subscription and Payment

Some features of Lawify are offered as paid services. By subscribing, you agree to pay the applicable fees and taxes. All payments are non-refundable unless explicitly stated.

## 6. Intellectual Property

All content, trademarks, service marks, and software provided by Lawify are the property of Lawify or our licensors. You are granted a limited, non-exclusive, non-transferable license to use the Services for your internal business purposes.

## 7. AI-Generated Content

Lawify provides AI-generated outputs to assist legal professionals. You acknowledge that:

- AI outputs may contain errors or inaccuracies
- Lawify is not a substitute for professional legal advice
- You are solely responsible for verifying and using any content generated

## 8. Confidentiality and Data Security

We take reasonable steps to protect your data, including encryption and access controls. You agree to maintain the confidentiality of any non-public information you access through the Services.

## 9. Termination

We reserve the right to suspend or terminate your access to the Services at any time, with or without cause. Upon termination, your right to use the Services will immediately cease.

## 10. Disclaimers

The Services are provided “as is” and “as available.” We do not guarantee the accuracy, reliability, or availability of the Services. To the fullest extent permitted by law, we disclaim all warranties, express or implied.

## 11. Limitation of Liability

To the maximum extent permitted by law, Lawify shall not be liable for any indirect, incidental, special, or consequential damages arising out of or related to your use of the Services.

## 12. Governing Law

These Terms are governed by the laws of the Republic of Singapore, without regard to its conflict of laws rules.

## 13. Changes to These Terms

We may update these Terms from time to time. If we make material changes, we will notify you via the platform or email. Continued use of the Services after changes constitutes your acceptance of the new Terms.

## 14. Contact Us

For questions or concerns about these Terms, please contact us at:

**Lawify Pte. Ltd.**  
Singapore  
📧 hi@lawify.sg  
🌐 [https://lawify.sg](https://lawify.sg)

`
const TermsPage = () => {
  return (
    <Layout title="Terms of Service | Lawify">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <MarkdownRenderer markdownContent={terms} />
      </div>
    </Layout>
  )
}

export default TermsPage
