import { fireEvent, render, screen } from '@testing-library/react-native';
import {
  mockPropertyService,
  setMockMode,
  setSimulatedLatency,
} from '@gobroker/shared';
import App from './App';

jest.mock('lucide-react-native', () => {
  const EmptyIcon = () => null;
  return {
    Activity: EmptyIcon,
    ArrowLeft: EmptyIcon,
    Bell: EmptyIcon,
    Bookmark: EmptyIcon,
    Building2: EmptyIcon,
    CalendarDays: EmptyIcon,
    ChevronRight: EmptyIcon,
    Home: EmptyIcon,
    MessageCircle: EmptyIcon,
    Plus: EmptyIcon,
    Search: EmptyIcon,
    UserRound: EmptyIcon,
  };
});

jest.mock(
  'react-native-safe-area-context',
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  () => require('react-native-safe-area-context/jest/mock').default,
);

beforeEach(() => {
  setMockMode('normal');
  setSimulatedLatency(0);
});

afterEach(() => {
  setMockMode('normal');
  setSimulatedLatency(null);
});

async function signIn(email: string) {
  fireEvent.press(screen.getByRole('tab', { name: 'Email & Password' }));
  fireEvent.changeText(screen.getByLabelText('Email'), email);
  fireEvent.changeText(screen.getByLabelText('Password'), 'Demo@1234');
  fireEvent.press(screen.getByRole('button', { name: 'Sign In' }));
}

async function browseAsGuest() {
  fireEvent.press(
    screen.getByRole('button', { name: 'Browse properties as guest' }),
  );
  await screen.findByText('Find your next home');
  fireEvent.press(screen.getByText('Search'));
  await screen.findByText(/sample results/);
  const property = screen.getAllByRole('button', { name: /^Open / })[3]!;
  const title = String(property.props.accessibilityLabel).replace(/^Open /, '');
  fireEvent.press(property);
  await screen.findByText('Property details');
  await screen.findByText(title);
  return title;
}

async function signInFromGate(title: string) {
  await screen.findByText('Welcome Back!');
  await signIn('buyer@example.com');
  await screen.findByText('Property details');
  await screen.findByText(title);
  await screen.findByLabelText('Your message');
}

describe('GoBroker mobile journeys', () => {
  it('shows the W1-m login layout and completes the demo OTP role flow', async () => {
    render(<App />);
    expect(screen.getByText('GoBroker')).toBeTruthy();
    expect(screen.getByText('FIND. CONNECT. MOVE.')).toBeTruthy();
    expect(screen.getByText('Welcome Back!')).toBeTruthy();
    expect(screen.getByLabelText('Enter mobile number')).toBeTruthy();

    fireEvent.changeText(
      screen.getByLabelText('Enter mobile number'),
      '9876543210',
    );
    fireEvent.press(screen.getByRole('button', { name: 'Send OTP' }));
    await screen.findByText('Verify your number');
    fireEvent.changeText(screen.getByLabelText('One-time password'), '123456');
    fireEvent.press(
      screen.getByRole('button', { name: 'Verify and continue' }),
    );
    await screen.findByText('How will you use GoBroker?');
    fireEvent.press(screen.getByRole('button', { name: 'Buyer / Tenant' }));
    await screen.findByText('Find your next home');
    expect(screen.getByText('Saved')).toBeTruthy();
  });

  it('lets a guest browse and open details, then returns to that property after sign-in to save', async () => {
    render(<App />);
    const title = await browseAsGuest();
    fireEvent.press(screen.getByRole('button', { name: 'Save property' }));
    await signInFromGate(title);
    const saveButton = await screen.findByRole('button', {
      name: /^(Save property|Saved)$/,
    });
    if (saveButton.props.accessibilityLabel !== 'Saved') {
      fireEvent.press(saveButton);
      await screen.findByText('Saved to your properties.');
    }
  });

  it('prompts guests to sign in before enquiring and returns to the same property', async () => {
    render(<App />);
    const title = await browseAsGuest();
    fireEvent.press(screen.getByRole('button', { name: 'Send enquiry' }));
    await signInFromGate(title);
    fireEvent.changeText(
      screen.getByLabelText('Your message'),
      'Is this still available?',
    );
    fireEvent.press(screen.getByRole('button', { name: 'Send enquiry' }));
    await screen.findByText('Your enquiry has been sent.');
  });

  it('prompts guests to sign in before requesting a visit and returns to the same property', async () => {
    render(<App />);
    const title = await browseAsGuest();
    fireEvent.press(screen.getByRole('button', { name: 'Request a visit' }));
    await signInFromGate(title);
    fireEvent.changeText(
      screen.getByLabelText('Preferred visit date'),
      '2030-01-12',
    );
    fireEvent.press(screen.getByRole('button', { name: 'Request a visit' }));
    await screen.findByText(/Visit requested/);
  });

  it('lets a buyer search, save, enquire and request a visit', async () => {
    render(<App />);
    await signIn('buyer@example.com');
    await screen.findByText('Find your next home');
    fireEvent.press(screen.getByText('Search'));
    await screen.findByText(/sample results/);

    const propertyButtons = screen.getAllByRole('button', { name: /^Open / });
    const selectedProperty = propertyButtons[4]!;
    const selectedTitle = String(
      selectedProperty.props.accessibilityLabel,
    ).replace(/^Open /, '');
    fireEvent.press(selectedProperty);
    await screen.findByText('Property details');
    let saveButton = await screen.findByRole('button', {
      name: /^(Save property|Saved)$/,
    });
    if (saveButton.props.accessibilityLabel === 'Saved') {
      fireEvent.press(saveButton);
      await screen.findByText('Removed from saved properties.');
      saveButton = await screen.findByRole('button', {
        name: 'Save property',
      });
    }
    fireEvent.press(saveButton);
    await screen.findByText('Saved to your properties.');
    fireEvent.changeText(
      await screen.findByLabelText('Your message'),
      'Is the apartment available to view?',
    );
    fireEvent.press(screen.getByRole('button', { name: 'Send enquiry' }));
    await screen.findByText('Your enquiry has been sent.');
    fireEvent.changeText(
      screen.getByLabelText('Preferred visit date'),
      '2030-01-12',
    );
    fireEvent.press(screen.getByRole('button', { name: 'Request a visit' }));
    await screen.findByText(/Visit requested/);

    fireEvent.press(screen.getByRole('button', { name: 'Go back' }));
    fireEvent.press(screen.getByText('Saved'));
    await screen.findAllByText(selectedTitle);
  });

  it('announces offline search failures and retries after connectivity returns', async () => {
    render(<App />);
    await signIn('buyer@example.com');
    await screen.findByText('Find your next home');
    setMockMode('offline');
    fireEvent.press(screen.getByText('Search'));
    await screen.findByText('You appear to be offline');
    setMockMode('normal');
    fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText(/sample results/i)).toBeTruthy();
  });

  it('shows a buyer enquiry to the owner and shows the owner reply to the buyer', async () => {
    const buyerApp = render(<App />);
    await signIn('buyer@example.com');
    await screen.findByText('Find your next home');
    fireEvent.press(screen.getByText('Search'));
    await screen.findByText(/sample results/);
    fireEvent.press(screen.getAllByRole('button', { name: /^Open / })[5]!);
    await screen.findByText('Property details');
    await screen.findByLabelText('Your message');
    fireEvent.changeText(
      screen.getByLabelText('Your message'),
      'Can we schedule a tour?',
    );
    fireEvent.press(screen.getByRole('button', { name: 'Send enquiry' }));
    await screen.findByText('Your enquiry has been sent.');

    buyerApp.unmount();
    const ownerApp = render(<App />);
    await signIn('owner@example.com');
    await screen.findByText('Owner dashboard');
    fireEvent.press(screen.getByText('Enquiries'));
    await screen.findByText('Can we schedule a tour?');
    fireEvent.press(screen.getAllByRole('button', { name: 'Reply' }).at(-1)!);
    fireEvent.changeText(
      screen.getByLabelText('Reply to buyer'),
      'Yes, Saturday morning is available.',
    );
    fireEvent.press(screen.getByRole('button', { name: 'Send reply' }));
    await screen.findByText('Yes, Saturday morning is available.');

    ownerApp.unmount();
    render(<App />);
    await signIn('buyer@example.com');
    await screen.findByText('Find your next home');
    fireEvent.press(screen.getByText('Activity'));
    fireEvent.press(screen.getAllByRole('button', { name: 'Open' })[0]!);
    await screen.findByText('Yes, Saturday morning is available.');
  });

  it('lets an owner complete the listing wizard and shows Pending review with a reference', async () => {
    render(<App />);
    await signIn('owner@example.com');
    await screen.findByText('Owner dashboard');
    fireEvent.press(screen.getByRole('button', { name: '+ Post Property' }));
    await screen.findByText(/Step 1 of 8/);
    fireEvent.press(screen.getByRole('button', { name: 'For sale' }));
    fireEvent.press(screen.getByRole('button', { name: 'Flat' }));
    fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    fireEvent.changeText(screen.getByLabelText('City'), 'Bengaluru');
    fireEvent.changeText(screen.getByLabelText('Locality'), 'Whitefield');
    fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    fireEvent.changeText(
      screen.getByLabelText('Listing title'),
      'Bright mobile demo apartment',
    );
    fireEvent.changeText(screen.getByLabelText('Area (sq ft)'), '1200');
    fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    fireEvent.changeText(
      screen.getByLabelText('Expected price (₹)'),
      '7500000',
    );
    fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    fireEvent.press(screen.getByRole('button', { name: 'Add sample photo' }));
    fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    fireEvent.press(
      screen.getByRole('button', {
        name: 'I agree to receive enquiries through this demo flow',
      }),
    );
    fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    fireEvent.press(screen.getByRole('button', { name: 'Submit for review' }));
    expect(
      await screen.findByText('Bright mobile demo apartment'),
    ).toBeTruthy();
    const ownerListings =
      await mockPropertyService.getOwnerListings('user-owner');
    const submitted = ownerListings.find(
      (listing) => listing.title === 'Bright mobile demo apartment',
    );
    expect(submitted?.status).toBe('pending-review');
    expect(submitted?.id).toMatch(/^owner-listing-/);
  });
});
