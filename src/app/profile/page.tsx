
'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/components/auth-provider';
import { getUserData, updateUserProfile, UserProfile, uploadProfilePicture } from '@/services/user';
import { Loader2 } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { updatePassword } from 'firebase/auth';


export default function ProfilePage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [profilePictureUrl, setProfilePictureUrl] = useState<string | undefined>(undefined);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [showSaveMessage, setShowSaveMessage] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');


  useEffect(() => {
    if (user) {
      const fetchUserData = async () => {
        setLoading(true);
        const userData = await getUserData(user.uid);
        if (userData) {
          setProfile(userData);
          setFirstName(userData.firstName);
          setLastName(userData.lastName);
          setEmail(userData.email);
          setCountryCode(userData.countryCode);
          setPhoneNumber(userData.phoneNumber);
          setDateOfBirth(userData.dateOfBirth);
          setProfilePictureUrl(userData.profilePictureUrl);
          setNotificationsEnabled(userData.notificationsEnabled ?? true);
        }
        setLoading(false);
      };
      fetchUserData();
    } else {
      // If no user, redirect to login page after a short delay
      const timer = setTimeout(() => {
        if (!user) {
            router.push('/');
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [user, router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setSaving(true);
    try {
      await updateUserProfile(user.uid, {
        firstName,
        lastName,
        email,
        countryCode,
        phoneNumber,
        dateOfBirth,
        notificationsEnabled,
      });
      setShowSaveMessage(true);
      setTimeout(() => setShowSaveMessage(false), 3000);
    } catch (error) {
      console.error("Failed to save profile:", error);
    } finally {
        setSaving(false);
    }
  };
  
  const handleLogout = async () => {
    try {
      await auth.signOut();
      router.push('/'); // Redirect to home/login page after logout
    } catch (error) {
      console.error("Failed to log out:", error);
      // Optionally, show an error message to the user
    }
  };

  const handleChangePictureClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && user) {
      setSaving(true);
      try {
        const url = await uploadProfilePicture(user.uid, file);
        setProfilePictureUrl(url);
        setShowSaveMessage(true);
        setTimeout(() => setShowSaveMessage(false), 3000);
      } catch (error) {
        console.error("Failed to upload profile picture:", error);
      } finally {
        setSaving(false);
      }
    }
  };

  const handleChangePassword = async () => {
    setPasswordError('');
    setPasswordSuccess('');

    if (newPassword.length < 6) {
        setPasswordError("Password should be at least 6 characters.");
        return;
    }
    if (newPassword !== confirmPassword) {
        setPasswordError("Passwords do not match.");
        return;
    }

    if (user) {
        try {
            await updatePassword(user, newPassword);
            setPasswordSuccess("Password updated successfully!");
            setTimeout(() => {
                setShowPasswordDialog(false);
            }, 2000);
        } catch (error: any) {
            console.error("Password update error:", error);
            if (error.code === 'auth/requires-recent-login') {
              setPasswordError("This is a sensitive operation. Please log out and log back in to change your password.");
            } else {
              setPasswordError(error.message);
            }
        }
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-white" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-gray-900/95 backdrop-blur-sm border-b border-gray-700/50">
        <div className="flex items-center justify-between px-4 py-4">
          <Link href="/PredictionResult" className="w-10 h-10 flex items-center justify-center bg-gray-800 rounded-full">
            <i className="ri-arrow-left-line text-white text-lg"></i>
          </Link>
          <h1 className="text-lg font-bold text-white">Profile Settings</h1>
          <div className="w-10"></div>
        </div>
      </div>

      <div className="px-4 pb-6">
        {/* Profile Image Section */}
        <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-4 mb-4 border border-gray-700/50">
          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-3 relative overflow-hidden">
              {profilePictureUrl ? (
                  <Image src={profilePictureUrl} alt="Profile" layout="fill" objectFit="cover" />
              ) : (
                <i className="ri-user-line text-white text-2xl"></i>
              )}
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/*"
            />
            <button 
              onClick={handleChangePictureClick}
              disabled={saving}
              className="bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
            >
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin inline-block" /> : <i className="ri-camera-line mr-2"></i>}
              {saving ? 'Uploading...' : 'Change Photo'}
            </button>
          </div>
        </div>

        {/* Personal Information */}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-4 border border-gray-700/50">
            <div className="flex items-center mb-3">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                <i className="ri-user-line text-white text-sm"></i>
              </div>
              <h3 className="text-base font-semibold text-white">Personal Information</h3>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">First Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Phone Number</label>
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        className="w-1/4 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                        placeholder="+91"
                    />
                    <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="w-3/4 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Date of Birth</label>
                <input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
            </div>
          </div>
          
          <div className="my-4">
              <div className="w-full h-14 bg-card rounded-lg flex items-center justify-center border border-border">
                  <p className="text-muted-foreground text-sm">Ad banner placeholder</p>
              </div>
          </div>

          {/* Notification Settings */}
          <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-4 border border-gray-700/50">
            <div className="flex items-center mb-3">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center mr-3">
                <i className="ri-notification-line text-white text-sm"></i>
              </div>
              <h3 className="text-base font-semibold text-white">Notifications</h3>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-white text-sm font-medium">Push Notifications</div>
                  <div className="text-gray-400 text-xs">Daily numerology updates</div>
                </div>
                <Switch
                  id="notifications"
                  checked={notificationsEnabled}
                  onCheckedChange={setNotificationsEnabled}
                />
              </div>
            </div>
          </div>

          {/* App Preferences */}
          <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-4 border border-gray-700/50">
            <div className="flex items-center mb-3">
              <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center mr-3">
                <i className="ri-settings-line text-white text-sm"></i>
              </div>
              <h3 className="text-base font-semibold text-white">App Preferences</h3>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Theme</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={`p-2 rounded-lg text-sm font-medium transition-colors ${
                      theme === 'dark' 
                        ? 'bg-purple-500 text-white' 
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    <i className="ri-moon-line mr-2"></i>Dark
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={`p-2 rounded-lg text-sm font-medium transition-colors ${
                      theme === 'light' 
                        ? 'bg-purple-500 text-white' 
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    <i className="ri-sun-line mr-2"></i>Light
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="my-4">
              <div className="w-full h-14 bg-card rounded-lg flex items-center justify-center border border-border">
                  <p className="text-muted-foreground text-sm">Ad banner placeholder</p>
              </div>
          </div>

          {/* Privacy & Security */}
          <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-4 border border-gray-700/50">
            <div className="flex items-center mb-3">
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center mr-3">
                <i className="ri-shield-line text-white text-sm"></i>
              </div>
              <h3 className="text-base font-semibold text-white">Privacy & Security</h3>
            </div>
            
            <div className="space-y-2">
              <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
                <DialogTrigger asChild>
                  <button 
                    type="button"
                    className="w-full flex items-center justify-between p-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg text-sm text-white transition-colors"
                  >
                    <span>Change Password</span>
                    <i className="ri-arrow-right-s-line"></i>
                  </button>
                </DialogTrigger>
                <DialogContent className="bg-gray-800 border-gray-700 text-white">
                  <DialogHeader>
                    <DialogTitle>Change Password</DialogTitle>
                    <DialogDescription>
                      Enter a new password below.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <Input 
                      type="password"
                      placeholder="New Password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="bg-gray-700 border-gray-600 text-white"
                    />
                     <Input 
                      type="password"
                      placeholder="Confirm New Password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="bg-gray-700 border-gray-600 text-white"
                    />
                     {passwordError && <p className="text-red-400 text-sm">{passwordError}</p>}
                     {passwordSuccess && <p className="text-green-400 text-sm">{passwordSuccess}</p>}
                  </div>
                  <DialogFooter>
                    <Button onClick={handleChangePassword} className="bg-blue-600 hover:bg-blue-700">Save Password</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Link 
                href="/privacy-policy"
                className="w-full flex items-center justify-between p-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg text-sm text-white transition-colors"
              >
                <span>Privacy Policy</span>
                <i className="ri-arrow-right-s-line"></i>
              </Link>
              <Link
                href="/terms-of-service"
                className="w-full flex items-center justify-between p-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg text-sm text-white transition-colors"
              >
                <span>Terms of Service</span>
                <i className="ri-arrow-right-s-line"></i>
              </Link>
            </div>
          </div>

          {/* Save Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-6 rounded-xl font-bold text-base hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg disabled:opacity-50"
            >
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <i className="ri-save-line mr-2"></i>}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>

          {/* Success Message */}
          {showSaveMessage && (
            <div className="fixed bottom-4 left-4 right-4 bg-green-500 text-white py-3 px-4 rounded-xl shadow-lg z-50">
              <div className="flex items-center">
                <i className="ri-check-line mr-2"></i>
                Profile updated successfully!
              </div>
            </div>
          )}

          {/* Danger Zone */}
          <div className="bg-red-500/10 backdrop-blur-sm rounded-2xl p-4 border border-red-500/30">
            <div className="flex items-center mb-3">
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center mr-3">
                <i className="ri-error-warning-line text-white text-sm"></i>
              </div>
              <h3 className="text-base font-semibold text-red-400">Danger Zone</h3>
            </div>
            
            <div className="space-y-2">
               <button 
                type="button"
                onClick={handleLogout}
                className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-400 py-2 px-4 rounded-lg text-sm font-medium transition-colors border border-red-500/50"
              >
                <i className="ri-logout-box-line mr-2"></i>
                Logout
              </button>
              <button 
                type="button"
                className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-400 py-2 px-4 rounded-lg text-sm font-medium transition-colors border border-red-500/50"
              >
                <i className="ri-delete-bin-line mr-2"></i>
                Delete Account
              </button>
            </div>
          </div>
        </form>
        <div className="my-4">
            <div className="w-full h-14 bg-card rounded-lg flex items-center justify-center border border-border">
                <p className="text-muted-foreground text-sm">Ad banner placeholder</p>
            </div>
        </div>
      </div>
    </div>
  );
}
