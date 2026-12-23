import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useSearchParams } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import {
  formatInr,
  mockProperties,
  mockPropertyService,
  propertySearchSchema,
  setMockMode,
  setSimulatedLatency,
} from '@gobroker/shared';
import { Button, Input, StatusPill } from './components/ui';
import {
  HomeRoute,
  PropertyRoute,
  SearchRoute,
} from './features/marketplace/Marketplace';

function QuerySnapshot() {
  const [params] = useSearchParams();
  return <output aria-label="Search URL">{params.toString()}</output>;
}

afterEach(() => {
  setMockMode('normal');
  setSimulatedLatency(null);
});

describe('web foundation', () => {
  it('renders the GoBroker placeholder', () => {
    render(
      <main>
        <h1>GoBroker</h1>
        <p>Frontend foundation is ready.</p>
      </main>,
    );
    expect(screen.getByRole('heading', { name: 'GoBroker' })).toBeTruthy();
  });
});

describe('shared Phase 1 foundation', () => {
  it('provides at least 24 dummy properties and formats INR', () => {
    expect(mockProperties).toHaveLength(24);
    expect(formatInr(12500000)).toBe('₹1.25 Cr');
  });

  it('rejects an inverted price range', () => {
    expect(
      propertySearchSchema.safeParse({ minPrice: 10, maxPrice: 5 }).success,
    ).toBe(false);
  });

  it('supports the forced empty-state service mode', async () => {
    setSimulatedLatency(0);
    setMockMode('empty');
    await expect(mockPropertyService.search()).resolves.toEqual([]);
    setMockMode('normal');
    setSimulatedLatency(null);
  });
});

describe('reusable controls', () => {
  it('exposes labels, disabled state, and listing status', () => {
    render(
      <>
        <Input label="Email" type="email" />
        <Button disabled>Continue</Button>
        <StatusPill status="pending-review" />
      </>,
    );
    expect(screen.getByLabelText('Email')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
    expect(screen.getByText('Pending review')).toBeTruthy();
  });
});

describe('marketplace discovery', () => {
  it('loads sample properties on the public home page', async () => {
    setSimulatedLatency(0);
    render(
      <MemoryRouter>
        <HomeRoute />
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole('heading', { name: 'Places to explore' }),
    ).toBeTruthy();
    expect(
      await screen.findByRole('link', { name: /View Bright Family Home/i }),
    ).toBeTruthy();
  });

  it('keeps search filters and sort in the URL and paginates results', async () => {
    setSimulatedLatency(0);
    render(
      <MemoryRouter initialEntries={['/search?purpose=buy']}>
        <SearchRoute />
        <QuerySnapshot />
      </MemoryRouter>,
    );
    expect(await screen.findByText('Page 1 of 3')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText('Page 2 of 3')).toBeTruthy();
    await waitFor(() =>
      expect(screen.getByLabelText('Search URL').textContent).toContain(
        'page=2',
      ),
    );
    fireEvent.change(screen.getByLabelText('Location'), {
      target: { value: 'Powai' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Apply filters/i }));
    await waitFor(() =>
      expect(screen.getByLabelText('Search URL').textContent).toContain(
        'location=Powai',
      ),
    );
    fireEvent.change(screen.getByRole('combobox', { name: 'Sort results' }), {
      target: { value: 'price-low' },
    });
    await waitFor(() =>
      expect(screen.getByLabelText('Search URL').textContent).toContain(
        'sort=price-low',
      ),
    );
  });

  it('opens an available listing detail from a stable property URL', async () => {
    setSimulatedLatency(0);
    render(
      <MemoryRouter initialEntries={['/properties/property-001']}>
        <PropertyRoute />
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole('heading', { name: 'Bright Family Home' }),
    ).toBeTruthy();
    expect(
      screen.getByText('No phone number is shown on this sample page.'),
    ).toBeTruthy();
  });

  it('shows empty, server-error and offline states from the mock service', async () => {
    setSimulatedLatency(0);
    setMockMode('empty');
    const empty = render(
      <MemoryRouter>
        <SearchRoute />
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole('heading', {
        name: 'No properties match these filters',
      }),
    ).toBeTruthy();
    empty.unmount();

    setMockMode('server-error');
    const failed = render(
      <MemoryRouter>
        <SearchRoute />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Sample server error',
    );
    failed.unmount();

    setMockMode('offline');
    render(
      <MemoryRouter>
        <SearchRoute />
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole('heading', { name: 'You’re offline' }),
    ).toBeTruthy();
    setMockMode('normal');
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(
      await screen.findByRole('link', { name: /View Bright Family Home/i }),
    ).toBeTruthy();
  });
});
