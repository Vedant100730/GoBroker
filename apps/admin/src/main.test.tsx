import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AdminApp } from './AdminApp';

afterEach(() => {
  cleanup();
  localStorage.clear();
  window.history.replaceState({}, '', '/');
});

describe('admin entry and access', () => {
  it('shows the admin login form and validation feedback', async () => {
    render(<AdminApp />);
    expect(
      screen.getByRole('heading', { name: 'GoBroker Admin' }),
    ).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Work email'), {
      target: { value: 'unknown@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'bad-password' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
  });

  it('protects dashboard routes when the demo session is missing', async () => {
    window.history.pushState({}, '', '/dashboard');
    render(<AdminApp />);
    await waitFor(() =>
      expect(
        screen.getByRole('heading', { name: 'GoBroker Admin' }),
      ).toBeTruthy(),
    );
  });
});
