import { render, screen } from '@testing-library/react-native';
import App from './App';

describe('mobile foundation', () => {
  it('renders the GoBroker placeholder', () => {
    render(<App />);
    expect(screen.getByText('GoBroker')).toBeTruthy();
  });
});
