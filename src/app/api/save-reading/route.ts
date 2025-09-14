import { NextRequest, NextResponse } from 'next/server';
import { db, auth } from '@/lib/firebaseAdmin';
import admin from 'firebase-admin';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { token, prediction } = body || {};

    if (!token || !prediction) {
      return NextResponse.json({ error: 'Missing token or prediction' }, { status: 400 });
    }

    // Verify token and get UID
    const decoded = await auth.verifyIdToken(token);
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
