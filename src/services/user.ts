import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore"; 
import { db } from "@/lib/firebase";

export interface UserProfile {
    uid: string;
    firstName: string;
    lastName: string;
    countryCode: string;
    phoneNumber: string;
    dateOfBirth: string;
    email?: string;
    createdAt: any;
}

export async function saveUserData(userData: Omit<UserProfile, 'createdAt'>): Promise<void> {
    const userRef = doc(db, "users", userData.uid);
    await setDoc(userRef, {
        ...userData,
        createdAt: serverTimestamp()
    }, { merge: true });
}

export async function getUserData(uid: string): Promise<UserProfile | null> {
    const userRef = doc(db, "users", uid);
    const docSnap = await getDoc(userRef);

    if (docSnap.exists()) {
        return docSnap.data() as UserProfile;
    } else {
        console.log("No such document!");
        return null;
    }
}
