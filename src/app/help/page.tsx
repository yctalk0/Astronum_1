'use client';

import { useRouter } from 'next/navigation';

export default function HelpPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background text-foreground p-4">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => router.back()}
          className="w-10 h-10 flex items-center justify-center bg-card rounded-full"
        >
          <i className="ri-arrow-left-line text-lg"></i>
        </button>
        <h1 className="text-lg font-bold">Help & Support</h1>
        <div className="w-10"></div>
      </div>
      <div className="bg-card p-4 rounded-lg">
        <p>If you need help, please contact us at support@example.com</p>
      </div>
    </div>
  );
}
