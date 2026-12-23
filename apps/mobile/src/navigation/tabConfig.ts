import type { ComponentType } from 'react';
import type { LucideIcon } from 'lucide-react-native';
import {
  Activity,
  Bell,
  Bookmark,
  Building2,
  CalendarDays,
  Home,
  Search,
  UserRound,
} from 'lucide-react-native';
import {
  ActivityScreen,
  BuyerHomeScreen,
  BuyerSearchScreen,
  OwnerEnquiriesScreen,
  OwnerHomeScreen,
  OwnerListingsScreen,
  OwnerVisitsScreen,
  ProfileScreen,
  SavedPropertiesScreen,
} from '../features/workspace/WorkspaceScreens';
import type { MainTabParamList } from './types';

export type TabDefinition = {
  name: keyof MainTabParamList;
  label: string;
  icon: LucideIcon;
  component: ComponentType;
};

// Keep these tables isolated: the product owner has not approved bottom tabs.
export const buyerTabConfig: TabDefinition[] = [
  { name: 'Home', label: 'Home', icon: Home, component: BuyerHomeScreen },
  {
    name: 'Search',
    label: 'Search',
    icon: Search,
    component: BuyerSearchScreen,
  },
  {
    name: 'Saved',
    label: 'Saved',
    icon: Bookmark,
    component: SavedPropertiesScreen,
  },
  {
    name: 'Activity',
    label: 'Activity',
    icon: Activity,
    component: ActivityScreen,
  },
  {
    name: 'Profile',
    label: 'Profile',
    icon: UserRound,
    component: ProfileScreen,
  },
];

export const ownerTabConfig: TabDefinition[] = [
  { name: 'Home', label: 'Home', icon: Home, component: OwnerHomeScreen },
  {
    name: 'Listings',
    label: 'Listings',
    icon: Building2,
    component: OwnerListingsScreen,
  },
  {
    name: 'Enquiries',
    label: 'Enquiries',
    icon: Bell,
    component: OwnerEnquiriesScreen,
  },
  {
    name: 'Visits',
    label: 'Visits',
    icon: CalendarDays,
    component: OwnerVisitsScreen,
  },
  {
    name: 'Profile',
    label: 'Profile',
    icon: UserRound,
    component: ProfileScreen,
  },
];
