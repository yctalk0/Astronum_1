"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUserAccount = exports.sendNotification = exports.scheduleDailyNotifications = void 0;
// @ts-nocheck
const logger = require("firebase-functions/logger");
const scheduler_1 = require("firebase-functions/v2/scheduler");
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
const messaging_1 = require("firebase-admin/messaging");
const functions_1 = require("firebase-admin/functions");
const functions = require("firebase-functions");
const numerology_1 = require("./numerology");
const auth_1 = require("firebase-admin/auth");
// Initialize Firebase Admin SDK
(0, app_1.initializeApp)();
const db = (0, firestore_1.getFirestore)();
const messaging = (0, messaging_1.getMessaging)();
const taskQueue = (0, functions_1.getFunctions)().taskQueue("sendNotification");
// This function runs daily at midnight America/Los_Angeles time.
exports.scheduleDailyNotifications = (0, scheduler_1.onSchedule)("every day 00:00", async (event) => {
    logger.info("Starting daily numerology generation job.");
    const usersSnapshot = await db.collection("NumerologyUsers").get();
    if (usersSnapshot.empty) {
        logger.info("No users found.");
        return;
    }
    const writePromises = [];
    usersSnapshot.forEach((doc) => {
        const user = doc.data();
        if (!user.dateOfBirth) {
            logger.warn(`User ${user.uid} missing dateOfBirth. Skipping.`);
            return;
        }
        // parse DOB into dd, mm, yyyy (supports "DD/MM/YYYY" and "YYYY-MM-DD")
        let dd = "";
        let mm = "";
        let yyyy = "";
        try {
            if (user.dateOfBirth.includes("/")) {
                const parts = user.dateOfBirth.split("/");
                dd = parts[0];
                mm = parts[1];
                yyyy = parts[2];
            }
            else if (user.dateOfBirth.includes("-")) {
                const parts = user.dateOfBirth.split("-");
                // assume YYYY-MM-DD
                yyyy = parts[0];
                mm = parts[1];
                dd = parts[2];
            }
            else {
                const parsed = new Date(user.dateOfBirth);
                dd = String(parsed.getUTCDate());
                mm = String(parsed.getUTCMonth() + 1);
                yyyy = String(parsed.getUTCFullYear());
            }
        }
        catch (err) {
            logger.error(`Failed to parse DOB for user ${user.uid}:`, err);
            return;
        }
        try {
            const out = (0, numerology_1.generateDailyNumerology)({
                firstName: user.firstName || "User",
                dob_DD: Number(dd),
                dob_MM: Number(mm),
                dob_YYYY: Number(yyyy),
                timeZone: "Asia/Kolkata"
            });
            // Save prediction to Firestore (collection: NumerologyPredictions, docId: `${uid}_${date}`)
            const docId = `${user.uid}_${out.date}`;
            writePromises.push(db.collection("NumerologyPredictions").doc(docId).set({
                uid: user.uid,
                date: out.date,
                prediction: out,
                createdAt: new Date().toISOString()
            }));
            // Optionally create a lightweight notification record for downstream worker
            if (user.notificationsEnabled !== false && user.fcmToken) {
                writePromises.push(db.collection("NumerologyNotifications").add({
                    uid: user.uid,
                    token: user.fcmToken,
                    title: "Your Daily Numerology",
                    body: `✨ ${user.firstName}, your daily numerology is ready.`,
                    createdAt: new Date().toISOString(),
                    delivered: false
                }));
            }
        }
        catch (error) {
            logger.error(`Failed to generate numerology for user ${user.uid}:`, error);
        }
    });
    await Promise.all(writePromises);
    logger.info(`Generated and saved numerology for ${writePromises.length} entries.`);
});
// The task worker function that sends the notification
exports.sendNotification = functions.tasks.taskQueue().onDispatch(async (data) => {
    const { token, message } = data;
    const payload = {
        token: token,
        notification: {
            title: "Auspicious Time Reminder",
            body: message,
        },
    };
    try {
        await messaging.send(payload);
        logger.info(`Successfully sent message to token: ${token}`);
    }
    catch (error) {
        logger.error(`Error sending message to token: ${token}`, error);
    }
});
/**
 * Callable function to delete a user's account and all associated application data.
 * This hardened implementation:
 * - Uses paginated/batched deletes to avoid loading huge query results.
 * - Adds pre-delete getUser logging to detect missing users.
 * - Retries deleteUser with exponential backoff for transient errors.
 * - Emits detailed logs for easier debugging of "internal" Admin SDK errors.
 */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function deleteQueryInBatches(queryOrCollectionRef, batchSize = 500) {
    let totalDeleted = 0;
    while (true) {
        // Support both CollectionReference and Query
        const snapshot = await (queryOrCollectionRef.limit ? queryOrCollectionRef.limit(batchSize).get() : queryOrCollectionRef.get());
        if (snapshot.empty)
            break;
        const batch = db.batch();
        snapshot.docs.forEach((doc) => batch.delete(doc.ref));
        await batch.commit();
        totalDeleted += snapshot.docs.length;
        // Small pause to avoid bursting the backend
        await sleep(100);
        // Continue until no more docs
    }
    return totalDeleted;
}
exports.deleteUserAccount = functions.https.onCall(async (data, context) => {
    const callerUid = context.auth && context.auth.uid;
    if (!callerUid) {
        throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated to delete their account.');
    }
    logger.info('deleteUserAccount start', { callerUid });
    try {
        // 1) Delete ReadingHistory docs where userId == callerUid
        try {
            const deleted = await deleteQueryInBatches(db.collection('ReadingHistory').where('userId', '==', callerUid));
            logger.info('Deleted ReadingHistory docs', { callerUid, deleted });
        }
        catch (err) {
            logger.error('Failed deleting ReadingHistory', { callerUid, err });
            // continue - we want to attempt to clean up as much as possible
        }
        // 2) Delete NumerologyPredictions docs where uid == callerUid
        try {
            const deleted = await deleteQueryInBatches(db.collection('NumerologyPredictions').where('uid', '==', callerUid));
            logger.info('Deleted NumerologyPredictions docs', { callerUid, deleted });
        }
        catch (err) {
            logger.error('Failed deleting NumerologyPredictions', { callerUid, err });
        }
        // 3) Delete top-level NumerologyNotifications where uid == callerUid
        try {
            const deleted = await deleteQueryInBatches(db.collection('NumerologyNotifications').where('uid', '==', callerUid));
            logger.info('Deleted top-level NumerologyNotifications', { callerUid, deleted });
        }
        catch (err) {
            logger.error('Failed deleting top-level NumerologyNotifications', { callerUid, err });
        }
        // 4) Delete notifications subcollection under NumerologyUsers/{uid}/notifications
        try {
            const userNotifsRef = db.collection(`NumerologyUsers/${callerUid}/notifications`);
            const deleted = await deleteQueryInBatches(userNotifsRef);
            logger.info('Deleted subcollection notifications', { callerUid, deleted });
        }
        catch (err) {
            logger.error('Failed deleting notifications subcollection', { callerUid, err });
        }
        // 5) Delete the NumerologyUsers/{uid} document
        try {
            await db.collection('NumerologyUsers').doc(callerUid).delete();
            logger.info('Deleted NumerologyUsers document', { callerUid });
        }
        catch (err) {
            logger.warn(`Failed to delete NumerologyUsers/${callerUid} doc (may not exist):`, err);
        }
        // 6) Delete the Auth user via Admin SDK with pre-checks & retries
        let userRecord;
        try {
            userRecord = await (0, auth_1.getAuth)().getUser(callerUid);
            logger.info('Found auth userRecord prior to delete', { uid: callerUid, providerData: userRecord.providerData });
        }
        catch (getUserErr) {
            // If user doesn't exist, there's nothing to delete in Auth
            if (getUserErr && getUserErr.code === 'auth/user-not-found') {
                logger.warn('Auth user not found, skipping deleteUser', { uid: callerUid });
                return { success: true };
            }
            // If there's another error, log and surface it
            logger.error('getUser failed prior to deleteUser', { uid: callerUid, error: getUserErr });
            throw new functions.https.HttpsError('internal', 'Failed to fetch auth user before deletion.', getUserErr);
        }
        // Retry deleteUser for transient errors
        const maxAttempts = 3;
        let attempt = 0;
        while (attempt < maxAttempts) {
            attempt++;
            try {
                await (0, auth_1.getAuth)().deleteUser(callerUid);
                logger.info('Auth user deleted', { uid: callerUid, attempt });
                break;
            }
            catch (deleteErr) {
                logger.error('deleteUser attempt failed', { uid: callerUid, attempt, deleteErr });
                // Detect common permanent errors
                const code = deleteErr && (deleteErr.code || deleteErr.status || deleteErr.message);
                if (code && (String(code).toLowerCase().includes('permission') || String(code).toLowerCase().includes('insufficient'))) {
                    // This is likely an IAM/permission issue - fail fast with permission-denied
                    throw new functions.https.HttpsError('permission-denied', 'Service account lacks permission to delete auth users.', deleteErr);
                }
                if (attempt >= maxAttempts) {
                    // Escalate after retries
                    throw new functions.https.HttpsError('internal', 'Failed to delete auth user after retries.', deleteErr);
                }
                // Exponential backoff
                const backoffMs = Math.pow(2, attempt) * 250;
                logger.info('Retrying deleteUser after backoff', { uid: callerUid, attempt, backoffMs });
                await sleep(backoffMs);
            }
        }
        return { success: true };
    }
    catch (err) {
        logger.error('deleteUserAccount error final', err);
        // Surface a clear HttpsError for the client
        if (err instanceof functions.https.HttpsError) {
            throw err;
        }
        throw new functions.https.HttpsError('internal', 'Failed to delete user account and data.', err);
    }
});
//# sourceMappingURL=index.js.map