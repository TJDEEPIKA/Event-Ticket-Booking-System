import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RegisterPage } from '../pages/RegisterPage.jsx';

const register = vi.fn();
vi.mock('../hooks/useAuth.js', () => ({ useAuth: () => ({ register }) }));

describe('RegisterPage', () => {
  beforeEach(() => register.mockReset());

  it('shows a useful message and does not submit mismatched passwords', async () => {
    render(<MemoryRouter><RegisterPage /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText(/^full name$/i), { target: { value: 'Ada Lovelace' } });
    fireEvent.change(screen.getByLabelText(/^email$/i), { target: { value: 'ada@example.com' } });
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'password123456' } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'different12345' } });
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });
});
