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
  Property,
  PropertyReport,
  VisitRequest,
} from './types';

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
  googleSignIn(): Promise<DemoUser>;
  logout(): Promise<void>;
}
export interface PropertyService {
  search(input?: PropertySearchInput): Promise<Property[]>;
  getById(id: string): Promise<Property | undefined>;
  getFeatured(): Promise<Property[]>;
  getOwnerListings(ownerId: string): Promise<OwnerListing[]>;
}
export interface PropertyReportService {
  create(
    input: Omit<PropertyReport, 'id' | 'status' | 'createdAt'>,
  ): Promise<PropertyReport>;
}
export interface EnquiryService {
  listForUser(userId: string): Promise<Enquiry[]>;
  create(input: Omit<Enquiry, 'id' | 'status' | 'createdAt'>): Promise<Enquiry>;
}
export interface VisitService {
  listForUser(userId: string): Promise<VisitRequest[]>;
  requestVisit(
    input: Omit<VisitRequest, 'id' | 'status'>,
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
const serviceError = (message: string): Error => new Error(message);

export const mockAuthService: AuthService = {
  async login(input) {
    const valid = loginSchema.parse(input);
    const user =
      valid.method === 'email'
        ? demoUsers.find((candidate) => candidate.email === valid.email)
        : demoUsers.find((candidate) => candidate.mobile === valid.mobile);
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
    const user = demoUsers.find((candidate) => candidate.mobile === mobile);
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
    void ownerId;
    return request(mockOwnerListings, []);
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
    const enquiry: Enquiry = {
      ...input,
      id: `enquiry-${Date.now()}`,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    mockEnquiries.unshift(enquiry);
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
    const visit: VisitRequest = {
      ...input,
      id: `visit-${Date.now()}`,
      status: 'requested',
    };
    mockVisits.unshift(visit);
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
    void notificationId;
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
