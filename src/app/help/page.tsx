'use client';
      
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';

export default function HelpPage() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await auth.signOut();
      router.push('/');
    } catch (error) {
      console.error("Failed to log out:", error);
    }
  };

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
     <div className="bg-card p-6 rounded-2xl border border-border">
        <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-foreground">AstroNum Support</h2>
            <p className="text-muted-foreground text-sm">We're here to help you on your numerology journey.</p>
        </div>

        <div className="space-y-6">
            <div>
                <h3 className="text-base font-semibold text-primary mb-2">How to Contact Us</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start">
                        <i className="ri-mail-send-line text-primary mt-1 mr-2"></i>
                        <span><strong>Email Support:</strong> Write to us at <a href="mailto:astronuminfo@gmail.com" className="text-primary hover:underline">astronuminfo@gmail.com</a></span>
                    </li>
                    <li className="flex items-start">
                        <i className="ri-time-line text-primary mt-1 mr-2"></i>
                        <span><strong>Response Time:</strong> We usually respond within 24–48 hours (excluding weekends and holidays).</span>
                    </li>
                     <li className="flex items-start">
                        <i className="ri-calendar-line text-primary mt-1 mr-2"></i>
                        <span><strong>Support Hours:</strong> Monday – Friday, 10:00 AM – 6:00 PM (IST).</span>
                    </li>
                </ul>
            </div>

            <div>
                <h3 className="text-base font-semibold text-primary mb-2">What We Can Help You With</h3>
                 <ul className="space-y-2 text-sm text-muted-foreground list-disc list-inside">
                    <li>Issues with app login, notifications, or settings</li>
                    <li>Questions about daily predictions, reports, or numerology features</li>
                    <li>Subscription, billing, or account-related queries</li>
                    <li>Feedback, suggestions, or feature requests</li>
                </ul>
            </div>
            
             <div>
                <h3 className="text-base font-semibold text-primary mb-2">Important Notes</h3>
                 <ul className="space-y-2 text-sm text-muted-foreground list-disc list-inside">
                    <li><strong>AI-Generated Predictions:</strong> Please note that all numerology insights and predictions in this app are AI-generated and may not always be 100% accurate. Use them as guidance, not as absolute truth.</li>
                    <li><strong>Non-Emergency Support:</strong> Our app does not provide medical, financial, or legal advice. For emergencies, please contact the relevant professional directly.</li>
                </ul>
            </div>

            <div>
                <h3 className="text-base font-semibold text-primary mb-2">Feedback & Improvements</h3>
                <p className="text-sm text-muted-foreground">
                    We continuously work to improve AstroNum. If you have ideas or suggestions, please email us at <a href="mailto:astronuminfo@gmail.com" className="text-primary hover:underline">astronuminfo@gmail.com</a> with the subject line: "Feedback – AstroNum App".
                </p>
            </div>
        </div>

       <div className="border-t border-border mt-6 pt-4">
         <button 
           onClick={handleLogout}
           className="w-full flex items-center justify-center px-3 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg text-sm transition-colors"
         >
           <i className="ri-logout-box-r-line mr-2 text-base"></i>
           Logout
         </button>
       </div>
     </div>
   </div>
  );
}
