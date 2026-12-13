import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getEvents } from '../services/api.js';
import { HomePage } from '../pages/HomePage.jsx';

vi.mock('../services/api.js', () => ({ getEvents: vi.fn() }));

describe('HomePage', () => {
  beforeEach(() => {
    getEvents.mockResolvedValue([{ _id: 'event-1', code: 'NIGHT-1', name: 'Night Market', category: 'Food', venue: 'Riverside', startsAt: '2030-06-10T18:00:00.000Z', ticketPrice: 25, availableSeats: 40, description: 'An evening market.' }]);
  });

  it('shows a featured event and links to its booking details', async () => {
    render(<MemoryRouter><HomePage /></MemoryRouter>);
    expect(await screen.findByRole('heading', { name: 'Night Market' })).toBeInTheDocument();
    expect(screen.getByText('Riverside')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view event/i })).toHaveAttribute('href', '/events/event-1');
  });

  it('shows an empty state when no upcoming events are available', async () => {
    getEvents.mockResolvedValueOnce([]);
    render(<MemoryRouter><HomePage /></MemoryRouter>);
    expect(await screen.findByText(/new dates are on the way/i)).toBeInTheDocument();
  });
});
