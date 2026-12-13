import { formatInr } from './formatCurrency.js';

function printableDate(value) {
  return new Date(value).toLocaleString('en', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

export async function downloadTicketPdf({ booking, event, user }) {
  if (!booking?._id || !event || !user) {
    throw new Error('Booking, event, and user details are required to create a ticket PDF.');
  }

  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const reference = String(booking._id);

  pdf.setFillColor(248, 248, 242);
  pdf.rect(0, 0, pageWidth, 297, 'F');
  pdf.setFillColor(24, 43, 38);
  pdf.roundedRect(14, 14, pageWidth - 28, 54, 5, 5, 'F');
  pdf.setTextColor(215, 242, 110);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.text('EVENTLY', 23, 29);
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(22);
  pdf.text('Booking confirmation', 23, 43);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.text('Your plan is confirmed. Keep this proof for event entry.', 23, 55);

  pdf.setTextColor(38, 48, 42);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(17);
  const eventTitle = pdf.splitTextToSize(event.name, pageWidth - 46);
  pdf.text(eventTitle, 20, 86);

  const details = [
    ['BOOKING REFERENCE', reference],
    ['BOOKED BY', user.name],
    ['EMAIL', user.email],
    ['EVENT DATE', printableDate(event.startsAt)],
    ['VENUE', event.venue],
    ['TICKETS', String(booking.tickets)],
    ['STATUS', booking.status],
    ['TOTAL PAID', formatInr(booking.totalPrice)]
  ];

  let y = 105 + Math.max(0, eventTitle.length - 1) * 7;
  for (const [label, value] of details) {
    pdf.setDrawColor(224, 227, 216);
    pdf.line(20, y - 5, pageWidth - 20, y - 5);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(117, 128, 116);
    pdf.text(label, 20, y);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(11);
    pdf.setTextColor(38, 48, 42);
    pdf.text(pdf.splitTextToSize(String(value), pageWidth - 52), 20, y + 7);
    y += 19;
  }

  pdf.setFillColor(236, 241, 220);
  pdf.roundedRect(20, 258, pageWidth - 40, 19, 3, 3, 'F');
  pdf.setFontSize(8);
  pdf.setTextColor(83, 105, 47);
  pdf.text('Booking proof only · Present the booking reference at the venue.', 25, 270);

  const safeName = event.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'event';
  pdf.save(`evently-${safeName}-${reference.slice(-8)}.pdf`);
}
