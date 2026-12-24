import type { UserRole } from '@gobroker/shared';
import type { NavigatorScreenParams } from '@react-navigation/native';

export type AppSession = {
  userId: string;
  role: Extract<UserRole, 'buyer' | 'tenant' | 'owner' | 'broker' | 'builder'>;
  displayName: string;
  email?: string;
  isGuest?: boolean;
};

export type AuthStackParamList = {
  Login: undefined;
  VerifyOtp: { mobile: string };
  EmailLogin: { returnTo?: string } | undefined;
  ForgotPassword: undefined;
  ResetSent: { email: string };
  Register: undefined;
  ChooseRole: {
    userId?: string;
    displayName?: string;
    email?: string;
    mobile?: string;
  };
};

export type RootStackParamList = {
  Main: NavigatorScreenParams<MainTabParamList> | undefined;
  SignInGate: { propertyId: string };
  PropertyDetail: { propertyId: string };
  ListingWizard: undefined;
  Enquiries: undefined;
  Visits: undefined;
  Notifications: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Search: { purpose?: 'buy' | 'rent' } | undefined;
  Saved: undefined;
  Activity: undefined;
  Profile: undefined;
  Listings: undefined;
  Enquiries: undefined;
  Visits: undefined;
};
