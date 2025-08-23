'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, User, updatePassword, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserData, updateUserProfile, UserProfile } from '@/services/user';
import Link from 'next/link';

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // State for form fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [countryCode, setCountryCode] = useState('');


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const profile = await getUserData(currentUser.uid);
          if (profile) {
            // Populate form state with existing data
            setFirstName(profile.firstName || '');
            setLastName(profile.lastName || '');
            setEmail(currentUser.email || profile.email || ''); // Prefer auth email
            setPhoneNumber(profile.phoneNumber || '');
            setDateOfBirth(profile.dateOfBirth ? profile.dateOfBirth.split('T')[0] : '');
            setCountryCode(profile.countryCode || '');
          }
        } catch (err: any) {
          console.error('Error fetching user profile:', err);
          setError(err.message);
        } finally {
          setLoading(false);
        }
      } else {
        // No user is signed in.
        router.push('/');
      }
    });

    return () => unsubscribe();
  }, [router]);

  const handleUpdateProfile = async () => {
    if (!user) {
      setError('You must be logged in to update your profile.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const updatedData: Partial<UserProfile> = {
        uid: user.uid,
        firstName,
        lastName,
        email,
        phoneNumber,
        dateOfBirth,
        countryCode,
      };
      await updateUserProfile(user.uid, updatedData);
      alert('Profile updated successfully!');
    } catch (err: any) {
      console.error('Error updating profile:', err);
      setError('Failed to update profile: ' + err.message);
    } finally {
      setLoading(false);
    }
  };
  
  const handleChangePassword = () => {
    if (!user) {
        setError("You must be logged in to change your password.");
        return;
    }

    const newPassword = prompt("Please enter your new password (must be at least 6 characters).");

    if (newPassword && newPassword.length >= 6) {
        updatePassword(user, newPassword)
            .then(() => {
                alert("Password updated successfully!");
            })
            .catch((error) => {
                console.error("Password Update Error:", error);
                setError(`Error: ${error.message}. For security, you may need to sign out and sign back in to change your password.`);
            });
    } else if (newPassword) {
        alert("Password is too short. It must be at least 6 characters long.");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error) {
      console.error('Logout Error:', error);
      setError('Failed to log out.');
    }
  };


  if (loading) {
    return <div className="flex justify-center items-center min-h-screen bg-background">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-4">
       <div className="text-center mb-6">
         <h1 className="text-2xl font-bold">Profile Settings</h1>
       </div>

      <div className="max-w-md mx-auto bg-card p-8 rounded-lg shadow-lg">
        <div className="space-y-6">
          <h2 className="text-xl font-bold flex items-center"><i className="ri-user-line mr-2"></i>Personal Information</h2>
          
          {error && <p className="text-red-500 bg-red-900/50 p-3 rounded-md text-sm">{error}</p>}

          <div>
            <label htmlFor="firstName" className="block text-sm font-medium text-muted-foreground">First Name</label>
            <input type="text" id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-white" />
          </div>
          <div>
            <label htmlFor="lastName" className="block text-sm font-medium text-muted-foreground">Last Name</label>
            <input type="text" id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-white" />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-muted-foreground">Email Address</label>
            <input type="email" id="email" value={email} readOnly className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-white" />
          </div>
          <div>
            <label htmlFor="phoneNumber" className="block text-sm font-medium text-muted-foreground">Phone Number</label>
            <input type="tel" id="phoneNumber" value={`${countryCode} ${phoneNumber}`} onChange={(e) => {
              const parts = e.target.value.split(' ');
              setCountryCode(parts[0]);
              setPhoneNumber(parts.slice(1).join(' '));
            }} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-white" />
          </div>
          <div>
            <label htmlFor="dateOfBirth" className="block text-sm font-medium text-muted-foreground">Date of Birth</label>
            <input type="date" id="dateOfBirth" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-white" />
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button onClick={handleUpdateProfile} disabled={loading} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-2 px-4 rounded-md disabled:opacity-50 transition-colors">
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
            <button onClick={handleChangePassword} disabled={loading} className="w-full bg-muted hover:bg-muted/80 text-muted-foreground font-bold py-2 px-4 rounded-md disabled:opacity-50 transition-colors">
              Change Password
            </button>
          </div>
            <div className="mt-4">
              <button
                onClick={handleLogout}
                disabled={loading}
                className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground font-bold py-2 px-4 rounded-md disabled:opacity-50 transition-colors"
              >
                Logout
              </button>
            </div>
        </div>
      </div>
    </div>
  );
}
