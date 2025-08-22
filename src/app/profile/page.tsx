
'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import withAuth from '@/components/withAuth';
import Image from 'next/image';
import { useAuth } from '@/components/auth-provider';
import { getUserData, UserProfile, updateUserProfile } from '@/services/user';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { storage } from '@/lib/firebase';

function ProfilePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [userData, setUserData] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [profilePictureUrl, setProfilePictureUrl] = useState('');

  const [notifications, setNotifications] = useState(true);
  const [emailUpdates, setEmailUpdates] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [showSaveMessage, setShowSaveMessage] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      getUserData(user.uid).then(profile => {
        if (profile) {
          setUserData(profile);
          setFirstName(profile.firstName);
          setLastName(profile.lastName);
          setEmail(profile.email || '');
          setPhone(profile.phoneNumber || '');
          setDateOfBirth(profile.dateOfBirth);
          setProfilePictureUrl(profile.profilePictureUrl || '');
        }
        setLoading(false);
      });
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      await updateUserProfile(user.uid, {
        firstName,
        lastName,
        email,
        phoneNumber: phone,
        dateOfBirth,
      });
      setShowSaveMessage(true);
      setTimeout(() => setShowSaveMessage(false), 3000);
      toast({
        title: "Profile Updated",
        description: "Your changes have been saved successfully.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: "Could not save your profile changes.",
      });
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || event.target.files.length === 0 || !user) return;
    
    const file = event.target.files[0];
    setUploading(true);

    try {
      const storageRef = ref(storage, `users/${user.uid}/profile.jpg`);
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);
      
      await updateUserProfile(user.uid, { profilePictureUrl: downloadURL });
      setProfilePictureUrl(downloadURL);

      toast({
        title: "Photo Uploaded",
        description: "Your profile picture has been updated.",
      });
    } catch (error) {
      console.error("Error uploading file:", error);
      toast({
        variant: "destructive",
        title: "Upload Failed",
        description: "Could not upload your new profile picture.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleChangePhotoClick = () => {
    fileInputRef.current?.click();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center justify-between px-4 py-4">
          <Link href="/PredictionResult" className="w-10 h-10 flex items-center justify-center bg-card rounded-full">
            <i className="ri-arrow-left-line text-foreground text-lg"></i>
          </Link>
          <h1 className="text-lg font-bold text-foreground">Profile Settings</h1>
          <div className="w-10"></div>
        </div>
      </div>

      <div className="px-4 pb-6">
        {/* Profile Image Section */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-4 mb-4 border border-border">
          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center mx-auto mb-3 relative overflow-hidden">
                {profilePictureUrl ? (
                    <Image
                        src={profilePictureUrl}
                        alt="Profile Picture"
                        fill
                        style={{objectFit: 'cover'}}
                        className="rounded-full"
                    />
                ) : (
                    <i className="ri-user-line text-primary-foreground text-2xl"></i>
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
              onClick={handleChangePhotoClick}
              disabled={uploading}
              className="bg-muted hover:bg-muted/80 text-foreground py-2 px-4 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <i className="ri-camera-line mr-2"></i>
                  Change Photo
                </>
              )}
            </button>
          </div>
        </div>

        {/* Personal Information */}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="bg-card backdrop-blur-sm rounded-2xl p-4 border border-border">
            <div className="flex items-center mb-3">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                <i className="ri-user-line text-white text-sm"></i>
              </div>
              <h3 className="text-base font-semibold text-foreground">Personal Information</h3>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">First Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3 py-2 bg-muted border border-border rounded-lg text-foreground text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3 py-2 bg-muted border border-border rounded-lg text-foreground text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-muted border border-border rounded-lg text-foreground text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-muted border border-border rounded-lg text-foreground text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Date of Birth</label>
                <input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full px-3 py-2 bg-muted border border-border rounded-lg text-foreground text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                />
              </div>
            </div>
          </div>

          {/* Notification Settings */}
          <div className="bg-card backdrop-blur-sm rounded-2xl p-4 border border-border">
            <div className="flex items-center mb-3">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center mr-3">
                <i className="ri-notification-line text-white text-sm"></i>
              </div>
              <h3 className="text-base font-semibold text-foreground">Notifications</h3>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-foreground text-sm font-medium">Push Notifications</div>
                  <div className="text-muted-foreground text-xs">Daily numerology updates</div>
                </div>
                <div className="relative">
                  <input
                    type="checkbox"
                    id="notifications"
                    checked={notifications}
                    onChange={(e) => setNotifications(e.target.checked)}
                    className="sr-only"
                  />
                  <label
                    htmlFor="notifications"
                    className={`block w-12 h-6 rounded-full cursor-pointer transition-colors ${
                      notifications ? 'bg-primary' : 'bg-muted'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 bg-white rounded-full shadow-lg transform transition-transform ${
                        notifications ? 'translate-x-6' : 'translate-x-0.5'
                      } mt-0.5`}
                    ></div>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-foreground text-sm font-medium">Email Updates</div>
                  <div className="text-muted-foreground text-xs">Weekly insights and tips</div>
                </div>
                <div className="relative">
                  <input
                    type="checkbox"
                    id="emailUpdates"
                    checked={emailUpdates}
                    onChange={(e) => setEmailUpdates(e.target.checked)}
                    className="sr-only"
                  />
                  <label
                    htmlFor="emailUpdates"
                    className={`block w-12 h-6 rounded-full cursor-pointer transition-colors ${
                      emailUpdates ? 'bg-primary' : 'bg-muted'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 bg-white rounded-full shadow-lg transform transition-transform ${
                        emailUpdates ? 'translate-x-6' : 'translate-x-0.5'
                      } mt-0.5`}
                    ></div>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* App Preferences */}
          <div className="bg-card backdrop-blur-sm rounded-2xl p-4 border border-border">
            <div className="flex items-center mb-3">
              <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center mr-3">
                <i className="ri-settings-line text-white text-sm"></i>
              </div>
              <h3 className="text-base font-semibold text-foreground">App Preferences</h3>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Theme</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={`p-2 rounded-lg text-sm font-medium transition-colors ${
                      theme === 'dark' 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    }`}
                  >
                    <i className="ri-moon-line mr-2"></i>Dark
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={`p-2 rounded-lg text-sm font-medium transition-colors ${
                      theme === 'light' 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    }`}
                  >
                    <i className="ri-sun-line mr-2"></i>Light
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Privacy & Security */}
          <div className="bg-card backdrop-blur-sm rounded-2xl p-4 border border-border">
            <div className="flex items-center mb-3">
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center mr-3">
                <i className="ri-shield-line text-white text-sm"></i>
              </div>
              <h3 className="text-base font-semibold text-foreground">Privacy & Security</h3>
            </div>
            
            <div className="space-y-2">
              <button 
                type="button"
                className="w-full flex items-center justify-between p-3 bg-muted hover:bg-muted/80 rounded-lg text-sm text-foreground transition-colors"
              >
                <span>Change Password</span>
                <i className="ri-arrow-right-s-line"></i>
              </button>
              <button 
                type="button"
                className="w-full flex items-center justify-between p-3 bg-muted hover:bg-muted/80 rounded-lg text-sm text-foreground transition-colors"
              >
                <span>Privacy Policy</span>
                <i className="ri-arrow-right-s-line"></i>
              </button>
              <button 
                type="button"
                className="w-full flex items-center justify-between p-3 bg-muted hover:bg-muted/80 rounded-lg text-sm text-foreground transition-colors"
              >
                <span>Terms of Service</span>
                <i className="ri-arrow-right-s-line"></i>
              </button>
            </div>
          </div>

          {/* Save Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground py-3 px-6 rounded-xl font-bold text-base hover:opacity-90 transition-all shadow-lg"
            >
              <i className="ri-save-line mr-2"></i>
              Save Changes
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
                className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-400 py-2 px-4 rounded-lg text-sm font-medium transition-colors border border-red-500/50"
              >
                <i className="ri-delete-bin-line mr-2"></i>
                Delete Account
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default withAuth(ProfilePage);
