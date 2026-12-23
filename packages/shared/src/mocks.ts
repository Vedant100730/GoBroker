import type {
  DemoUser,
  AdminContentItem,
  AdminReport,
  AdminTaxonomyItem,
  AdminUserRecord,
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
  {
    id: 'user-moderator',
    name: 'Demo Moderator',
    email: 'moderator@example.com',
    roles: ['moderator'],
    activeRole: 'moderator',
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
    amenities: [
      ...(index % 2 === 0 ? ['Parking'] : []),
      ...(index % 3 === 0 ? ['Balcony'] : []),
      ...(index % 4 === 0 ? ['Lift'] : []),
      ...(index % 5 === 0 ? ['Gym'] : []),
    ],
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

export const mockModerationQueue: OwnerListing[] = [
  {
    id: 'review-001',
    title: '2 BHK apartment for rent',
    purpose: 'rent',
    type: 'apartment',
    locality: 'Sample locality A',
    city: 'Sample city',
    priceInr: 25000,
    bedrooms: 2,
    areaSqFt: 1050,
    photoCount: 5,
    postedDaysAgo: 0,
    status: 'pending-review',
    imageUrl: '/design-assets/hero.png',
    views: 0,
    enquiryCount: 0,
  },
  {
    id: 'review-002',
    title: 'Independent house for sale',
    purpose: 'buy',
    type: 'house-villa',
    locality: 'Sample locality B',
    city: 'Sample city',
    priceInr: 12000000,
    bedrooms: 3,
    areaSqFt: 1750,
    photoCount: 8,
    postedDaysAgo: 0,
    status: 'pending-review',
    imageUrl: '/design-assets/hero.png',
    views: 0,
    enquiryCount: 0,
  },
  {
    id: 'review-003',
    title: 'Residential plot for sale',
    purpose: 'buy',
    type: 'plot',
    locality: 'Sample locality D',
    city: 'Sample city',
    priceInr: 8500000,
    areaSqFt: 1400,
    photoCount: 4,
    postedDaysAgo: 1,
    status: 'pending-review',
    imageUrl: '/design-assets/hero.png',
    views: 0,
    enquiryCount: 0,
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

export const mockAdminUsers: AdminUserRecord[] = [
  {
    id: 'admin-user-001',
    name: 'Demo Buyer',
    email: 'buyer@example.com',
    role: 'buyer',
    status: 'active',
    createdAt: '2026-11-12T09:00:00Z',
  },
  {
    id: 'admin-user-002',
    name: 'Demo Owner',
    email: 'owner@example.com',
    role: 'owner',
    status: 'active',
    createdAt: '2026-11-15T11:30:00Z',
  },
  {
    id: 'admin-user-003',
    name: 'Sample broker',
    email: 'broker@example.test',
    role: 'broker',
    status: 'active',
    createdAt: '2026-11-18T13:00:00Z',
  },
  {
    id: 'admin-user-004',
    name: 'Sample tenant',
    email: 'tenant@example.test',
    role: 'tenant',
    status: 'suspended',
    createdAt: '2026-11-20T08:20:00Z',
  },
];

export const mockAdminReports: AdminReport[] = [
  {
    id: 'report-001',
    reason: 'duplicate listing',
    propertyId: 'owner-listing-001',
    details: 'Possible duplicate listing reported by a sample user.',
    status: 'open',
  },
  {
    id: 'report-002',
    reason: 'incorrect details',
    propertyId: 'owner-listing-002',
    details: 'Reported details may not match the sample listing.',
    status: 'open',
  },
  {
    id: 'report-003',
    reason: 'suspected scam',
    propertyId: 'owner-listing-004',
    details: 'Sample report awaiting review.',
    status: 'open',
  },
];

export const mockAdminTaxonomy: AdminTaxonomyItem[] = [
  { id: 'tax-001', category: 'City', label: 'Bengaluru', status: 'active' },
  {
    id: 'tax-002',
    category: 'Locality',
    label: 'Whitefield',
    status: 'active',
  },
  {
    id: 'tax-003',
    category: 'Property type',
    label: 'Apartment',
    status: 'active',
  },
  { id: 'tax-004', category: 'Amenity', label: 'Parking', status: 'active' },
];

export const mockAdminContent: AdminContentItem[] = [
  {
    id: 'content-001',
    type: 'Homepage banner',
    title: 'Find your next home',
    status: 'published',
    updatedAt: '2026-11-30',
  },
  {
    id: 'content-002',
    type: 'FAQ',
    title: 'How do property visits work?',
    status: 'published',
    updatedAt: '2026-11-29',
  },
  {
    id: 'content-003',
    type: 'Static page',
    title: 'Listing policy',
    status: 'draft',
    updatedAt: '2026-11-27',
  },
];

export const formatInr = (value: number): string => {
  if (value >= 10_000_000)
    return `₹${(value / 10_000_000).toLocaleString('en-IN', { maximumFractionDigits: 2 })} Cr`;
  if (value >= 100_000)
    return `₹${(value / 100_000).toLocaleString('en-IN', { maximumFractionDigits: 2 })} L`;
  return `₹${value.toLocaleString('en-IN')}`;
};
