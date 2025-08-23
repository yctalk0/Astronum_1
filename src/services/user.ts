
import { doc, setDoc, getDoc, serverTimestamp, updateDoc, collection, query, where, getDocs, orderBy, limit } from "firebase/firestore"; 
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import { DailyPredictionOutput } from "@/ai/flows/schemas";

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

export interface ReadingHistoryItem extends DailyPredictionOutput {
    id: string;
    date: string; // YYYY-MM-DD
    userId: string;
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

export async function saveReadingToHistory(userId: string, prediction: DailyPredictionOutput): Promise<void> {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    const historyRef = collection(db, "ReadingHistory");

    // Check if a reading for today already exists for this user
    const q = query(historyRef, where("userId", "==", userId), where("date", "==", today));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        const newReadingRef = doc(historyRef);
        await setDoc(newReadingRef, {
            id: newReadingRef.id,
            userId: userId,
            date: today,
            ...prediction,
            createdAt: serverTimestamp()
        });
    }
}

export async function getReadingHistory(userId: string): Promise<ReadingHistoryItem[]> {
    const historyRef = collection(db, "ReadingHistory");
    const q = query(historyRef, where("userId", "==", userId), orderBy("createdAt", "desc"), limit(30));
    const querySnapshot = await getDocs(q);
    
    const history: ReadingHistoryItem[] = [];
    querySnapshot.forEach((doc) => {
        history.push(doc.data() as ReadingHistoryItem);
    });
    
    return history;
}
