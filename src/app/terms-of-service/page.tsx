
'use client';

import { useRouter } from 'next/navigation';

export default function TermsOfServicePage() {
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
          <h1 className="text-lg font-bold">Terms & Conditions</h1>
          <div className="w-10"></div>
        </div>
      </div>

      <div className="px-4 py-6">
        <div className="bg-card backdrop-blur-sm rounded-2xl p-6 border border-border prose prose-sm prose-invert max-w-none prose-h2:text-foreground prose-h3:text-foreground prose-p:text-muted-foreground prose-ul:text-muted-foreground prose-strong:text-foreground">
          <h2>Terms & Conditions (T&C) for Astronum</h2>
          <p><strong>Effective Date: 26 August 2025</strong></p>
          
          <p>
            These Terms & Conditions (“Terms”) govern your use of **Astronum by Venus Digital** (“the App”), including its services such as numerology-based predictions, affirmations, reminders, notifications, and premium subscription features.
          </p>
          <p>
            By downloading, registering, or using Astronum, you agree to be legally bound by these Terms. If you do not agree, please discontinue use immediately.
          </p>

          <h2>1. Use of the App</h2>
          <ul>
            <li>Astronum provides **AI-powered numerology insights, affirmations, and auspicious timing reminders**.</li>
            <li>You may use the App only for **personal, non-commercial purposes**.</li>
            <li>You must be at least **13 years old** to use the App. Users under **18 years** require **parental or guardian consent**.</li>
            <li>You agree not to use the App in any manner that:
              <ul>
                <li>Violates applicable laws or regulations.</li>
                <li>Attempts to disrupt, hack, reverse-engineer, or interfere with the App’s systems.</li>
                <li>Misuses or exploits features beyond their intended purpose.</li>
              </ul>
            </li>
          </ul>

          <h2>2. AI-Powered Predictions & Disclaimer</h2>
          <ul>
              <li>Astronum uses Artificial Intelligence (AI) and algorithms to generate predictions, affirmations, and reminders.</li>
              <li>Predictions (including lucky numbers, colors, timings, and activities) are **not guaranteed to be accurate, complete, or error-free**.</li>
              <li>All insights are intended for **guidance, personal reflection, and entertainment purposes only**.</li>
              <li>The App is **not a substitute for professional advice** in financial, medical, legal, or personal matters.</li>
              <li>You agree that Venus Digital and its affiliates are **not responsible** for any decisions or consequences resulting from reliance on App content.</li>
          </ul>

          <h2>3. Subscriptions & Payments</h2>
          <ul>
              <li>Astronum offers **Free, Trial, and Premium subscription tiers**.</li>
              <li>Payments and billing are handled exclusively through **Google Play Store** and **Apple App Store**.</li>
              <li>Subscriptions are **auto-renewed** unless canceled at least 24 hours before the renewal date.</li>
              <li>Pricing may vary by region and currency as determined by app stores.</li>
              <li>We do not process or store your credit/debit card information directly.</li>
              <li>Refunds are subject to the policies of Google Play or Apple App Store. Venus Digital is **not responsible** for refund disputes outside their policies.</li>
          </ul>

          <h2>4. Advertising & Monetization (AdMob Section)</h2>
          <ul>
              <li>Astronum is supported by Google AdMob advertising in addition to subscriptions.</li>
              <li>Ads may appear in different formats (e.g., banner ads, interstitial ads, rewarded ads, or native ads).</li>
              <li>By using the App, you agree to the display of ads. If you do not wish to see ads, you may subscribe to the Premium Plan (if offered) for an ad-free experience.</li>
              <li>Venus Digital is not responsible for the content, accuracy, or availability of third-party advertisements shown within the App.</li>
              <li>Clicking on an ad is at your own discretion, and interactions with advertisers are solely between you and the advertiser.</li>
          </ul>
          
          <h2>5. Notifications & Reminders</h2>
          <ul>
              <li>The App may send up to **4 daily notifications** based on numerology and affirmation settings.</li>
              <li>Notifications may include **lucky numbers, affirmations, or timing reminders**.</li>
              <li>You may **enable, disable, or customize notifications** at any time through device or app settings.</li>
              <li>By default, enabling notifications constitutes your **consent** to receive such updates.</li>
          </ul>

          <h2>6. User Responsibilities</h2>
          <ul>
            <li>You agree to provide **accurate and truthful information** (e.g., Date of Birth) for personalized predictions.</li>
            <li>You are solely responsible for **maintaining confidentiality** of your login credentials.</li>
            <li>You must not:
              <ul>
                <li>Share your account with others.</li>
                <li>Use bots, scripts, or automation to access the App.</li>
                <li>Post or upload offensive, harmful, or illegal content (if applicable).</li>
              </ul>
            </li>
          </ul>

          <h2>7. Intellectual Property</h2>
          <ul>
              <li>All content, design, algorithms, predictions, affirmations, branding, and materials in the App are the **exclusive intellectual property of Venus Digital**.</li>
              <li>You may not copy, distribute, modify, resell, or reproduce any part of the App without **prior written consent**.</li>
              <li>Limited, non-transferable, non-exclusive usage rights are granted only for personal use.</li>
          </ul>

          <h2>8. Data & Privacy</h2>
          <ul>
              <li>Your data is collected, stored, and processed in accordance with our **Privacy Policy**.</li>
              <li>By using Astronum, you consent to the collection and use of your information as described in the Privacy Policy.</li>
              <li>We comply with **Indian IT Act, GDPR, and CCPA** where applicable.</li>
          </ul>

          <h2>9. Limitation of Liability</h2>
          <p>To the maximum extent permitted by law:</p>
          <ul>
              <li>Venus Digital provides the App **“as is” and “as available”**, without warranties of any kind (express or implied).</li>
              <li>We do not guarantee:
                  <ul>
                      <li>Accuracy of predictions.</li>
                      <li>Uninterrupted access to services.</li>
                      <li>Specific results or outcomes.</li>
                  </ul>
              </li>
              <li>Venus Digital shall not be held liable for:
                  <ul>
                      <li>Any loss, damage, or harm caused by reliance on predictions.</li>
                      <li>Financial, personal, health, or professional consequences of using the App.</li>
                      <li>Service interruptions, delays, or errors beyond our control.</li>
                  </ul>
              </li>
          </ul>

          <h2>10. Termination of Service</h2>
          <p>We reserve the right to **suspend or terminate** your account if you:</p>
          <ul>
            <li>Violate these Terms.</li>
            <li>Misuse or attempt to disrupt the App.</li>
            <li>Engage in fraudulent, abusive, or harmful activity.</li>
            <li>Upon termination, your access will be revoked, and your data will be handled as per our **Privacy Policy**.</li>
          </ul>

          <h2>11. Modifications & Updates</h2>
          <ul>
            <li>Venus Digital may **update, modify, or discontinue** features of the App at any time.</li>
            <li>We may revise these Terms periodically. Updated Terms will be published within the App and effective immediately upon posting.</li>
            <li>Continued use after modifications constitutes acceptance of updated Terms.</li>
          </ul>
          
          <h2>12. Governing Law & Jurisdiction</h2>
          <ul>
            <li>These Terms are governed by the laws of **India**.</li>
            <li>Any disputes shall be subject to the **exclusive jurisdiction of courts in Mumbai, Maharashtra, India**.</li>
            <li>International users agree to comply with local laws in addition to these Terms.</li>
          </ul>

          <h2>13. Compliance with Global Regulations</h2>
          <p>Astronum complies with:</p>
          <ul>
            <li>**Indian IT Act, 2000 & IT Rules, 2011**.</li>
            <li>**General Data Protection Regulation (GDPR)** – for EU users.</li>
            <li>**California Consumer Privacy Act (CCPA)** – for California users.</li>
            <li>**Children’s Online Privacy Protection Act (COPPA)** – no services for children under 13.</li>
          </ul>

          <h2>14. Contact & Support</h2>
          <p>
            For any queries, complaints, or legal concerns, please contact us at:
          </p>
          <p>
            <strong>Venus Digital</strong><br/>
            📧 Email: <a href="mailto:astronuminfo@gmail.com">astronuminfo@gmail.com</a><br/>
            🏢 Address: Mumbai, Maharashtra, India
          </p>
        </div>
      </div>
    </div>
  );
}
