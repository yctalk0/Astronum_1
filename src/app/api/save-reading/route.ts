import { NextRequest, NextResponse } from 'next/server';
import admin from 'firebase-admin';
import { readFileSync } from 'fs';
import path from 'path';

const keyPath = path.resolve(process.cwd(), 'serviceAccountKey.json');

let serviceAccount: any = undefined;
try {
  serviceAccount = JSON.parse(readFileSync(keyPath, 'utf8'));
} catch (e) {
  // If SERVICE_ACCOUNT_KEY env var is provided, prefer that
  if (process.env.SERVICE_ACCOUNT_KEY) {
    try {
      serviceAccount = JSON.parse(process.env.SERVICE_ACCOUNT_KEY);
    } catch (err) {
      console.error('Failed to parse SERVICE_ACCOUNT_KEY env var', err);
    }
  } else {
    console.error('serviceAccountKey.json not found and SERVICE_ACCOUNT_KEY not provided');
  }
}

if (!admin.apps.length) {
  if (serviceAccount) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  } else {
    // Initialize default app (will fail for admin operations but allows imports)
    try {
      admin.initializeApp();
    } catch (e) {
      console.error('admin.initializeApp() failed', e);
    }
  }
}

const db = admin.firestore();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { token, prediction } = body || {};

    if (!token || !prediction) {
      return NextResponse.json({ error: 'Missing token or prediction' }, { status: 400 });
    }

    // Verify token and get UID
    const decoded = await admin.auth().verifyIdToken(token);
    const uid = decoded.uid;

    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const docRef = db.collection('ReadingHistory').doc();
    await docRef.set({
      id: docRef.id,
      userId: uid,
      date: today,
      ...prediction,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error('save-reading error', err);
    const message = err?.message || String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
