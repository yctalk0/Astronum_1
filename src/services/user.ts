
import { doc, setDoc, getDoc, serverTimestamp, updateDoc, collection, query, where, getDocs, orderBy, limit, onSnapshot, Unsubscribe } from "firebase/firestore"; 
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
    timezone?: string;
    createdAt: any;
}

export interface ReadingHistoryItem extends DailyPredictionOutput {
    id: string;
    date: string; // YYYY-MM-DD
    userId: string;
    createdAt: any;
}

export interface Notification {
    id: string;
    userId: string;
    type: 'daily' | 'insight' | 'reminder' | 'achievement' | 'tip' | 'update' | 'general';
    title: string;
    message: string;
    read: boolean;
    createdAt: any; // Firestore serverTimestamp
    link?: string; // Optional link to navigate to
    icon?: string; // e.g., 'ri-magic-line'
    color?: string; // e.g., 'bg-purple-500'
}


export async function saveUserData(userData: Omit<UserProfile, 'createdAt' | 'profilePictureUrl' | 'fcmToken' | 'notificationsEnabled'>): Promise<void> {
    const userRef = doc(db, "NumerologyUsers", userData.uid);
    await setDoc(userRef, {
        ...userData,
        notificationsEnabled: true, // Default to true
        createdAt: serverTimestamp()
    }, { merge: true });
}

let userCache: { [uid: string]: UserProfile } = {};

export async function getUserData(uid: string): Promise<UserProfile | null> {
    if (userCache[uid]) {
        return userCache[uid];
    }

    const userRef = doc(db, "NumerologyUsers", uid);
    const docSnap = await getDoc(userRef);

    if (docSnap.exists()) {
        const userData = docSnap.data() as UserProfile;
        userCache[uid] = userData;
        return userData;
    } else {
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
        const { date, ...restOfPrediction } = prediction;
        const newReadingRef = doc(historyRef);
        await setDoc(newReadingRef, {
            id: newReadingRef.id,
            userId: userId,
            date: today,
            ...restOfPrediction,
            createdAt: serverTimestamp()
        });

        // Create a notification for the new reading
        await createNotification(userId, {
            type: 'daily',
            title: 'Your Daily Prediction is Ready',
            message: `Find out what the numbers have in store for you today.`,
            link: '/PredictionResult'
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


// --- Notifications ---

export function onNotificationsUpdate(
  userId: string,
  callback: (notifications: Notification[]) => void,
  onError?: (err: any) => void
): Unsubscribe {
    // Guard: do not attach listener if no userId provided
    if (!userId) {
        const msg = 'onNotificationsUpdate called without userId — no listener attached.';
        console.warn(msg);
        if (onError) onError(new Error(msg));
        return () => {};
    }

    const notificationsRef = collection(db, `NumerologyUsers/${userId}/notifications`);
    const q = query(notificationsRef, orderBy("createdAt", "desc"), limit(50));

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const notifications: Notification[] = [];
        querySnapshot.forEach((doc) => {
            notifications.push({ id: doc.id, ...doc.data() } as Notification);
        });
        callback(notifications);
      },
      (error) => {
        // Surface the error to caller if provided, and log locally.
        console.warn('Failed to listen to notifications snapshot:', error);
        if (onError) {
          try { onError(error); } catch (e) { console.warn('onError handler threw:', e); }
        }

        // Try a one-time getDocs fallback in case onSnapshot fails due to security rules
        (async () => {
          try {
            const snap = await getDocs(q);
            const notifications: Notification[] = [];
            snap.forEach((doc) => {
              notifications.push({ id: doc.id, ...doc.data() } as Notification);
            });
            callback(notifications);
          } catch (getErr) {
            console.warn('getDocs fallback failed for notifications:', getErr);
            if (onError) {
              try { onError(getErr); } catch (e) { console.warn('onError handler threw:', e); }
            }
            // If permission denied or other error, return empty list
            callback([]);
          }
        })();
      }
    );

    return unsubscribe;
}

export async function createNotification(userId: string, data: Omit<Notification, 'id' | 'userId' | 'createdAt' | 'read'>): Promise<void> {
    const notificationRef = doc(collection(db, `NumerologyUsers/${userId}/notifications`));
    await setDoc(notificationRef, {
        ...data,
        userId: userId,
        read: false,
        createdAt: serverTimestamp()
    });
}

export async function markNotificationAsRead(userId: string, notificationId: string): Promise<void> {
    const notificationRef = doc(db, `NumerologyUsers/${userId}/notifications`, notificationId);
    await updateDoc(notificationRef, { read: true });
}

export async function markAllNotificationsAsRead(userId: string): Promise<void> {
    const notificationsRef = collection(db, `NumerologyUsers/${userId}/notifications`);
    const q = query(notificationsRef, where("read", "==", false));
    const querySnapshot = await getDocs(q);

    const batch = querySnapshot.docs.map(document => 
        updateDoc(document.ref, { read: true })
    );

    await Promise.all(batch);
}
