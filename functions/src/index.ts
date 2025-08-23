
import * as logger from "firebase-functions/logger";
import {onSchedule} from "firebase-functions/v2/scheduler";
import {initializeApp} from "firebase-admin/app";
import {getFirestore} from "firebase-admin/firestore";
import {getMessaging} from "firebase-admin/messaging";
import {getFunctions} from "firebase-admin/functions";
import * as functions from "firebase-functions";
import {
  calculateLifePathNumber,
  calculateExpressionNumber,
  generateAuspiciousTimings,
} from "./numerology";

// Initialize Firebase Admin SDK
initializeApp();
const db = getFirestore();
const messaging = getMessaging();
const taskQueue = getFunctions().taskQueue("sendNotification");

interface UserProfile {
    uid: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    fcmToken?: string;
    notificationsEnabled?: boolean;
}

// This function runs daily at midnight America/Los_Angeles time.
export const scheduleDailyNotifications = onSchedule("every day 00:00", async (event) => {
  logger.info("Starting daily notification scheduling job.");

  const usersSnapshot = await db.collection("NumerologyUsers").get();
  if (usersSnapshot.empty) {
    logger.info("No users found.");
    return;
  }

  const schedulingPromises: Promise<any>[] = [];

  usersSnapshot.forEach((doc) => {
    const user = doc.data() as UserProfile;

    if (user.notificationsEnabled === false) {
      logger.info(`User ${user.uid} has notifications disabled. Skipping.`);
      return;
    }

    if (!user.fcmToken) {
      logger.warn(`User ${user.uid} does not have an FCM token. Skipping.`);
      return;
    }

    try {
      const lifePathNumber = calculateLifePathNumber(user.dateOfBirth);
      // Assuming expression number needs the full name.
      const expressionNumber = calculateExpressionNumber(`${user.firstName} ${user.lastName}`);
      const timings = generateAuspiciousTimings(lifePathNumber, expressionNumber);

      const auspiciousTimings = timings
        .filter((t) => t.rating >= 4) // Filter for "Good" or "Excellent"
        .sort(() => 0.5 - Math.random()) // Shuffle to randomize selection
        .slice(0, 4); // Take the top 4

      if (auspiciousTimings.length < 4) {
        logger.warn(`User ${user.uid} has less than 4 auspicious timings. Scheduling ${auspiciousTimings.length}.`);
      }

      auspiciousTimings.forEach((timing) => {
        const [startTimeStr] = timing.timeSlot.split(" - ");
        const [time, ampm] = startTimeStr.split(" ");
        const [hourStr] = time.split(":");
        let hour = parseInt(hourStr, 10);

        if (ampm === "PM" && hour !== 12) {
          hour += 12;
        }
        if (ampm === "AM" && hour === 12) { // Midnight case
          hour = 0;
        }

        // Schedule for today
        const now = new Date();
        const scheduleTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, 0, 0);
        
        // Pick a random minute within the 2-hour window
        const randomMinute = Math.floor(Math.random() * 120);
        scheduleTime.setMinutes(scheduleTime.getMinutes() + randomMinute);
        
        // If schedule time is in the past, schedule for the next day
        if(scheduleTime < now) {
            scheduleTime.setDate(scheduleTime.getDate() + 1);
        }

        const payload = {
          token: user.fcmToken,
          message: `✨ ${user.firstName}, your auspicious time is now. Make the most of it!`,
        };

        schedulingPromises.push(
          taskQueue.enqueue(payload, {
            scheduleTime: scheduleTime.toISOString(),
          })
        );
      });
    } catch (error) {
      logger.error(`Failed to process user ${user.uid}:`, error);
    }
  });

  await Promise.all(schedulingPromises);
  logger.info(`Successfully scheduled notifications for ${schedulingPromises.length} timings.`);
});

// The task worker function that sends the notification
export const sendNotification = functions.tasks.taskQueue().onDispatch(async (data) => {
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
    } catch (error) {
        logger.error(`Error sending message to token: ${token}`, error);
    }
});
