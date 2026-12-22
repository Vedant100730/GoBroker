import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { setSimulatedLatency } from '@gobroker/shared';
import { clearDemoSession, setDemoSession } from '../auth/demoSession';
import { DashboardRoute } from './Dashboards';

afterEach(() => {
  cleanup();
  clearDemoSession();
  setSimulatedLatency(null);
});

function renderDashboard(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/dashboard/:role" element={<DashboardRoute />} />
        <Route path="/dashboard/:role/:page" element={<DashboardRoute />} />
        <Route path="/auth/login" element={<h1>Sign in</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('dashboard role routing', () => {
  it('sends guests to sign in', async () => {
    renderDashboard('/dashboard/owner');
    expect(
      await screen.findByRole('heading', { name: 'Sign in' }),
    ).toBeTruthy();
  });

  it('blocks buyers from the owner dashboard', async () => {
    setDemoSession('user-buyer', 'buyer');
    renderDashboard('/dashboard/owner');
    expect(
      await screen.findByRole('heading', { name: 'Welcome back' }),
    ).toBeTruthy();
    expect(
      screen.queryByRole('heading', { name: 'Owner dashboard' }),
    ).toBeNull();
  });
});

describe('dashboard content', () => {
  it('shows the seeker dashboard with saved properties and enquiries', async () => {
    setSimulatedLatency(0);
    setDemoSession('user-buyer', 'buyer');
    renderDashboard('/dashboard/buyer');
    await waitFor(() =>
      expect(
        screen.getByRole('heading', { name: 'Saved properties' }),
      ).toBeTruthy(),
    );
    expect(
      screen.getByRole('heading', { name: 'Enquiries and visits' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Switch to Owner' }),
    ).toBeTruthy();
  });

  it('shows the owner listings and visit actions', async () => {
    setSimulatedLatency(0);
    setDemoSession('user-owner', 'owner');
    renderDashboard('/dashboard/owner');
    expect(await screen.findByText('Residential plot for sale')).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Visit request to answer' }),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Accept' })).toBeTruthy();
  });

  it('switches roles and applies a sample visit response', async () => {
    setSimulatedLatency(0);
    setDemoSession('user-buyer', 'buyer');
    renderDashboard('/dashboard/buyer');
    fireEvent.click(
      await screen.findByRole('button', { name: 'Switch to Owner' }),
    );
    expect(
      await screen.findByRole('heading', { name: 'Owner dashboard' }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    expect(screen.getByText(/Visit request accepted/)).toBeTruthy();
  });
});
