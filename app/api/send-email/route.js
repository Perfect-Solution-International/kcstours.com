import { NextResponse } from 'next/server';
import { sendEmail } from '@/lib/mailer';

const ALLOWED_TYPES = new Set(['contact', 'booking', 'custom-tour', 'newsletter']);

export async function POST(request) {
  try {
    const body = await request.json();
    const { type, data } = body || {};

    if (!type || !ALLOWED_TYPES.has(type)) {
      return NextResponse.json(
        { error: 'Invalid email request type.' },
        { status: 400 }
      );
    }

    if (!data || typeof data !== 'object') {
      return NextResponse.json(
        { error: 'Missing submission data.' },
        { status: 400 }
      );
    }

    if (!data.email || typeof data.email !== 'string') {
      return NextResponse.json(
        { error: 'A valid email address is required.' },
        { status: 400 }
      );
    }

    await sendEmail({ type, data });

    return NextResponse.json({ ok: true, message: 'Email sent successfully.' });
  } catch (error) {
    console.error('Email send error:', error);
    return NextResponse.json(
      { error: 'Failed to send email. Please try again or contact us via WhatsApp.' },
      { status: 500 }
    );
  }
}
