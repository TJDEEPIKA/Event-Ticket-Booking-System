import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bookEvent, getEvent } from '../services/api.js';
import { EventDetailPage } from '../pages/EventDetailPage.jsx';
import { downloadTicketPdf } from '../utils/downloadTicketPdf.js';

const auth = vi.hoisted(() => ({ user: { id: 'user-1', name: 'Ada User', role: 'USER' } }));
vi.mock('../services/api.js', () => ({ getEvent: vi.fn(), bookEvent: vi.fn() }));
vi.mock('../utils/downloadTicketPdf.js', () => ({ downloadTicketPdf: vi.fn() }));
vi.mock('../hooks/useAuth.js', () => ({ useAuth: () => auth }));

describe('EventDetailPage', () => {
  beforeEach(() => {
    getEvent.mockResolvedValue({ _id: 'event-1', name: 'Sold Out Show', category: 'Music', venue: 'Main Hall', startsAt: '2030-06-10T18:00:00.000Z', ticketPrice: 45, availableSeats: 0, description: 'A live show.' });
    bookEvent.mockReset();
    downloadTicketPdf.mockReset();
  });

  it('disables ticket selection and booking for a sold-out event', async () => {
    render(<MemoryRouter initialEntries={['/events/event-1']}><Routes><Route path="/events/:id" element={<EventDetailPage />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole('button', { name: /sold out/i })).toBeDisabled();
    expect(screen.getByLabelText(/number of tickets/i)).toBeDisabled();
  });

  it('offers a PDF proof after a booking is confirmed', async () => {
    const user = userEvent.setup();
    const event = { _id: 'event-1', name: 'Live Music', category: 'Music', venue: 'Main Hall', startsAt: '2030-06-10T18:00:00.000Z', ticketPrice: 45, availableSeats: 4, description: 'A live show.' };
    const booking = { _id: 'booking-1', tickets: 1, totalPrice: 45, status: 'CONFIRMED' };
    getEvent.mockResolvedValue(event);
    bookEvent.mockResolvedValue({ booking });

    render(<MemoryRouter initialEntries={['/events/event-1']}><Routes><Route path="/events/:id" element={<EventDetailPage />} /></Routes></MemoryRouter>);
    await user.click(await screen.findByRole('button', { name: /confirm booking/i }));
    expect(await screen.findByRole('status')).toHaveTextContent('Booking confirmed! 1 ticket for Live Music.');
    await user.click(await screen.findByRole('button', { name: /download booking proof pdf/i }));

    expect(downloadTicketPdf).toHaveBeenCalledWith({
      booking,
      event: expect.objectContaining({ _id: event._id, name: event.name, availableSeats: 3 }),
      user: auth.user
    });
  });
});
