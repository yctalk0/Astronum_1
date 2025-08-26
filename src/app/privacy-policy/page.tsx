
'use client';

import { useRouter } from 'next/navigation';

export default function PrivacyPolicyPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center justify-between px-4 py-4">
          <button 
            onClick={() => router.push('/')}
            className="w-10 h-10 flex items-center justify-center bg-card rounded-full"
          >
            <i className="ri-arrow-left-line text-lg"></i>
          </button>
          <h1 className="text-lg font-bold">Privacy Policy</h1>
          <div className="w-10"></div>
        </div>
      </div>

      <div className="px-4 py-6">
        <div className="bg-card backdrop-blur-sm rounded-2xl p-6 border border-border prose prose-sm prose-invert max-w-none prose-h2:text-foreground prose-h3:text-foreground prose-p:text-muted-foreground prose-ul:text-muted-foreground prose-strong:text-foreground">
          <h2>Privacy Policy for Astronum by Venus Digital</h2>

          <p><strong>Effective Date: 26 August 2025</strong></p>
          
          <p>
            Welcome to <strong>Astronum by Venus Digital</strong>. Your privacy is extremely important to us, and we are committed to protecting it through compliance with applicable data protection laws and industry best practices. This Privacy Policy explains in detail how we collect, use, disclose, safeguard, and store your information when you use our mobile application (“App”) and related services (collectively, the “Services”).
          </p>
          <p>
            By using Astronum, you agree to the terms of this Privacy Policy. If you do not agree, please discontinue using the App immediately.
          </p>
          
          <h2>1. Information We Collect</h2>
          <p>We may collect the following categories of information, depending on how you interact with our App and Services:</p>
          
          <h3>a. Personal Information</h3>
          <ul>
            <li>Full Name (if provided at registration or during profile setup).</li>
            <li>Date of Birth (used exclusively for numerology-based calculations and reports).</li>
            <li>Email Address (for account creation, login, verification, communication, password reset).</li>
            <li>Phone Number (only if you enable SMS-based affirmation or timing reminders).</li>
            <li>Gender or Preferred Pronouns (optional, if provided by user).</li>
            <li>Profile photo or avatar (optional).</li>
          </ul>

          <h3>b. Usage &amp; Activity Information</h3>
          <ul>
            <li>Affirmations created, saved, scheduled, or deleted.</li>
            <li>Reports generated (daily numerology, auspicious timings, affirmations).</li>
            <li>Frequency of login/logout and time spent on specific features.</li>
            <li>Notification interactions (reminders received, dismissed, or clicked).</li>
            <li>Preferences (themes, language, reminder schedules).</li>
          </ul>

          <h3>c. Device &amp; Technical Data</h3>
          <ul>
            <li>Device model, type, operating system, and version.</li>
            <li>IP address and approximate geolocation (city-level, for time-zone and numerology accuracy).</li>
            <li>App version, crash logs, and performance diagnostics.</li>
            <li>Device identifiers such as Firebase Instance ID or push notification tokens.</li>
          </ul>

          <h3>d. Subscription &amp; Payment Data</h3>
          <ul>
            <li>Subscription plan (Free, Trial, Premium).</li>
            <li>Transaction details (date, renewal status, expiry).</li>
            <li>Payment confirmation and receipts via Google Play Store / Apple App Store.</li>
            <li><strong>Note:</strong> We do not collect, process, or store raw credit/debit card details. All billing is handled securely by the respective app stores.</li>
          </ul>

          <h3>e. Cookies &amp; Tracking Technologies</h3>
          <p>We may use cookies, mobile identifiers, and similar technologies to:</p>
          <ul>
            <li>Track app session activity.</li>
            <li>Remember preferences across sessions.</li>
            <li>Improve app performance and reduce crashes.</li>
            <li>Analyze feature usage patterns for development.</li>
            <li>Measure effectiveness of marketing campaigns.</li>
          </ul>

          <h2>2. How We Use Your Information</h2>
          <p>We process your information to:</p>
          <ol>
            <li>Provide core app services: numerology-based predictions, affirmations, and auspicious timing reminders.</li>
            <li>Deliver personalized daily content such as lucky numbers, colors, activities, and affirmations.</li>
            <li>Send push notifications, emails, or SMS reminders (based on your preferences).</li>
            <li>Manage your subscription, process payments, and offer trial features.</li>
            <li>Respond to customer queries, technical support requests, and grievances.</li>
            <li>Analyze app usage trends and perform research to improve features.</li>
            <li>Detect, prevent, and address fraud, abuse, or technical issues.</li>
            <li>Ensure compliance with applicable legal, tax, and regulatory requirements.</li>
            <li>Provide promotional offers (only if you opt-in).</li>
            <li>Enhance user safety, security, and trust.</li>
          </ol>

          <h2>3. Legal Basis for Processing (GDPR Compliance)</h2>
          <p>For users in the European Union (EU) and other GDPR jurisdictions, our processing of your data is based on the following lawful bases:</p>
          <ul>
            <li><strong>Consent:</strong> When you voluntarily provide information (e.g., DOB for numerology reports, opting into notifications).</li>
            <li><strong>Contractual necessity:</strong> To deliver paid subscription services.</li>
            <li><strong>Legal obligations:</strong> To comply with tax, billing, and consumer protection laws.</li>
            <li><strong>Legitimate interests:</strong> For app performance, analytics, and fraud prevention.</li>
          </ul>

          <h2>4. Sharing of Information</h2>
          <p>We respect your privacy and never sell or rent your personal data. We may share data only in these limited circumstances:</p>
          
          <h3>a. Service Providers &amp; Partners</h3>
          <ul>
            <li><strong>Google Firebase:</strong> Authentication, Firestore database, notifications, analytics, crash reporting.</li>
            <li><strong>Google Analytics / Firebase Analytics:</strong> Usage tracking and performance monitoring.</li>
            <li><strong>Apple iCloud / App Store &amp; Google Play Store:</strong> Subscription and payment processing.</li>
            <li><strong>Email &amp; SMS gateways (if enabled):</strong> For sending reminders or confirmations.</li>
          </ul>

          <h3>b. Legal &amp; Compliance</h3>
          <ul>
            <li>If required to comply with applicable law, regulation, legal process, or enforceable government request.</li>
          </ul>

          <h3>c. Business Transactions</h3>
          <ul>
            <li>In case of merger, acquisition, restructuring, or sale of assets, your information may be transferred to new owners, subject to this same Privacy Policy.</li>
          </ul>

          <h2>5. Data Storage, Retention &amp; Security</h2>
          <ul>
            <li><strong>Storage:</strong> Data is stored securely on <strong>Google Firebase servers</strong> with industry-standard encryption in transit (HTTPS/TLS) and at rest.</li>
            <li><strong>Retention:</strong>
              <ul>
                <li>Active accounts → Data retained until account deletion.</li>
                <li>Deleted accounts → Permanently erased from our systems within <strong>30 days</strong>.</li>
                <li>Legal requirements → Certain transaction details may be retained for tax or audit purposes.</li>
              </ul>
            </li>
            <li><strong>Security Measures:</strong>
              <ul>
                <li>Encrypted database fields for sensitive information.</li>
                <li>Firebase Security Rules for access restrictions.</li>
                <li>Role-based admin access controls.</li>
                <li>Regular backups for disaster recovery.</li>
                <li>Monitoring for suspicious activities or unauthorized access.</li>
              </ul>
            </li>
            <li>Despite strong protections, no online system can guarantee <strong>100% security</strong>. Users share data at their own risk.</li>
          </ul>

          <h2>6. Advertising & Third-Party Ad Services (AdMob Section)</h2>
          <p>Astronum may display ads and sponsored content using Google AdMob or other advertising networks.</p>
          <ul>
            <li>These third-party ad networks may use cookies, device identifiers, or anonymized user data to provide relevant ads based on your activity, preferences, or approximate location.</li>
            <li>No personally identifiable information (such as your name, email, or date of birth) is shared with advertisers.</li>
            <li>Ads may be personalized (based on your interests) or non-personalized (contextual ads). You may control ad personalization through your device or Google account ad settings.</li>
            <li>By using Astronum, you consent to the display of ads within the App.</li>
          </ul>

          <h2>7. Notifications &amp; Reminders</h2>
          <ul>
            <li>We may send up to <strong>4 daily auspicious timing notifications</strong> based on your numerology.</li>
            <li>Notifications may include affirmations, reminders, lucky numbers, or content recommendations.</li>
            <li>Users can <strong>enable/disable notifications</strong> anytime via app settings or device settings.</li>
            <li>Marketing or promotional messages are sent <strong>only with user consent</strong>.</li>
          </ul>

          <h2>8. Children’s Privacy</h2>
          <ul>
            <li>Astronum is <strong>not intended for children under 13 years of age</strong>.</li>
            <li>We do not knowingly collect data from minors.</li>
            <li>If a child registers, we will delete the account and associated data immediately upon discovery.</li>
            <li>Parents/guardians can request deletion by contacting us.</li>
          </ul>

          <h2>9. International Users</h2>
          <ul>
            <li>If you access Astronum outside of India, your data may be transferred to servers in other jurisdictions (including the United States, Singapore, and the EU) where our service providers operate.</li>
            <li>By using our services, you consent to such transfers in compliance with local laws.</li>
            <li>We take steps to ensure cross-border data transfers meet <strong>GDPR</strong> and <strong>Indian IT Act</strong> requirements.</li>
          </ul>

          <h2>10. User Rights</h2>
          <p>Depending on your jurisdiction, you have rights under GDPR, CCPA, and Indian IT Act, including:</p>
          <ul>
            <li><strong>Access:</strong> Request a copy of your personal data.</li>
            <li><strong>Correction:</strong> Update or rectify incorrect data.</li>
            <li><strong>Deletion:</strong> Permanently delete your account and all associated data.</li>
            <li><strong>Portability:</strong> Receive your data in a portable format (where technically feasible).</li>
            <li><strong>Restriction &amp; Objection:</strong> Request to limit certain processing activities.</li>
            <li><strong>Withdraw Consent:</strong> Opt-out of specific features like notifications, promotional messages, or data tracking.</li>
          </ul>
          <p>Requests can be made by emailing <a href="mailto:astronuminfo@gmail.com">astronuminfo@gmail.com</a>. We will respond within <strong>30 days</strong>.</p>

          <h2>11. Disclaimer on Predictions</h2>
          <ul>
            <li>Numerology-based predictions, affirmations, and auspicious timings are intended for <strong>guidance, motivation, and entertainment</strong>.</li>
            <li>We do not guarantee results in business, health, career, relationships, or finances.</li>
            <li>All decisions based on predictions remain the <strong>sole responsibility of the user</strong>.</li>
          </ul>

          <h2>12. Third-Party Links</h2>
          <ul>
            <li>Our app may contain links to third-party websites, services, or advertisements.</li>
            <li>Clicking such links is at your discretion; we are not responsible for their privacy practices.</li>
            <li>We encourage you to review their privacy policies separately.</li>
          </ul>

          <h2>13. Consent</h2>
          <p>By downloading, registering, subscribing, or using Astronum, you:</p>
          <ul>
            <li>Consent to the collection, processing, and use of your information as described here.</li>
            <li>Agree to receive essential service communications (transactional emails, security alerts).</li>
            <li>Accept that promotional or optional communications require separate opt-in.</li>
          </ul>
          
          <h2>14. Changes to This Privacy Policy</h2>
          <ul>
            <li>We may update this Privacy Policy from time to time to reflect legal, technical, or business changes.</li>
            <li>Updates will be published within the app and become effective immediately upon posting.</li>
            <li>Significant changes will be highlighted via in-app notification or email.</li>
          </ul>

          <h2>15. Compliance with Laws</h2>
          <p>Astronum complies with the following regulations where applicable:</p>
          <ul>
            <li><strong>Indian IT Act, 2000 &amp; IT Rules, 2011</strong> (Grievance Redressal &amp; Data Protection).</li>
            <li><strong>GDPR (EU General Data Protection Regulation).</strong></li>
            <li><strong>CCPA (California Consumer Privacy Act).</strong></li>
            <li><strong>COPPA (Children’s Online Privacy Protection Act, USA).</strong></li>
          </ul>

          <h2>16. Grievance Officer</h2>
          <p>As per the Indian IT Act and global privacy requirements, we have appointed a Grievance Officer:</p>
          <p>
            <strong>Grievance Officer:</strong> Venus Digital<br/>
            <strong>Email:</strong> <a href="mailto:astronuminfo@gmail.com">astronuminfo@gmail.com</a><br/>
            <strong>Address:</strong> Mumbai, Maharashtra, India
          </p>
        </div>
      </div>
    </div>
  );
}
