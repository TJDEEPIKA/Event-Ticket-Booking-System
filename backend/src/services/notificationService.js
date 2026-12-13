import nodemailer from 'nodemailer';

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function getTransport() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !process.env.MAIL_FROM) return null;

  const port = Number(SMTP_PORT);
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465,
    ...(SMTP_USER && SMTP_PASSWORD ? { auth: { user: SMTP_USER, pass: SMTP_PASSWORD.replace(/\s/g, '') } } : {})
  });
}

export async function sendBookingConfirmation({ user, booking, event }) {
  try {
    const transport = getTransport();
    if (!transport) return { sent: false, reason: 'not_configured' };

    const eventDate = new Date(event.startsAt).toLocaleString('en', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: process.env.EVENT_TIMEZONE || 'Asia/Kolkata'
    });
    const eventName = escapeHtml(event.name);
    const venue = escapeHtml(event.venue);
    const memberName = escapeHtml(user.name);
    const reference = escapeHtml(booking.id);
    const text = [
      `Hi ${user.name},`,
      'Thank you for your registration!',
      `Your booking for ${event.name} is confirmed.`,
      `Tickets: ${booking.tickets}`,
      `Total: ₹${Number(booking.totalPrice).toFixed(0)}`,
      `When: ${eventDate}`,
      `Where: ${event.venue}`,
      `Booking reference: ${booking.id}`
    ].join('\n');

    await transport.sendMail({
      from: process.env.MAIL_FROM,
      to: user.email,
      subject: `Booking confirmed: ${event.name}`,
      text,
      html: `<main style="font-family:Arial,sans-serif;color:#24292e;max-width:560px;margin:auto"><h1 style="color:#637a28">Booking confirmed</h1><p>Hi ${memberName}, thank you for your registration! Your tickets are reserved.</p><h2>${eventName}</h2><p><b>When:</b> ${escapeHtml(eventDate)}<br><b>Where:</b> ${venue}</p><p><b>Tickets:</b> ${booking.tickets}<br><b>Total:</b> ₹${Number(booking.totalPrice).toFixed(0)}</p><p><b>Booking reference:</b> ${reference}</p><p>Show this reference at the venue.</p></main>`
    });
    return { sent: true };
  } catch (error) {
    console.error('Booking confirmation email could not be sent:', error.message);
    return { sent: false, reason: 'delivery_failed' };
  }
}
