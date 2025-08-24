'use client';

import { useRouter } from 'next/navigation';

export default function PrivacyPolicyPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-gray-900/95 backdrop-blur-sm border-b border-gray-700/50">
        <div className="flex items-center justify-between px-4 py-4">
          <button 
            onClick={() => router.push('/')}
            className="w-10 h-10 flex items-center justify-center bg-gray-800 rounded-full"
          >
            <i className="ri-arrow-left-line text-white text-lg"></i>
          </button>
          <h1 className="text-lg font-bold text-white">Privacy Policy</h1>
          <div className="w-10"></div>
        </div>
      </div>

      <div className="px-4 py-6">
        <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50 prose prose-invert">
          <p>Last updated: {new Date().toLocaleDateString()}</p>
          
          <h2>1. Introduction</h2>
          <p>
            Welcome to Astronum. We are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our application.
          </p>

          <h2>2. Information We Collect</h2>
          <p>
            We may collect information about you in a variety of ways. The information we may collect via the Application includes:
          </p>
          <ul>
            <li><strong>Personal Data:</strong> Personally identifiable information, such as your name, email address, phone number, and date of birth that you voluntarily give to us when you register with the Application.</li>
            <li><strong>Device Information:</strong> Information about your mobile device, including your device ID, model, and manufacturer.</li>
          </ul>

          <h2>3. Use of Your Information</h2>
          <p>
            Having accurate information about you permits us to provide you with a smooth, efficient, and customized experience. Specifically, we may use information collected about you via the Application to:
          </p>
          <ul>
            <li>Create and manage your account.</li>
            <li>Generate personalized numerology reports.</li>
            <li>Send you push notifications, should you choose to allow them.</li>
            <li>Monitor and analyze usage and trends to improve your experience with the Application.</li>
          </ul>

          <h2>4. Disclosure of Your Information</h2>
          <p>
            We do not share, sell, rent, or trade your information with third parties for their commercial purposes.
          </p>

          <h2>5. Security of Your Information</h2>
          <p>
            We use administrative, technical, and physical security measures to help protect your personal information. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that despite our efforts, no security measures are perfect or impenetrable.
          </p>
          
          <h2>6. Contact Us</h2>
          <p>
            If you have questions or comments about this Privacy Policy, please contact us at: support@astronum.com
          </p>
        </div>
      </div>
    </div>
  );
}
