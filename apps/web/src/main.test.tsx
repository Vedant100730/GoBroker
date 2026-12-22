import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  formatInr,
  mockProperties,
  mockPropertyService,
  propertySearchSchema,
  setMockMode,
  setSimulatedLatency,
} from '@gobroker/shared';
import { Button, Input, StatusPill } from './components/ui';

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
