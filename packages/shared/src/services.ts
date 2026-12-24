import {
  demoUsers,
  mockEnquiries,
  mockAdminContent,
  mockAdminReports,
  mockAdminTaxonomy,
  mockAdminUsers,
  mockNotifications,
  mockOwnerListings,
  mockModerationQueue,
  mockProperties,
  mockVisits,
} from './mocks';
import {
  loginSchema,
  mobileSchema,
  registrationSchema,
  propertySearchSchema,
  type LoginInput,
  type RegistrationInput,
  type PropertySearchInput,
} from './schemas';
import type {
  AuditEvent,
  AdminContentItem,
  AdminReport,
  AdminTaxonomyItem,
  AdminUserRecord,
  DemoUser,
  Enquiry,
  Notification,
  OwnerListing,
  OwnerListingDraft,
  OwnerListingDraftInput,
  Property,
  PropertyReport,
  UserRole,
  VisitRequest,
} from './types';
import { ownerListingSubmitSchema } from './schemas';

export type MockMode = 'normal' | 'empty' | 'server-error' | 'offline';
let mockMode: MockMode = 'normal';
let simulatedLatency: number | null = null;
export const setMockMode = (mode: MockMode): void => {
  mockMode = mode;
};
export const setSimulatedLatency = (milliseconds: number | null): void => {
  simulatedLatency =
    milliseconds === null ? null : Math.max(0, Math.min(milliseconds, 800));
};

const wait = (milliseconds: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, milliseconds));
const request = async <T>(data: T, emptyValue: T): Promise<T> => {
  await wait(simulatedLatency ?? 300 + Math.floor(Math.random() * 501));
  if (mockMode === 'offline')
    throw new Error(
      'You appear to be offline. Check your connection and try again.',
    );
  if (mockMode === 'server-error')
    throw new Error('Sample server error. Please try again.');
  return mockMode === 'empty' ? emptyValue : data;
};

export interface AuthService {
  login(input: LoginInput): Promise<DemoUser>;
  sendOtp(mobile: string): Promise<{ sent: boolean; expiresInSeconds: number }>;
  verifyOtp(mobile: string, otp: string): Promise<DemoUser | null>;
  register(input: RegistrationInput): Promise<DemoUser>;
  selectRole(
    userId: string,
    role: Extract<
      UserRole,
      'buyer' | 'tenant' | 'owner' | 'broker' | 'builder'
    >,
    profile?: Pick<DemoUser, 'name' | 'email' | 'mobile'>,
  ): Promise<DemoUser>;
  googleSignIn(): Promise<DemoUser>;
  logout(): Promise<void>;
}
export interface PropertyService {
  search(input?: PropertySearchInput): Promise<Property[]>;
  getById(id: string): Promise<Property | undefined>;
  getFeatured(): Promise<Property[]>;
  getOwnerListings(ownerId: string): Promise<OwnerListing[]>;
  getOwnerDrafts(ownerId: string): Promise<OwnerListingDraft[]>;
  saveOwnerDraft(
    ownerId: string,
    input: OwnerListingDraftInput,
    draftId?: string,
  ): Promise<OwnerListingDraft>;
  submitOwnerListing(
    ownerId: string,
    input: OwnerListingDraftInput,
    draftId?: string,
  ): Promise<OwnerListing>;
}
export interface PropertyReportService {
  create(
    input: Omit<PropertyReport, 'id' | 'status' | 'createdAt'>,
  ): Promise<PropertyReport>;
}
export interface EnquiryService {
  listForUser(userId: string): Promise<Enquiry[]>;
  create(input: Omit<Enquiry, 'id' | 'status' | 'createdAt'>): Promise<Enquiry>;
  respond(
    enquiryId: string,
    ownerId: string,
    response: string,
  ): Promise<Enquiry>;
}
export interface VisitService {
  listForUser(userId: string): Promise<VisitRequest[]>;
  requestVisit(
    input: Omit<VisitRequest, 'id' | 'status'>,
  ): Promise<VisitRequest>;
  respond(
    visitId: string,
    ownerId: string,
    status: 'accepted' | 'declined' | 'alternate-proposed',
    response?: string,
    proposedSlots?: string[],
  ): Promise<VisitRequest>;
}
export interface FavouriteService {
  list(userId: string): Promise<Property[]>;
  toggle(userId: string, propertyId: string): Promise<boolean>;
}
export interface NotificationService {
  list(userId: string): Promise<Notification[]>;
  markRead(notificationId: string): Promise<void>;
}
export interface AdminService {
  listPending(): Promise<Property[]>;
  getDashboardSummary(): Promise<{
    users: number;
    activeListings: number;
    pendingListings: number;
    enquiries: number;
    openReports: number;
    enquiriesByDay: number[];
  }>;
  getReports(): Promise<AdminReport[]>;
  resolveReport(
    actorId: string,
    reportId: string,
    reason: string,
  ): Promise<AuditEvent>;
  getUsers(query?: string): Promise<AdminUserRecord[]>;
  setUserStatus(
    actorId: string,
    userId: string,
    status: 'active' | 'suspended',
    reason: string,
  ): Promise<AuditEvent>;
  getTaxonomy(): Promise<AdminTaxonomyItem[]>;
  setTaxonomyStatus(
    actorId: string,
    itemId: string,
    status: 'active' | 'inactive',
    reason: string,
  ): Promise<AuditEvent>;
  getContent(): Promise<AdminContentItem[]>;
  setContentStatus(
    actorId: string,
    contentId: string,
    status: 'published' | 'draft',
    reason: string,
  ): Promise<AuditEvent>;
  moderate(
    actorId: string,
    propertyId: string,
    action: 'approve' | 'reject' | 'request-edits' | 'pause' | 'remove',
    reason: string,
  ): Promise<AuditEvent>;
  getAuditLog(): Promise<AuditEvent[]>;
}

const favourites = new Map<string, Set<string>>();
const auditEvents: AuditEvent[] = [];
const adminUsers = [...mockAdminUsers];
const adminReports = [...mockAdminReports];
const adminTaxonomy = [...mockAdminTaxonomy];
const adminContent = [...mockAdminContent];
const activeUsers = new Map<string, DemoUser>();
const registeredUsers = new Map<string, DemoUser>();
const ownerDrafts: OwnerListingDraft[] = [];
const submittedOwnerListings: OwnerListing[] = [];
const serviceError = (message: string): Error => new Error(message);

function addNotification(userId: string, title: string, message: string) {
  mockNotifications.unshift({
    id: `notification-${Date.now()}-${mockNotifications.length}`,
    userId,
    title,
    message,
    read: false,
    createdAt: new Date().toISOString(),
  });
}

export const mockAuthService: AuthService = {
  async login(input) {
    const valid = loginSchema.parse(input);
    const user =
      valid.method === 'email'
        ? [...demoUsers, ...registeredUsers.values()].find(
            (candidate) => candidate.email === valid.email,
          )
        : [...demoUsers, ...registeredUsers.values()].find(
            (candidate) => candidate.mobile === valid.mobile,
          );
    if (!user || (valid.method === 'email' && valid.password !== 'Demo@1234'))
      throw serviceError('Unable to sign in with those details.');
    activeUsers.set(user.id, user);
    return request(user, user);
  },
  async sendOtp(mobile) {
    mobileSchema.parse(mobile);
    return request(
      { sent: true, expiresInSeconds: 300 },
      { sent: true, expiresInSeconds: 300 },
    );
  },
  async verifyOtp(mobile, otp) {
    mobileSchema.parse(mobile);
    const user = [...demoUsers, ...registeredUsers.values()].find(
      (candidate) => candidate.mobile === mobile,
    );
    if (otp !== '123456') throw serviceError('Unable to verify that code.');
    if (user) activeUsers.set(user.id, user);
    return request(user ?? null, null);
  },
  async register(input) {
    const valid = registrationSchema.parse(input);
    const user: DemoUser = {
      id: `user-${Date.now()}`,
      name: valid.fullName,
      email: valid.email,
      roles: [],
      activeRole: 'buyer',
    };
    activeUsers.set(user.id, user);
    registeredUsers.set(user.id, user);
    return request(user, user);
  },
  async selectRole(userId, role, profile) {
    const existing =
      registeredUsers.get(userId) ??
      activeUsers.get(userId) ??
      demoUsers.find((candidate) => candidate.id === userId);
    const user: DemoUser = {
      ...(existing ?? {
        id: userId,
        name: profile?.name ?? 'New member',
        roles: [],
        activeRole: role,
        ...(profile?.email ? { email: profile.email } : {}),
        ...(profile?.mobile ? { mobile: profile.mobile } : {}),
      }),
      roles: existing?.roles.includes(role)
        ? existing.roles
        : [...(existing?.roles ?? []), role],
      activeRole: role,
    };
    activeUsers.set(user.id, user);
    registeredUsers.set(user.id, user);
    return request(user, user);
  },
  async googleSignIn() {
    const user = demoUsers[0]!;
    activeUsers.set(user.id, user);
    return request(user, user);
  },
  async logout() {
    activeUsers.clear();
    await request(undefined, undefined);
  },
};

export const mockPropertyService: PropertyService = {
  async search(input = {}) {
    const valid = propertySearchSchema.parse(input);
    const filtered = mockProperties.filter((property) => {
      if (property.status !== 'published') return false;
      if (valid.purpose && property.purpose !== valid.purpose) return false;
      if (valid.type && property.type !== valid.type) return false;
      if (
        valid.location &&
        !`${property.locality} ${property.city}`
          .toLowerCase()
          .includes(valid.location.toLowerCase())
      )
        return false;
      if (valid.minPrice !== undefined && property.priceInr < valid.minPrice)
        return false;
      if (valid.maxPrice !== undefined && property.priceInr > valid.maxPrice)
        return false;
      if (valid.bedrooms !== undefined && property.bedrooms !== valid.bedrooms)
        return false;
      if (valid.furnishing && property.furnishing !== valid.furnishing)
        return false;
      if (
        valid.minAreaSqFt !== undefined &&
        property.areaSqFt < valid.minAreaSqFt
      )
        return false;
      if (
        valid.maxAreaSqFt !== undefined &&
        property.areaSqFt > valid.maxAreaSqFt
      )
        return false;
      if (
        valid.amenities?.some(
          (amenity) => !property.amenities?.includes(amenity),
        )
      )
        return false;
      return true;
    });
    return request(filtered, []);
  },
  async getById(id) {
    return request(
      mockProperties.find((property) => property.id === id),
      undefined,
    );
  },
  async getFeatured() {
    return request(
      mockProperties
        .filter((property) => property.status === 'published')
        .slice(0, 6),
      [],
    );
  },
  async getOwnerListings(ownerId) {
    const starterListings = ownerId === 'user-owner' ? mockOwnerListings : [];
    return request(
      [
        ...submittedOwnerListings.filter(
          (listing) => listing.ownerId === ownerId,
        ),
        ...starterListings,
      ],
      [],
    );
  },
  async getOwnerDrafts(ownerId) {
    return request(
      ownerDrafts.filter((draft) => draft.ownerId === ownerId),
      [],
    );
  },
  async saveOwnerDraft(ownerId, input, draftId) {
    const existing = ownerDrafts.find(
      (draft) => draft.id === draftId && draft.ownerId === ownerId,
    );
    const draft: OwnerListingDraft = {
      ...input,
      id: existing?.id ?? `draft-${Date.now()}`,
      ownerId,
      updatedAt: new Date().toISOString(),
    };
    if (existing) Object.assign(existing, draft);
    else ownerDrafts.unshift(draft);
    return request(draft, draft);
  },
  async submitOwnerListing(ownerId, input, draftId) {
    const valid = ownerListingSubmitSchema.parse(input);
    const listing: OwnerListing = {
      ...valid,
      addressPrivate: valid.addressPrivate ?? '',
      depositInr: valid.depositInr ?? 0,
      maintenanceInr: valid.maintenanceInr ?? 0,
      bedrooms: valid.bedrooms ?? 0,
      furnishing: valid.furnishing ?? 'unfurnished',
      negotiable: valid.negotiable ?? false,
      description: valid.description ?? '',
      id: `owner-listing-${Date.now()}`,
      photoCount: valid.photoNames.length,
      postedDaysAgo: 0,
      status: 'pending-review',
      imageUrl: '/design-assets/hero.png',
      views: 0,
      enquiryCount: 0,
      ownerId,
    };
    submittedOwnerListings.unshift(listing);
    mockModerationQueue.unshift(listing);
    const draftIndex = ownerDrafts.findIndex(
      (draft) => draft.id === draftId && draft.ownerId === ownerId,
    );
    if (draftIndex >= 0) ownerDrafts.splice(draftIndex, 1);
    addNotification(
      ownerId,
      'Listing submitted',
      `${listing.title} is pending review.`,
    );
    return request(listing, listing);
  },
};

const propertyReports: PropertyReport[] = [];
export const mockPropertyReportService: PropertyReportService = {
  async create(input) {
    if (!input.reason.trim()) throw serviceError('Choose a report reason.');
    const report: PropertyReport = {
      ...input,
      id: `property-report-${Date.now()}`,
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    propertyReports.unshift(report);
    const adminReason: AdminReport['reason'] =
      input.reason === 'Duplicate listing'
        ? 'duplicate listing'
        : input.reason === 'Incorrect details'
          ? 'incorrect details'
          : input.reason === 'Suspected scam'
            ? 'suspected scam'
            : 'other';
    adminReports.unshift({
      id: report.id,
      propertyId: input.propertyId,
      reason: adminReason,
      details: input.details,
      status: 'open',
    });
    return request(report, report);
  },
};

export const mockEnquiryService: EnquiryService = {
  async listForUser(userId) {
    return request(
      mockEnquiries.filter(
        (item) => item.seekerId === userId || item.ownerId === userId,
      ),
      [],
    );
  },
  async create(input) {
    const duplicate = mockEnquiries.find(
      (item) =>
        item.propertyId === input.propertyId &&
        item.seekerId === input.seekerId &&
        item.status !== 'closed' &&
        item.status !== 'spam',
    );
    if (duplicate)
      throw serviceError('You already sent an enquiry for this property.');
    const enquiry: Enquiry = {
      ...input,
      id: `enquiry-${Date.now()}`,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    mockEnquiries.unshift(enquiry);
    addNotification(
      input.ownerId,
      'New property enquiry',
      'A buyer sent an enquiry about one of your sample listings.',
    );
    return request(enquiry, enquiry);
  },
  async respond(enquiryId, ownerId, response) {
    if (!response.trim()) throw serviceError('Write a reply before sending.');
    const enquiry = mockEnquiries.find(
      (item) => item.id === enquiryId && item.ownerId === ownerId,
    );
    if (!enquiry) throw serviceError('Enquiry was not found for this owner.');
    enquiry.response = response.trim();
    enquiry.status = 'responded';
    addNotification(
      enquiry.seekerId,
      'Owner replied to your enquiry',
      'Open your enquiries to read the owner’s reply.',
    );
    return request(enquiry, enquiry);
  },
};

export const mockVisitService: VisitService = {
  async listForUser(userId) {
    return request(
      mockVisits.filter(
        (item) => item.seekerId === userId || item.ownerId === userId,
      ),
      [],
    );
  },
  async requestVisit(input) {
    const duplicate = mockVisits.find(
      (item) =>
        item.propertyId === input.propertyId &&
        item.seekerId === input.seekerId &&
        item.status !== 'cancelled',
    );
    if (duplicate)
      throw serviceError('You already requested a visit for this property.');
    const visit: VisitRequest = {
      ...input,
      id: `visit-${Date.now()}`,
      status: 'requested',
    };
    mockVisits.unshift(visit);
    addNotification(
      input.ownerId,
      'New visit request',
      'A buyer requested a visit to one of your sample listings.',
    );
    return request(visit, visit);
  },
  async respond(visitId, ownerId, status, response = '', proposedSlots) {
    const visit = mockVisits.find(
      (item) => item.id === visitId && item.ownerId === ownerId,
    );
    if (!visit)
      throw serviceError('Visit request was not found for this owner.');
    if (status === 'alternate-proposed' && !proposedSlots?.length)
      throw serviceError('Choose an alternate visit time first.');
    visit.status = status;
    visit.response = response;
    if (proposedSlots) visit.proposedSlots = proposedSlots;
    const label =
      status === 'accepted'
        ? 'Visit request accepted'
        : status === 'declined'
          ? 'Visit request declined'
          : 'Owner proposed another visit time';
    addNotification(
      visit.seekerId,
      label,
      response || 'Check your visit requests for the latest status.',
    );
    return request(visit, visit);
  },
};

export const mockFavouriteService: FavouriteService = {
  async list(userId) {
    const ids =
      favourites.get(userId) ??
      new Set(['property-001', 'property-004', 'property-008']);
    return request(
      mockProperties.filter((item) => ids.has(item.id)),
      [],
    );
  },
  async toggle(userId, propertyId) {
    const ids =
      favourites.get(userId) ??
      new Set(['property-001', 'property-004', 'property-008']);
    const saved = !ids.has(propertyId);
    if (saved) ids.add(propertyId);
    else ids.delete(propertyId);
    favourites.set(userId, ids);
    return request(saved, false);
  },
};

export const mockNotificationService: NotificationService = {
  async list(userId) {
    return request(
      mockNotifications.filter((item) => item.userId === userId),
      [],
    );
  },
  async markRead(notificationId) {
    const notification = mockNotifications.find(
      (item) => item.id === notificationId,
    );
    if (notification) notification.read = true;
    await request(undefined, undefined);
  },
};

export const mockAdminService: AdminService = {
  async listPending() {
    return request(
      mockModerationQueue.filter(
        (property) => property.status === 'pending-review',
      ),
      [],
    );
  },
  async getDashboardSummary() {
    return request(
      {
        users: 1240,
        activeListings: 386,
        pendingListings: 18,
        enquiries: 668,
        openReports: 5,
        enquiriesByDay: [60, 88, 72, 110, 96, 130, 112],
      },
      {
        users: 0,
        activeListings: 0,
        pendingListings: 0,
        enquiries: 0,
        openReports: 0,
        enquiriesByDay: [],
      },
    );
  },
  async getReports() {
    return request([...adminReports], []);
  },
  async getUsers(query = '') {
    const filtered = adminUsers.filter((user) =>
      `${user.name} ${user.email} ${user.role}`
        .toLowerCase()
        .includes(query.toLowerCase()),
    );
    return request(filtered, []);
  },
  async setUserStatus(actorId, userId, status, reason) {
    if (actorId !== 'user-admin')
      throw serviceError('This demo role cannot manage users.');
    if (!reason.trim()) throw serviceError('A reason is required.');
    const user = adminUsers.find((item) => item.id === userId);
    if (!user) throw serviceError('User was not found.');
    user.status = status;
    return recordAdminAction(
      actorId,
      `user.${status === 'suspended' ? 'suspend' : 'reactivate'}`,
      userId,
      reason,
    );
  },
  async resolveReport(actorId, reportId, reason) {
    if (!reason.trim()) throw serviceError('A reason is required.');
    const report = adminReports.find((item) => item.id === reportId);
    if (!report) throw serviceError('Report was not found.');
    report.status = 'resolved';
    return recordAdminAction(actorId, 'report.resolve', reportId, reason);
  },
  async getTaxonomy() {
    return request([...adminTaxonomy], []);
  },
  async setTaxonomyStatus(actorId, itemId, status, reason) {
    if (actorId !== 'user-admin')
      throw serviceError('This demo role cannot manage taxonomy.');
    if (!reason.trim()) throw serviceError('A reason is required.');
    const item = adminTaxonomy.find((entry) => entry.id === itemId);
    if (!item) throw serviceError('Taxonomy item was not found.');
    item.status = status;
    return recordAdminAction(actorId, `taxonomy.${status}`, itemId, reason);
  },
  async getContent() {
    return request([...adminContent], []);
  },
  async setContentStatus(actorId, contentId, status, reason) {
    if (actorId !== 'user-admin')
      throw serviceError('This demo role cannot manage content.');
    const item = adminContent.find((entry) => entry.id === contentId);
    if (!item) throw serviceError('Content item was not found.');
    item.status = status;
    return recordAdminAction(actorId, `content.${status}`, contentId, reason);
  },
  async moderate(actorId, propertyId, action, reason) {
    if (action !== 'approve' && !reason.trim())
      throw serviceError('A reason is required.');
    const listing =
      mockModerationQueue.find((item) => item.id === propertyId) ??
      mockOwnerListings.find((item) => item.id === propertyId);
    if (!listing) throw serviceError('Listing was not found.');
    if (action === 'approve') listing.status = 'published';
    else if (action === 'reject') {
      listing.status = 'rejected';
      listing.rejectionReason = reason;
    } else if (action === 'request-edits') {
      listing.status = 'pending-review';
      listing.rejectionReason = reason;
    } else if (action === 'pause') listing.status = 'paused';
    else listing.status = 'removed';
    const event = recordAdminAction(
      actorId,
      `listing.${action}`,
      propertyId,
      reason,
    );
    return request(event, event);
  },
  async getAuditLog() {
    return request([...auditEvents], []);
  },
};

function recordAdminAction(
  actorId: string,
  action: string,
  targetId: string,
  reason: string,
): AuditEvent {
  const event: AuditEvent = {
    id: `audit-${Date.now()}-${auditEvents.length + 1}`,
    actorId,
    targetId,
    action,
    reason,
    createdAt: new Date().toISOString(),
  };
  auditEvents.unshift(event);
  return event;
}
