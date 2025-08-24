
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
          <p><strong>Effective Date:</strong> {new Date().toLocaleDateString()}</p>
          
          <p>
            These Terms & Conditions (“Terms”) govern your use of our mobile application, Astronum (“the App”), and its services, including numerology-based predictions, affirmations, reminders, and premium features. By using our app, you agree to these Terms. If you do not agree, please do not use the app.
          </p>

          <h2>1. Use of the App</h2>
          <ul>
            <li>The app provides AI-generated numerology insights, affirmations, and auspicious timing reminders.</li>
            <li>You may use the app only for personal, non-commercial purposes.</li>
            <li>You must be at least 13 years old to use the app. If you are under 18, you must have parental consent.</li>
          </ul>

          <h2>2. AI-Powered Predictions & Disclaimer</h2>
          <ul>
              <li>This app uses Artificial Intelligence (AI) to generate predictions, insights, and reminders.</li>
              <li>Predictions (including lucky numbers, colors, activities, and timings) are based on algorithms and data interpretation.</li>
              <li>AI-generated content may not always be accurate, complete, or error-free.</li>
              <li>Predictions are intended for guidance, self-reflection, and entertainment purposes only.</li>
              <li>The app should not be used as a substitute for professional advice in financial, medical, legal, or personal matters.</li>
              <li>You agree that you will not hold Venus Digital, its affiliates, or developers responsible for any decisions you make based on app predictions.</li>
          </ul>

          <h2>3. Subscriptions & Payments</h2>
          <ul>
              <li>The app offers free, trial, and premium subscription plans.</li>
              <li>Subscription charges are processed securely via Google Play or Apple App Store.</li>
              <li>All payments are subject to the terms and policies of the respective app stores.</li>
              <li>Subscriptions automatically renew unless canceled before the renewal date.</li>
              <li>We do not provide refunds for partially used subscription periods.</li>
          </ul>

          <h2>4. Notifications & Reminders</h2>
          <ul>
              <li>The app may send you up to 4 daily notifications about auspicious timings, affirmations, or updates.</li>
              <li>Notifications are optional and can be managed or disabled in your device settings.</li>
          </ul>

          <h2>5. User Responsibilities</h2>
          <ul>
            <li>You agree to provide accurate personal information (e.g., date of birth) for generating predictions.</li>
            <li>You agree not to misuse the app or attempt to interfere with its systems.</li>
            <li>You are responsible for maintaining the confidentiality of your login details.</li>
          </ul>

          <h2>6. Intellectual Property</h2>
          <ul>
              <li>All content, design, AI-generated affirmations, and numerology insights are owned by Venus Digital.</li>
              <li>You may not copy, distribute, or resell app content without prior written consent.</li>
          </ul>

          <h2>7. Data & Privacy</h2>
          <ul>
              <li>Your data is handled according to our Privacy Policy.</li>
              <li>By using the app, you consent to the collection and use of your information as outlined in the Privacy Policy.</li>
          </ul>

          <h2>8. Limitation of Liability</h2>
          <ul>
              <li>Venus Digital provides the app “as is” without warranties of any kind.</li>
              <li>We do not guarantee uninterrupted service, accuracy of predictions, or specific outcomes.</li>
              <li>To the maximum extent permitted by law, Venus Digital is not liable for:
                  <ul>
                      <li>Decisions made based on predictions</li>
                      <li>Any financial, personal, or professional loss resulting from use of the app</li>
                      <li>Errors, inaccuracies, or delays caused by AI-generated content</li>
                  </ul>
              </li>
          </ul>

          <h2>9. Termination of Service</h2>
          <ul>
              <li>We may suspend or terminate your access to the app at any time if you:
                  <ul>
                      <li>Violate these Terms</li>
                      <li>Misuse the app or attempt to interfere with its functionality</li>
                      <li>Engage in fraudulent or harmful activity</li>
                  </ul>
              </li>
          </ul>

          <h2>10. Modifications</h2>
          <ul>
            <li>Venus Digital reserves the right to modify these Terms at any time.</li>
            <li>Updates will be posted in the app and effective immediately upon posting.</li>
          </ul>
          
          <h2>11. Contact Us</h2>
          <p>
            For questions, support, or complaints regarding these Terms:
          </p>
          <p>
            <strong>Venus Digital</strong><br/>
            Email: astronuminfo@gmail.com<br/>
            Address: Mumbai
          </p>
        </div>
      </div>
    </div>
  );
}
