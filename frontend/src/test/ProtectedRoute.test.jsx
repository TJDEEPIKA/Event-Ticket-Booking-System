import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from '../components/ProtectedRoute.jsx';

const auth = vi.hoisted(() => ({ user: null }));
vi.mock('../hooks/useAuth.js', () => ({ useAuth: () => auth }));

describe('ProtectedRoute', () => {
  beforeEach(() => {
    auth.user = null;
  });

  it('sends signed-out visitors to the separate admin login page', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <Routes>
          <Route path="/admin/dashboard" element={<ProtectedRoute adminOnly><p>Admin dashboard</p></ProtectedRoute>} />
          <Route path="/admin/login" element={<p>Admin login page</p>} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText('Admin login page')).toBeInTheDocument();
  });

  it('keeps regular users out of the admin dashboard', async () => {
    auth.user = { id: 'user-1', role: 'USER' };
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <Routes>
          <Route path="/admin/dashboard" element={<ProtectedRoute adminOnly><p>Admin dashboard</p></ProtectedRoute>} />
          <Route path="/dashboard" element={<p>User dashboard</p>} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText('User dashboard')).toBeInTheDocument();
  });
});
