'use client';
      
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase'; // Import Firebase auth

export default function HelpPage() {
  const router = useRouter();

  // Function to handle user logout
  const handleLogout = async () => {
    try {
      await auth.signOut();
      router.push('/'); // Redirect to home/login page after logout
    } catch (error) {
      console.error("Failed to log out:", error);
      // Optionally, show an error message to the user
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
     <div className="bg-card p-4 rounded-lg">
       <p>If you need help, please contact us at support@example.com</p>

       {/* Logout Button Added Here */}
       <div className="border-t border-border mt-4 pt-4">
         <button 
           onClick={handleLogout}
           className="w-full flex items-center px-3 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg text-sm transition-colors"
         >
           <i className="ri-logout-box-r-line mr-3 text-base"></i>
           Logout
         </button>
       </div>
     </div>
   </div>
  );
}
