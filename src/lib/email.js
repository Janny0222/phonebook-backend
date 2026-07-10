// backend/src/lib/email.js
// Transactional email via Brevo HTTP API (https://developers.brevo.com/docs/send-a-transactional-email).
// Uses fetch (Node 18+) instead of an SDK — no extra dependency, no SDK version drift,
// and HTTPS so it works on Render regardless of SMTP port restrictions.

const BREVO_ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

/**
 * Send a password-reset email.
 * @param {{ to: string, resetUrl: string }} opts
 */
export async function sendPasswordResetEmail({ to, resetUrl }) {
  const res = await fetch(BREVO_ENDPOINT, {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY,
      'content-type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({
      sender: {
        name: process.env.EMAIL_FROM_NAME || 'Phonebook',
        email: process.env.EMAIL_FROM,
      },
      to: [{ email: to }],
      subject: 'Reset your Phonebook password',
      htmlContent: `
        <p>You requested a password reset for your Phonebook account.</p>
        <p>Click the link below to reset your password. It expires in 1 hour.</p>
        <a href="${resetUrl}">${resetUrl}</a>
        <p>If you did not request this, ignore this email.</p>
      `,
    }),
  });

  if (!res.ok) {
    // Surface Brevo's error body so the controller's catch logs something useful.
    const detail = await res.text().catch(() => '');
    throw new Error(`Brevo send failed (${res.status}): ${detail}`);
  }
}
