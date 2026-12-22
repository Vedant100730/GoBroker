import type {
  DemoUser,
  Enquiry,
  Notification,
  OwnerListing,
  Property,
  VisitRequest,
} from './types';

export const demoUsers: DemoUser[] = [
  {
    id: 'user-buyer',
    name: 'Demo Buyer',
    email: 'buyer@example.com',
    roles: ['buyer', 'tenant'],
    activeRole: 'buyer',
  },
  {
    id: 'user-owner',
    name: 'Demo Owner',
    email: 'owner@example.com',
    roles: ['owner'],
    activeRole: 'owner',
  },
  {
    id: 'user-admin',
    name: 'Demo Admin',
    email: 'admin@example.com',
    roles: ['admin'],
    activeRole: 'admin',
  },
];

const localities = [
  ['Bengaluru', 'Whitefield'],
  ['Bengaluru', 'Sarjapur Road'],
  ['Bengaluru', 'Indiranagar'],
  ['Bengaluru', 'Yelahanka'],
  ['Mumbai', 'Powai'],
  ['Mumbai', 'Andheri East'],
  ['Mumbai', 'Thane West'],
  ['Mumbai', 'Panvel'],
  ['Pune', 'Hinjewadi'],
  ['Pune', 'Baner'],
  ['Pune', 'Wakad'],
  ['Pune', 'Kharadi'],
  ['Hyderabad', 'Gachibowli'],
  ['Hyderabad', 'Kondapur'],
  ['Hyderabad', 'Miyapur'],
  ['Hyderabad', 'Kukatpally'],
  ['Chennai', 'Velachery'],
  ['Chennai', 'Porur'],
  ['Chennai', 'OMR'],
  ['Chennai', 'Anna Nagar'],
  ['Delhi', 'Dwarka'],
  ['Delhi', 'Rohini'],
  ['Noida', 'Sector 62'],
  ['Noida', 'Sector 137'],
] as const;

export const mockProperties: Property[] = localities.map(
  ([city, locality], index) => ({
    id: `property-${String(index + 1).padStart(3, '0')}`,
    title: `${index % 3 === 0 ? 'Bright' : index % 3 === 1 ? 'Spacious' : 'Modern'} ${index % 5 === 0 ? 'Family Home' : 'Apartment'}`,
    purpose: index % 3 === 0 ? 'rent' : 'buy',
    type:
      index % 8 === 0 ? 'house-villa' : index % 11 === 0 ? 'plot' : 'apartment',
    locality,
    city,
    priceInr: index % 3 === 0 ? 18000 + index * 1250 : 4800000 + index * 625000,
    ...(index % 11 === 0 ? {} : { bedrooms: 1 + (index % 4) }),
    areaSqFt: 650 + index * 47,
    ...(index % 3 === 0
      ? {
          furnishing: index % 2 === 0 ? 'semi-furnished' : 'fully-furnished',
        }
      : {}),
    photoCount: 3 + (index % 9),
    postedDaysAgo: index % 18,
    status: 'published',
    imageUrl: '/design-assets/hero.png',
  }),
);

export const mockOwnerListings: OwnerListing[] = [
  {
    id: 'owner-listing-001',
    title: '2 BHK apartment for rent',
    purpose: 'rent',
    type: 'apartment',
    locality: 'Sample locality A',
    city: 'Sample city',
    priceInr: 25000,
    bedrooms: 2,
    areaSqFt: 1050,
    photoCount: 5,
    postedDaysAgo: 4,
    status: 'published',
    imageUrl: '/design-assets/hero.png',
    views: 96,
    enquiryCount: 2,
  },
  {
    id: 'owner-listing-002',
    title: 'Independent house for sale',
    purpose: 'buy',
    type: 'house-villa',
    locality: 'Sample locality C',
    city: 'Sample city',
    priceInr: 12000000,
    bedrooms: 3,
    areaSqFt: 1750,
    photoCount: 8,
    postedDaysAgo: 7,
    status: 'published',
    imageUrl: '/design-assets/hero.png',
    views: 52,
    enquiryCount: 1,
  },
  {
    id: 'owner-listing-003',
    title: 'Residential plot for sale',
    purpose: 'buy',
    type: 'plot',
    locality: 'Sample locality D',
    city: 'Sample city',
    priceInr: 8500000,
    areaSqFt: 1400,
    photoCount: 4,
    postedDaysAgo: 2,
    status: 'pending-review',
    imageUrl: '/design-assets/hero.png',
    views: 0,
    enquiryCount: 0,
  },
  {
    id: 'owner-listing-004',
    title: '1 BHK apartment for rent',
    purpose: 'rent',
    type: 'apartment',
    locality: 'Sample locality B',
    city: 'Sample city',
    priceInr: 18000,
    bedrooms: 1,
    areaSqFt: 700,
    photoCount: 3,
    postedDaysAgo: 1,
    status: 'rejected',
    imageUrl: '/design-assets/hero.png',
    views: 0,
    enquiryCount: 0,
    rejectionReason: 'Rejected: add clearer photos, then resubmit',
  },
];

mockProperties[0]!.priceInr = 25000;
mockProperties[1]!.priceInr = 8500000;
mockProperties[2]!.priceInr = 12000000;
mockProperties[2]!.title = 'Independent house';
mockProperties[2]!.status = 'sold';

export const mockEnquiries: Enquiry[] = [
  {
    id: 'enquiry-001',
    propertyId: 'property-001',
    seekerId: 'user-buyer',
    ownerId: 'user-owner',
    message: 'I would like to know more about this property.',
    status: 'new',
    createdAt: '2026-12-01T09:00:00Z',
  },
  {
    id: 'enquiry-002',
    propertyId: 'property-002',
    seekerId: 'user-buyer',
    ownerId: 'user-owner',
    message: 'Is a visit available this weekend?',
    status: 'responded',
    createdAt: '2026-12-02T09:00:00Z',
  },
];
export const mockVisits: VisitRequest[] = [
  {
    id: 'visit-001',
    propertyId: 'property-002',
    seekerId: 'user-buyer',
    ownerId: 'user-owner',
    requestedSlots: ['2026-12-28T10:00:00+05:30'],
    status: 'requested',
  },
];
export const mockNotifications: Notification[] = [
  {
    id: 'notification-001',
    userId: 'user-buyer',
    title: 'New listing nearby',
    message: 'A sample property was added in your saved locality.',
    read: false,
    createdAt: '2026-12-02T08:00:00Z',
  },
];

export const formatInr = (value: number): string => {
  if (value >= 10_000_000)
    return `₹${(value / 10_000_000).toLocaleString('en-IN', { maximumFractionDigits: 2 })} Cr`;
  if (value >= 100_000)
    return `₹${(value / 100_000).toLocaleString('en-IN', { maximumFractionDigits: 2 })} L`;
  return `₹${value.toLocaleString('en-IN')}`;
};
