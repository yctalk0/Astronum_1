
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
          <p><strong>Effective Date:</strong> {new Date().toLocaleDateString()}</p>
          
          <p>
            Welcome to Astronum by Venus Digital. We value your trust. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application and services, including numerology-based predictions, affirmation reminders, notifications, and premium subscription features. By using the app, you consent to the practices described in this policy.
          </p>
          
          <h2>1. Information We Collect</h2>
          <p>We may collect the following information from you:</p>
          
          <h3>a. Personal Information</h3>
          <ul>
            <li>Full Name (if provided during sign-up)</li>
            <li>Date of Birth (for numerology-based predictions)</li>
            <li>Email address (for login, verification, communication)</li>
            <li>Phone number (only if SMS reminders are enabled)</li>
          </ul>

          <h3>b. Usage Information</h3>
          <ul>
            <li>Affirmations created, saved, or scheduled</li>
            <li>Auspicious timing reminders received and opened</li>
            <li>Daily numerology reports generated</li>
            <li>App activity such as login times, features accessed, preferences</li>
          </ul>

          <h3>c. Device & Technical Information</h3>
          <ul>
            <li>Device type, operating system, and version</li>
            <li>IP address and approximate geolocation (to improve prediction accuracy and notifications)</li>
            <li>App version and performance logs</li>
          </ul>

          <h3>d. Subscription & Payment Data</h3>
          <ul>
            <li>Subscription tier (Free, Trial, Premium)</li>
            <li>Payment confirmation from Google Play / Apple App Store. (We do not store or process your credit/debit card details directly.)</li>
          </ul>

          <h3>e. Cookies & Tracking Technologies</h3>
          <p>We may use cookies, Firebase Analytics, or similar tools to:</p>
          <ul>
            <li>Track session activity</li>
            <li>Improve app performance</li>
            <li>Personalize user experience</li>
            <li>Measure marketing campaign effectiveness</li>
          </ul>

          <h2>2. How We Use Your Information</h2>
          <p>Your information is used to:</p>
          <ul>
            <li>Generate personalized daily predictions (lucky numbers, colors, activities, timings).</li>
            <li>Deliver affirmation and auspicious timing reminders (via push notifications, emails, SMS).</li>
            <li>Customize content to align with your numerology and app preferences.</li>
            <li>Process subscriptions, payments, and free trial periods.</li>
            <li>Provide customer support and respond to inquiries.</li>
            <li>Monitor app performance, detect bugs, and prevent fraud.</li>
            <li>Conduct analytics and research to enhance our features.</li>
            <li>Comply with applicable laws and regulations.</li>
          </ul>

          <h2>3. Sharing of Information</h2>
          <p>We do not sell or rent your data. However, we may share information in these cases:</p>
          <ul>
            <li><strong>Service Providers</strong> – Firebase (authentication, database, notifications), Google Analytics, Apple iCloud, or similar trusted services.</li>
            <li><strong>Legal Requirements</strong> – If required to comply with law, court orders, or government authorities.</li>
            <li><strong>Business Transfers</strong> – In case of merger, acquisition, or asset transfer, your data may be part of the transaction.</li>
          </ul>

          <h2>4. Data Storage, Retention & Security</h2>
          <ul>
            <li>Data is stored securely in Google Firebase with encryption in transit (HTTPS) and at rest.</li>
            <li>We retain your data while your account is active. If you delete your account, your data is permanently deleted within 30 days.</li>
            <li>Regular data backups are performed for disaster recovery.</li>
            <li>Access is restricted via Firebase Security Rules & role-based permissions.</li>
            <li>Despite our best efforts, no online system is 100% secure; you share information at your own risk.</li>
          </ul>

          <h2>5. Notifications and Reminders</h2>
          <ul>
            <li>We may send you up to 4 daily auspicious timing reminders as per your numerology.</li>
            <li>Notifications may include affirmations, lucky numbers, or activity recommendations.</li>
            <li>You can enable/disable notifications anytime from app or device settings.</li>
          </ul>

          <h2>6. Children’s Privacy</h2>
          <ul>
            <li>This app is not designed for children under 13 years of age.</li>
            <li>If we discover a child has registered, their account and data will be deleted immediately.</li>
          </ul>

          <h2>7. International Users</h2>
          <ul>
            <li>If you are accessing the app from outside India, please note that your data may be transferred to and stored on servers located in other countries.</li>
            <li>By using our app, you consent to such transfer and storage in compliance with applicable laws.</li>
          </ul>

          <h2>8. User Rights</h2>
          <p>You may:</p>
          <ul>
            <li>Request a copy of your personal data stored with us.</li>
            <li>Correct or update inaccurate information.</li>
            <li>Delete your account and personal data.</li>
            <li>Opt-out of promotional emails or notifications.</li>
          </ul>
          <p>Requests can be made by emailing us at: <strong>astronuminfo@gmail.com</strong>.</p>

          <h2>9. Disclaimer on Predictions</h2>
          <ul>
            <li>Numerology, affirmations, and auspicious timing suggestions are offered for guidance, self-improvement, and entertainment purposes only.</li>
            <li>We do not guarantee accuracy or results in business, career, health, or relationships.</li>
            <li>Decisions based on predictions remain your responsibility.</li>
          </ul>

          <h2>10. Consent</h2>
          <p>
            By registering, subscribing, or using the app, you consent to the collection and processing of your information as described in this Privacy Policy.
          </p>

          <h2>11. Changes to This Privacy Policy</h2>
          <p>
            We may update this policy from time to time. Changes will be notified within the app and take effect immediately upon posting.
          </p>

          <h2>12. Grievance Officer</h2>
          <p>In compliance with Indian IT Act & global app policies, you can contact our Grievance Officer for any concerns:</p>
          <p>
            <strong>Grievance Officer:</strong> Venus Digital<br/>
            <strong>Email:</strong> astronuminfo@gmail.com<br/>
            <strong>Address:</strong> Mumbai
          </p>
        </div>
      </div>
    </div>
  );
}
