import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

// Rate limiting: prevent bot spamming
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const requestLog = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const timestamps = (requestLog.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  timestamps.push(now);
  requestLog.set(ip, timestamps);
  return timestamps.length > RATE_LIMIT_MAX;
}

export async function POST(request) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (isRateLimited(ip)) {
      return NextResponse.json({ error: 'Too many messages sent. Please wait before transmitting again.' }, { status: 429 });
    }

    const { name, email, message, company } = await request.json();

    // Honeypot field for bot protection
    if (company) {
      return NextResponse.json({ success: true });
    }

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json({ error: 'Name, email and message are required' }, { status: 400 });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: 'Please provide a valid email address' }, { status: 400 });
    }
    if (message.length > 5000) {
      return NextResponse.json({ error: 'Message is too long (max 5,000 characters)' }, { status: 400 });
    }

    // Gmail SMTP credentials
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS?.replace(/\s+/g, ''); // Handles 16-char App Password with or without spaces
    const receivingEmail = process.env.CONTACT_RECEIVING_EMAIL || process.env.ADMIN_EMAIL || smtpUser;

    if (!smtpUser || !smtpPass) {
      console.warn('Gmail SMTP credentials not configured (SMTP_USER or SMTP_PASS missing).');
      return NextResponse.json({ 
        error: `SMTP service configuration in progress. Please reach out directly to ${receivingEmail || 'gaurav.12bhindwar@gmail.com'}` 
      }, { status: 503 });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '465'),
      secure: (process.env.SMTP_PORT || '465') === '465',
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const escapeHtml = (str) =>
      str.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    const formattedMessage = escapeHtml(message).replace(/\n/g, '<br />');

    // 1. Send the incoming notification email to YOUR specific inbox
    await transporter.sendMail({
      from: `"${name} (Portfolio)" <${smtpUser}>`,
      to: receivingEmail,
      replyTo: email, // Directly replies to the visitor when you hit 'Reply' in your inbox!
      subject: `[Portfolio Transmission] Message from ${name}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b1326; color: #dae2fd; margin: 0; padding: 24px; }
            .container { max-width: 600px; margin: 0 auto; background-color: #131b2e; border: 1px solid #1f2d4d; border-radius: 4px; overflow: hidden; }
            .header { background-color: #0b1326; padding: 20px 24px; border-bottom: 2px solid #39ff14; }
            .badge { display: inline-block; font-family: monospace; font-size: 11px; font-weight: bold; background: rgba(57, 255, 20, 0.15); color: #39ff14; padding: 4px 8px; border: 1px solid rgba(57, 255, 20, 0.4); text-transform: uppercase; margin-bottom: 8px; }
            .title { font-size: 18px; font-weight: bold; color: #ffffff; margin: 0; }
            .body { padding: 24px; }
            .meta-box { background-color: #0b1326; border: 1px solid #1f2d4d; padding: 14px; margin-bottom: 20px; font-family: monospace; font-size: 12px; }
            .meta-row { margin-bottom: 6px; }
            .meta-label { color: #8a9bb8; }
            .meta-value { color: #ffffff; font-weight: bold; }
            .message-box { background-color: #0b1326; border-left: 3px solid #39ff14; padding: 16px; color: #dae2fd; line-height: 1.6; font-size: 14px; }
            .footer { padding: 16px 24px; background-color: #0b1326; border-top: 1px solid #1f2d4d; text-align: center; font-family: monospace; font-size: 11px; color: #64748b; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="badge">Inbound Transmission</div>
              <h2 class="title">New Message from ${escapeHtml(name)}</h2>
            </div>
            <div class="body">
              <div class="meta-box">
                <div class="meta-row"><span class="meta-label">SENDER:</span> <span class="meta-value">${escapeHtml(name)}</span></div>
                <div class="meta-row"><span class="meta-label">EMAIL:</span> <span class="meta-value">${escapeHtml(email)}</span></div>
                <div class="meta-row"><span class="meta-label">TIMESTAMP:</span> <span class="meta-value">${new Date().toUTCString()}</span></div>
              </div>
              <p style="margin: 0 0 8px 0; font-size: 12px; font-family: monospace; color: #8a9bb8; text-transform: uppercase;">Message Body:</p>
              <div class="message-box">
                ${formattedMessage}
              </div>
            </div>
            <div class="footer">
              Hit "Reply" in your email client to respond directly to ${escapeHtml(email)}
            </div>
          </div>
        </body>
        </html>
      `,
    });

    // 2. Send an automated courtesy acknowledgment receipt to the visitor
    try {
      await transporter.sendMail({
        from: `"Gaurav Kumar" <${smtpUser}>`,
        to: email,
        subject: `Transmission Confirmed — Thank you for reaching out, ${name}`,
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b1326; color: #dae2fd; margin: 0; padding: 24px; }
              .container { max-width: 550px; margin: 0 auto; background-color: #131b2e; border: 1px solid #1f2d4d; border-radius: 4px; overflow: hidden; }
              .header { background-color: #0b1326; padding: 20px 24px; border-bottom: 2px solid #39ff14; }
              .title { font-size: 18px; font-weight: bold; color: #ffffff; margin: 0; }
              .body { padding: 24px; line-height: 1.6; font-size: 14px; }
              .footer { padding: 16px 24px; background-color: #0b1326; border-top: 1px solid #1f2d4d; font-family: monospace; font-size: 11px; color: #64748b; text-align: center; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h2 class="title">Transmission Received</h2>
              </div>
              <div class="body">
                <p>Hi <strong>${escapeHtml(name)}</strong>,</p>
                <p>Thank you for reaching out through my portfolio. Your message has been received, and I will review it and get back to you shortly.</p>
                <div style="background-color: #0b1326; padding: 12px; border-left: 2px solid #39ff14; margin: 16px 0; font-family: monospace; font-size: 12px; color: #8a9bb8;">
                  "${formattedMessage}"
                </div>
                <p style="margin-top: 24px;">Best regards,<br /><strong style="color: #ffffff;">Gaurav Kumar</strong><br /><span style="font-family: monospace; font-size: 12px; color: #39ff14;">Backend & AI Engineer</span></p>
              </div>
              <div class="footer">
                gauravbhindwar.dev
              </div>
            </div>
          </body>
          </html>
        `,
      });
    } catch (receiptError) {
      console.warn('Could not send automated receipt to visitor:', receiptError?.message);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in send-message route:', error);
    return NextResponse.json({ error: error.message || 'Failed to send transmission' }, { status: 500 });
  }
}
