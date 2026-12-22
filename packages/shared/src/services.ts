import {
  demoUsers,
  mockEnquiries,
  mockNotifications,
  mockOwnerListings,
  mockProperties,
  mockVisits,
} from './mocks';
import {
  loginSchema,
  mobileSchema,
  registrationSchema,
  type LoginInput,
  type RegistrationInput,
  type PropertySearchInput,
} from './schemas';
import type {
  AuditEvent,
  DemoUser,
  Enquiry,
  Notification,
  OwnerListing,
  Property,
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
    const filtered = mockProperties.filter((property) => {
      if (input.purpose && property.purpose !== input.purpose) return false;
      if (input.type && property.type !== input.type) return false;
      if (
        input.location &&
        !`${property.locality} ${property.city}`
          .toLowerCase()
          .includes(input.location.toLowerCase())
      )
        return false;
      if (input.minPrice !== undefined && property.priceInr < input.minPrice)
        return false;
      if (input.maxPrice !== undefined && property.priceInr > input.maxPrice)
        return false;
      if (input.bedrooms !== undefined && property.bedrooms !== input.bedrooms)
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
    return request(mockProperties.slice(0, 6), []);
  },
  async getOwnerListings(ownerId) {
    void ownerId;
    return request(mockOwnerListings, []);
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
    return request(
      { ...input, id: `visit-${Date.now()}`, status: 'requested' },
      { ...input, id: `visit-${Date.now()}`, status: 'requested' },
    );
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
    const ids = favourites.get(userId) ?? new Set<string>();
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
    return request(mockProperties.slice(3, 6), []);
  },
  async moderate(actorId, propertyId, action, reason) {
    const event: AuditEvent = {
      id: `audit-${Date.now()}`,
      actorId,
      targetId: propertyId,
      action,
      reason,
      createdAt: new Date().toISOString(),
    };
    auditEvents.push(event);
    return request(event, event);
  },
  async getAuditLog() {
    return request([...auditEvents], []);
  },
};
