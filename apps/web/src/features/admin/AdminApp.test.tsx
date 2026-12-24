import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AdminApp } from './AdminApp';
import { setMockMode, setSimulatedLatency } from '@gobroker/shared';

function renderAdmin(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AdminApp />
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  window.history.replaceState({}, '', '/');
  setMockMode('normal');
  setSimulatedLatency(null);
});

describe('admin entry and access', () => {
  it('shows the admin login form and validation feedback', async () => {
    renderAdmin('/admin/login');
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
    renderAdmin('/admin/dashboard');
    await waitFor(() =>
      expect(
        screen.getByRole('heading', { name: 'GoBroker Admin' }),
      ).toBeTruthy(),
    );
  });

  it('announces and can retry an offline users request', async () => {
    setSimulatedLatency(0);
    setMockMode('offline');
    localStorage.setItem(
      'gobroker.admin-demo-session',
      JSON.stringify({
        userId: 'user-admin',
        name: 'Demo Admin',
        email: 'admin@example.com',
        role: 'admin',
      }),
    );
    renderAdmin('/admin/users');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not load sample data',
    );
    setMockMode('normal');
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(
      await screen.findByRole('link', { name: 'Demo Buyer' }),
    ).toBeTruthy();
  });
});
