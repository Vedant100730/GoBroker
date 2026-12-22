import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('admin foundation', () => {
  it('renders the GoBroker Admin placeholder', () => {
    render(<main><h1>GoBroker Admin</h1><p>Frontend foundation is ready.</p></main>);
    expect(screen.getByRole('heading', { name: 'GoBroker Admin' })).toBeTruthy();
  });
});
