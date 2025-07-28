import Layout from '@components/Layout/Layout'
import MarkdownRenderer from '@components/Text/MarkdownRenderer'

const terms = `
# Privacy Policy

_Last updated: July 25, 2025_

At **Lawify**, your privacy is important to us. This Privacy Policy explains how we collect, use, disclose, and protect your personal data when you use our services. By accessing or using Lawify, you agree to the terms of this Privacy Policy.

If you are using Lawify on behalf of a company or organization, this policy applies to both individual and organizational data as relevant.

---

## 1. Who We Are

Lawify Pte. Ltd. (“Lawify,” “we,” “our,” or “us”) is a Singapore-based legal technology company building AI-powered tools to accelerate legal workflows.

---

## 2. Data We Collect

We collect the following types of data when you use Lawify:

### a. Account Information
- Name, email address, job title
- Company name and billing information (if applicable)
- Login credentials and authentication data

### b. Usage Data
- Log files, IP address, browser type, operating system
- Pages viewed, actions taken, time spent
- AI feature usage patterns for performance and debugging

### c. User-Provided Data
- Legal text you upload or input into Lawify
- Feedback, comments, and support requests

### d. Cookies and Analytics
We use cookies and third-party analytics tools (e.g., Google Analytics, PostHog) to improve performance and user experience.

---

## 3. How We Use Your Data

We use your data to:

- Provide, maintain, and improve Lawify’s services
- Authenticate users and manage access
- Generate AI-based outputs based on your inputs
- Communicate updates, support, or policy changes
- Conduct analytics, debugging, and performance monitoring
- Comply with legal obligations

We do **not** sell your personal data to third parties.

---

## 4. How We Share Your Data

We may share your data with:

- **Service Providers:** Cloud providers, analytics platforms, and customer support tools
- **Legal Authorities:** If required by law or legal process
- **Business Transfers:** In the event of a merger, acquisition, or sale

All third-party providers are bound by data protection agreements.

---

## 5. Data Retention

We retain personal data only as long as necessary for the purposes stated in this policy or as required by law. You can request deletion of your data at any time by emailing us at [hi@lawify.sg](mailto:hi@lawify.sg).

---

## 6. Data Security

We implement industry-standard security practices, including:

- Encryption in transit and at rest
- Role-based access controls
- Regular vulnerability assessments

Despite our efforts, no system is 100% secure. Please contact us immediately if you suspect unauthorized access.

---

## 7. Your Rights

Depending on your location, you may have the following rights:

- Access your personal data
- Request correction or deletion
- Object to or restrict processing
- Data portability
- Withdraw consent (where applicable)

To exercise these rights, email us at [hi@lawify.sg](mailto:hi@lawify.sg). We may need to verify your identity before fulfilling your request.

---

## 8. International Transfers

Lawify is headquartered in Singapore, and your data may be processed or stored in other countries. We take steps to ensure such transfers comply with applicable laws, including the GDPR and Singapore’s PDPA.

---

## 9. Children's Privacy

Lawify is not intended for use by individuals under 18 years of age. We do not knowingly collect data from minors.

---

## 10. Changes to This Policy

We may update this Privacy Policy from time to time. Material changes will be communicated via email or through the platform. Continued use of Lawify after changes indicates acceptance of the updated policy.

---

## 11. Contact Us

If you have questions or concerns about this Privacy Policy, contact us at:

**Lawify Pte. Ltd.**  
Singapore  
📧 hi@lawify.sg  
🌐 [https://lawify.sg](https://lawify.sg)

`
const PrivacyPage = () => {
  return (
    <Layout title="Privacy Policy | Lawify">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <MarkdownRenderer markdownContent={terms} />
      </div>
    </Layout>
  )
}

export default PrivacyPage
