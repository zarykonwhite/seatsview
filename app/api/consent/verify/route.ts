import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const token = body?.token;

    if (!token || typeof token !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Missing verification token' },
        { status: 400 }
      );
    }

    const secret = process.env.TURNSTILE_SECRET_KEY;
    if (!secret) {
      console.error('[consent/verify] TURNSTILE_SECRET_KEY not set');
      return NextResponse.json(
        { success: false, error: 'Verification not configured' },
        { status: 500 }
      );
    }

    const formData = new URLSearchParams();
    formData.append('secret', secret);
    formData.append('response', token);

    const res = await fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      body: formData,
    });

    const data = await res.json();

    if (!data.success) {
      console.warn('[consent/verify] Turnstile rejected:', data['error-codes']);
      return NextResponse.json(
        { success: false, error: 'Verification failed. Please try again.' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[consent/verify] error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Verification error' },
      { status: 500 }
    );
  }
}