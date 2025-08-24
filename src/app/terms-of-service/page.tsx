'use client';

import { useRouter } from 'next/navigation';

export default function TermsOfServicePage() {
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
          <h1 className="text-lg font-bold text-white">Terms of Service</h1>
          <div className="w-10"></div>
        </div>
      </div>

      <div className="px-4 py-6">
        <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50 prose prose-invert">
          <p>Last updated: {new Date().toLocaleDateString()}</p>
          
          <h2>1. Agreement to Terms</h2>
          <p>
            By using our application, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the application.
          </p>

          <h2>2. Use of the Service</h2>
          <p>
            You agree to use the service only for lawful purposes and in a way that does not infringe the rights of, restrict or inhibit anyone else's use and enjoyment of the application.
          </p>

          <h2>3. Intellectual Property</h2>
          <p>
            The application and its original content, features, and functionality are and will remain the exclusive property of Astronum and its licensors.
          </p>
          
          <h2>4. Termination</h2>
          <p>
            We may terminate or suspend your account immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.
          </p>
          
          <h2>5. Contact Us</h2>
          <p>
            If you have any questions about these Terms, please contact us at: support@astronum.com
          </p>
        </div>
      </div>
    </div>
  );
}
