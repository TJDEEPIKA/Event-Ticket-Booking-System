import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SiteLayout } from '../layouts/SiteLayout.jsx';

const auth = vi.hoisted(() => ({ user: null, logout: vi.fn() }));
vi.mock('../hooks/useAuth.js', () => ({ useAuth: () => auth }));

describe('SiteLayout', () => {
  beforeEach(() => {
    auth.user = { name: 'Test User', email: 'user@example.com', role: 'USER' };
    auth.logout = vi.fn(() => { auth.user = null; });
  });

  it('returns to the home page after logout', async () => {
    render(
      <MemoryRouter initialEntries={['/events']}>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route path="/events" element={<p>Explore events page</p>} />
            <Route path="/" element={<p>Home page with upcoming events</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));

    expect(await screen.findByText('Home page with upcoming events')).toBeInTheDocument();
    expect(auth.logout).toHaveBeenCalledOnce();
  });
});
