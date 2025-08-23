
import { doc, setDoc, getDoc, serverTimestamp, updateDoc } from "firebase/firestore"; 
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/firebase";

export interface UserProfile {
    uid: string;
    firstName: string;
    lastName: string;
    email: string;
    countryCode: string;
    phoneNumber: string;
    dateOfBirth: string;
    profilePictureUrl?: string;
    fcmToken?: string;
    notificationsEnabled?: boolean;
    createdAt: any;
}

export async function saveUserData(userData: Omit<UserProfile, 'createdAt' | 'profilePictureUrl' | 'fcmToken' | 'notificationsEnabled'>): Promise<void> {
    const userRef = doc(db, "NumerologyUsers", userData.uid);
    await setDoc(userRef, {
        ...userData,
        notificationsEnabled: true, // Default to true
        createdAt: serverTimestamp()
    }, { merge: true });
}

export async function getUserData(uid: string): Promise<UserProfile | null> {
    console.log('Attempting to fetch user data for UID:', uid);
    const userRef = doc(db, "NumerologyUsers", uid);
    console.log('User document reference created:', userRef.path);
    const docSnap = await getDoc(userRef);

    if (docSnap.exists()) {
        console.log('User document found.');
        return docSnap.data() as UserProfile;
    } else {
        console.log("No such document!");
        return null;
    }
}

export async function updateUserProfile(uid: string, data: Partial<UserProfile>): Promise<void> {
    const userRef = doc(db, "NumerologyUsers", uid);
    await updateDoc(userRef, data);
}

export async function uploadProfilePicture(uid: string, file: File): Promise<string> {
    const storageRef = ref(storage, `profilePictures/${uid}/${file.name}`);
    await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(storageRef);
    await updateUserProfile(uid, { profilePictureUrl: downloadURL });
    return downloadURL;
}
