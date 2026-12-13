import { beforeEach, describe, expect, it, vi } from 'vitest';

const pdfMock = vi.hoisted(() => ({
  internal: { pageSize: { getWidth: vi.fn(() => 210) } },
  rect: vi.fn(),
  roundedRect: vi.fn(),
  line: vi.fn(),
  setFillColor: vi.fn(),
  setTextColor: vi.fn(),
  setDrawColor: vi.fn(),
  setFont: vi.fn(),
  setFontSize: vi.fn(),
  splitTextToSize: vi.fn((text) => [String(text)]),
  text: vi.fn(),
  save: vi.fn()
}));

vi.mock('jspdf', () => ({ jsPDF: vi.fn(function jsPDF() { return pdfMock; }) }));

import { downloadTicketPdf } from '../utils/downloadTicketPdf.js';

describe('ticket PDF download', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    pdfMock.internal.pageSize.getWidth.mockReturnValue(210);
    pdfMock.splitTextToSize.mockImplementation((text) => [String(text)]);
  });

  it('creates a booking proof with booking and event details', async () => {
    await downloadTicketPdf({
      booking: { _id: 'booking-12345678', tickets: 2, totalPrice: 700, status: 'CONFIRMED' },
      event: { name: 'Demo Music Night', startsAt: '2026-12-20T15:00:00.000Z', venue: 'City Auditorium' },
      user: { name: 'Ada Lovelace', email: 'ada@example.com' }
    });

    const printedText = pdfMock.text.mock.calls
      .map(([text]) => Array.isArray(text) ? text.join(' ') : String(text))
      .join(' ');
    expect(printedText).toContain('Demo Music Night');
    expect(printedText).toContain('booking-12345678');
    expect(printedText).toContain('CONFIRMED');
    expect(pdfMock.save).toHaveBeenCalledWith('evently-demo-music-night-12345678.pdf');
  });

  it('rejects incomplete booking data instead of creating a misleading PDF', async () => {
    await expect(downloadTicketPdf({ booking: {}, event: null, user: null }))
      .rejects.toThrow('Booking, event, and user details are required to create a ticket PDF.');
  });
});
