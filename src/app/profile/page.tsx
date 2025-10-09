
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
import { getFunctions, httpsCallable } from 'firebase/functions';
import imageCompression from 'browser-image-compression';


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

  // Delete account dialog state
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const formatDateForInput = (dateString: string) => {
    if (!dateString) return '';
    // Handles both YYYY-MM-DD and DD-MM-YYYY
    const parts = dateString.split(/[-/]/);
    if (parts.length === 3) {
      if (parts[0].length === 4) { // YYYY-MM-DD
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
      return dateString; // Assume DD-MM-YYYY
    }
    return dateString;
  };
  
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Keep only digits and limit to 8 digits (DDMMYYYY)
    const rawValue = e.target.value.replace(/\D/g, '').slice(0, 8);
    const day = rawValue.slice(0, 2);
    const month = rawValue.slice(2, 4);
    const year = rawValue.slice(4, 8);

    // Always show the separators so dashes are visible while typing.
    // Example outputs as the user types:
    // "3"       -> "3"
    // "30"      -> "30-"
    // "301"     -> "30-1"
    // "3012"    -> "30-12-"
    // "301220"  -> "30-12-20"
    let formattedInput = day;
    if (rawValue.length >= 2) {
      formattedInput += '-';
    }
    formattedInput += month;
    if (rawValue.length >= 4) {
      formattedInput += '-';
    }
    formattedInput += year;

    setDateOfBirth(formattedInput);
  };


  useEffect(() => {
    if (user) {
      const fetchUserData = async () => {
        setLoading(true);
        const userData = await getUserData(user.uid);
        if (userData) {
          // --- Timezone Auto-Update ---
          // If the user's timezone isn't stored or has changed, update it in Firestore.
          // This is a good-enough approach for most cases. A more robust solution
          // might involve asking for confirmation if it changes, but this is seamless.
          const currentTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
          if (userData.timezone !== currentTimezone) {
            try {
              await updateUserProfile(user.uid, { timezone: currentTimezone });
              // Update local state to prevent re-triggering on every render
              userData.timezone = currentTimezone;
            } catch (error) {
              console.warn("Could not auto-update user timezone:", error);
            }
          }
          
          setProfile(userData);
          setFirstName(userData.firstName);
          setLastName(userData.lastName);
          setEmail(userData.email);
          setCountryCode(userData.countryCode);
          setPhoneNumber(userData.phoneNumber);
          setDateOfBirth(formatDateForInput(userData.dateOfBirth));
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
            const options = {
                maxSizeMB: 0.5, // (max file size in MB)
                maxWidthOrHeight: 1024,
                useWebWorker: true
            };
            const compressedFile = await imageCompression(file, options);
            const url = await uploadProfilePicture(user.uid, compressedFile);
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
                setNewPassword('');
                setConfirmPassword('');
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


  const handleDeleteAccount = async () => {
    setDeleteError('');
    if (!user) return;
    setDeleting(true);
    try {
      const functions = getFunctions();
      const deleteFn = httpsCallable(functions, 'deleteUserAccount');
      const res = await deleteFn();
      const data: any = (res && (res as any).data) || undefined;
      if (data && (data.success === true || data === true)) {
        // after account deletion sign the user out and redirect
        await auth.signOut();
        router.push('/');
      } else {
        setDeleteError('Failed to delete account. Please try again later.');
      }
    } catch (err: any) {
      console.error('Delete account error:', err);
      setDeleteError(err?.message || 'Failed to delete account.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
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
            <i className="ri-arrow-left-line text-lg"></i>
          </Link>
          <h1 className="text-lg font-bold">Profile Settings</h1>
          <div className="w-10"></div>
        </div>
      </div>

      <div className="px-4 pb-6">
        {/* Profile Image Section */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-4 my-4 border border-border">
          <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center mx-auto mb-3 relative overflow-hidden">
              {profilePictureUrl ? (
                  <Image src={profilePictureUrl} alt="Profile" fill style={{ objectFit: 'cover' }} />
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
            <Button
              onClick={handleChangePictureClick}
              disabled={saving}
              variant="secondary"
              className="disabled:opacity-50"
            >
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin inline-block" /> : <i className="ri-camera-line mr-2"></i>}
              {saving ? 'Uploading...' : 'Change Photo'}
            </Button>
          </div>
        </div>

        {/* Personal Information */}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="bg-card backdrop-blur-sm rounded-2xl p-4 border border-border">
            <div className="flex items-center mb-3">
              <div className="w-6 h-6 bg-blue-500/20 rounded-full flex items-center justify-center mr-3">
                <i className="ri-user-line text-blue-400 text-sm"></i>
              </div>
              <h3 className="text-base font-semibold text-foreground">Personal Information</h3>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">First Name</label>
                  <Input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Last Name</label>
                  <Input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Email Address</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Phone Number</label>
                <div className="flex gap-2">
                    <Input
                        type="text"
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        className="w-1/4 text-sm"
                        placeholder="+91"
                    />
                    <Input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="w-3/4 text-sm"
                    />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Date of Birth</label>
                <Input
                  type="text"
                  placeholder="DD-MM-YYYY"
                  value={dateOfBirth}
                  onChange={handleDateChange}
                  className="w-full text-sm"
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
          <div className="bg-card backdrop-blur-sm rounded-2xl p-4 border border-border">
            <div className="flex items-center mb-3">
              <div className="w-6 h-6 bg-green-500/20 rounded-full flex items-center justify-center mr-3">
                <i className="ri-notification-line text-green-400 text-sm"></i>
              </div>
              <h3 className="text-base font-semibold text-foreground">Notifications</h3>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-foreground text-sm font-medium">Push Notifications</div>
                  <div className="text-muted-foreground text-xs">Daily numerology updates</div>
                </div>
                <Switch
                  id="notifications"
                  checked={notificationsEnabled}
                  onCheckedChange={setNotificationsEnabled}
                />
              </div>
            </div>
          </div>
          
          <div className="my-4">
              <div className="w-full h-14 bg-card rounded-lg flex items-center justify-center border border-border">
                  <p className="text-muted-foreground text-sm">Ad banner placeholder</p>
              </div>
          </div>

          {/* App Preferences */}
          <div className="bg-card backdrop-blur-sm rounded-2xl p-4 border border-border">
            <div className="flex items-center mb-3">
              <div className="w-6 h-6 bg-purple-500/20 rounded-full flex items-center justify-center mr-3">
                <i className="ri-settings-line text-purple-400 text-sm"></i>
              </div>
              <h3 className="text-base font-semibold text-foreground">App Preferences</h3>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Theme</label>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant={theme === 'dark' ? 'default' : 'secondary'}
                    onClick={() => setTheme('dark')}
                  >
                    <i className="ri-moon-line mr-2"></i>Dark
                  </Button>
                  <Button
                    type="button"
                    variant={theme === 'light' ? 'default' : 'secondary'}
                    onClick={() => setTheme('light')}
                  >
                    <i className="ri-sun-line mr-2"></i>Light
                  </Button>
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
          <div className="bg-card backdrop-blur-sm rounded-2xl p-4 border border-border">
            <div className="flex items-center mb-3">
              <div className="w-6 h-6 bg-red-500/20 rounded-full flex items-center justify-center mr-3">
                <i className="ri-shield-line text-red-400 text-sm"></i>
              </div>
              <h3 className="text-base font-semibold text-foreground">Privacy & Security</h3>
            </div>
            
            <div className="space-y-2">
              {/* <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
                <DialogTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full flex items-center justify-between p-3 text-foreground"
                  >
                    <span>Change Password</span>
                    <i className="ri-arrow-right-s-line"></i>
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-border text-foreground">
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
                    />
                     <Input 
                      type="password"
                      placeholder="Confirm New Password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                     {passwordError && <p className="text-red-400 text-sm">{passwordError}</p>}
                     {passwordSuccess && <p className="text-green-400 text-sm">{passwordSuccess}</p>}
                  </div>
                  <DialogFooter>
                    <Button onClick={handleChangePassword}>Save Password</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog> */}

              <Link 
                href="/privacy-policy"
                className="w-full flex items-center justify-between p-3 text-foreground hover:bg-muted rounded-lg"
              >
                <span>Privacy Policy</span>
                <i className="ri-arrow-right-s-line"></i>
              </Link>
              <Link
                href="/terms-of-service"
                className="w-full flex items-center justify-between p-3 text-foreground hover:bg-muted rounded-lg"
              >
                <span>Terms of Service</span>
                <i className="ri-arrow-right-s-line"></i>
              </Link>
            </div>
          </div>

          {/* Save Button */}
          <div className="pt-2">
            <Button
              type="submit"
              disabled={saving}
              className="w-full bg-primary text-primary-foreground py-3 px-6 rounded-xl font-bold text-base hover:bg-primary/90 transition-all shadow-lg disabled:opacity-50"
            >
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <i className="ri-save-line mr-2"></i>}
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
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
          <div className="bg-destructive/10 backdrop-blur-sm rounded-2xl p-4 border border-destructive/30">
            <div className="flex items-center mb-3">
              <div className="w-6 h-6 bg-destructive rounded-full flex items-center justify-center mr-3">
                <i className="ri-error-warning-line text-destructive-foreground text-sm"></i>
              </div>
              <h3 className="text-base font-semibold text-destructive-foreground">Danger Zone</h3>
            </div>
            
            <div className="space-y-2">
               <Button
                type="button"
                variant="destructive"
                onClick={handleLogout}
                className="w-full"
              >
                <i className="ri-logout-box-line mr-2"></i>
                Logout
              </Button>
              <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <DialogTrigger asChild>
                  <Button
                    type="button"
                    variant="destructive"
                    className="w-full"
                  >
                    <i className="ri-delete-bin-line mr-2"></i>
                    Delete Account
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-border text-foreground">
                  <DialogHeader>
                    <DialogTitle>Delete Account</DialogTitle>
                    <DialogDescription>
                      This will permanently delete your account and all associated data. This action cannot be undone.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="py-4">
                    {deleteError && <p className="text-red-400 text-sm mb-2">{deleteError}</p>}
                    <div className="text-sm text-muted-foreground mb-4">Are you sure you want to delete your account? This will remove your profile, reading history, notifications and predictions.</div>
                    <div className="flex gap-2">
                      <Button variant="secondary" onClick={() => setShowDeleteDialog(false)}>Cancel</Button>
                      <Button variant="destructive" onClick={handleDeleteAccount} disabled={deleting}>
                        {deleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin inline-block" /> : null}
                        {deleting ? 'Deleting...' : 'Delete Account'}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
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
