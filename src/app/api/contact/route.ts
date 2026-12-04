import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      message?: string;
    };

    const name = (body.name ?? '').trim();
    const email = (body.email ?? '').trim();
    const message = (body.message ?? '').trim();

    if (!name || !email || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { status: 'error', message: 'Please provide a valid name, email, and message.' },
        { status: 400 }
      );
    }

    const resendApiKey = (process.env.RESEND_API_KEY ?? '').trim();
    const resendFrom = (process.env.RESEND_FROM_EMAIL ?? 'Portfolio <onboarding@resend.dev>').trim();
    const toEmail = (process.env.CONTACT_TO_EMAIL ?? 'harshalsmahajan05@gmail.com').trim();

    if (resendApiKey) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [toEmail],
          reply_to: email,
          subject: `Portfolio Contact from ${name}`,
          text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
        }),
      });

      if (res.ok) {
        return NextResponse.json({
          status: 'sent',
          message: 'Email delivered to Harshal Mahajan via Resend.',
        });
      }

      return NextResponse.json({
        status: 'error',
        message: `Resend API error (${res.status}). Please verify RESEND_API_KEY / sender domain.`,
      });
    }

    return NextResponse.json({
      status: 'received',
      message: `Inquiry recorded. For direct reply, email ${toEmail} (RESEND_API_KEY not configured).`,
    });
  } catch {
    return NextResponse.json(
      { status: 'error', message: 'Invalid contact request.' },
      { status: 400 }
    );
  }
}
