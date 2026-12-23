export type UserRole =
  'buyer' | 'tenant' | 'owner' | 'broker' | 'builder' | 'admin' | 'moderator';
export type PropertyPurpose = 'buy' | 'rent';
export type PropertyType = 'apartment' | 'house-villa' | 'plot';
export type ListingStatus =
  | 'draft'
  | 'pending-review'
  | 'published'
  | 'rejected'
  | 'paused'
  | 'expired'
  | 'sold'
  | 'rented'
  | 'removed';
export type EnquiryStatus =
  'new' | 'viewed' | 'responded' | 'visit-requested' | 'closed' | 'spam';
export type VisitStatus =
  'requested' | 'accepted' | 'declined' | 'alternate-proposed' | 'cancelled';

export interface DemoUser {
  id: string;
  name: string;
  email?: string;
  mobile?: string;
  roles: UserRole[];
  activeRole: UserRole;
}

export interface Property {
  id: string;
  title: string;
  purpose: PropertyPurpose;
  type: PropertyType;
  locality: string;
  city: string;
  priceInr: number;
  bedrooms?: number;
  areaSqFt: number;
  amenities?: string[];
  furnishing?: 'unfurnished' | 'semi-furnished' | 'fully-furnished';
  photoCount: number;
  postedDaysAgo: number;
  status: ListingStatus;
  imageUrl: string;
}

export interface OwnerListing extends Property {
  views: number;
  enquiryCount: number;
  rejectionReason?: string;
  ownerId?: string;
  addressPrivate?: string;
  depositInr?: number;
  maintenanceInr?: number;
  negotiable?: boolean;
  description?: string;
  photoNames?: string[];
  contactPreference?: 'message' | 'email';
}

export interface OwnerListingDraft {
  id: string;
  ownerId: string;
  currentStep: number;
  purpose?: PropertyPurpose;
  type?: PropertyType;
  title?: string;
  city?: string;
  locality?: string;
  addressPrivate?: string;
  priceInr?: number;
  bedrooms?: number;
  areaSqFt?: number;
  furnishing?: Property['furnishing'];
  depositInr?: number;
  maintenanceInr?: number;
  negotiable?: boolean;
  amenities: string[];
  description?: string;
  photoNames: string[];
  contactPreference?: 'message' | 'email';
  consent: boolean;
  updatedAt: string;
}

export type OwnerListingDraftInput = Omit<
  OwnerListingDraft,
  'id' | 'ownerId' | 'updatedAt'
>;

export interface Enquiry {
  id: string;
  propertyId: string;
  seekerId: string;
  ownerId: string;
  message: string;
  response?: string;
  status: EnquiryStatus;
  createdAt: string;
}
export interface VisitRequest {
  id: string;
  propertyId: string;
  seekerId: string;
  ownerId: string;
  requestedSlots: string[];
  status: VisitStatus;
  response?: string;
  proposedSlots?: string[];
}
export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}
export interface AuditEvent {
  id: string;
  actorId: string;
  action: string;
  targetId: string;
  reason: string;
  createdAt: string;
}

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role:
    'buyer' | 'tenant' | 'owner' | 'broker' | 'builder' | 'admin' | 'moderator';
  status: 'active' | 'suspended';
  createdAt: string;
}

export interface AdminReport {
  id: string;
  reason:
    'duplicate listing' | 'incorrect details' | 'suspected scam' | 'other';
  propertyId: string;
  details: string;
  status: 'open' | 'resolved';
}

export interface PropertyReport {
  id: string;
  propertyId: string;
  reporterId: string;
  reason: string;
  details: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface AdminTaxonomyItem {
  id: string;
  category: 'City' | 'Locality' | 'Property type' | 'Amenity';
  label: string;
  status: 'active' | 'inactive';
}

export interface AdminContentItem {
  id: string;
  type: 'Homepage banner' | 'FAQ' | 'Static page';
  title: string;
  status: 'published' | 'draft';
  updatedAt: string;
}
export interface ApiMeta {
  requestId: string;
}
export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta: ApiMeta;
}
export interface ApiFailure {
  success: false;
  error: {
    code: string;
    message: string;
    fieldErrors?: Record<string, string[]>;
  };
  meta: ApiMeta;
}
export type ApiResult<T> = ApiSuccess<T> | ApiFailure;
