import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminLoginPage } from '../pages/AdminLoginPage.jsx';

const auth = vi.hoisted(() => ({ loginAdmin: vi.fn(), loading: false }));
vi.mock('../hooks/useAuth.js', () => ({ useAuth: () => auth }));

describe('AdminLoginPage', () => {
  beforeEach(() => auth.loginAdmin.mockReset());

  it('uses the provisioned admin login and redirects to the admin dashboard', async () => {
    const user = userEvent.setup();
    auth.loginAdmin.mockResolvedValue({ role: 'ADMIN' });
    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <Routes>
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin/dashboard" element={<p>Admin dashboard</p>} />
        </Routes>
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/admin email/i), 'admin@example.com');
    await user.type(screen.getByLabelText(/password/i), 'a-strong-admin-password');
    await user.click(screen.getByRole('button', { name: /sign in to admin/i }));

    expect(await screen.findByText('Admin dashboard')).toBeInTheDocument();
    expect(auth.loginAdmin).toHaveBeenCalledWith({ email: 'admin@example.com', password: 'a-strong-admin-password' });
  });

  it('does not offer public registration from the admin login page', () => {
    render(<MemoryRouter><AdminLoginPage /></MemoryRouter>);
    expect(screen.queryByRole('link', { name: /create an account/i })).not.toBeInTheDocument();
  });
});
