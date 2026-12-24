export type DashboardRole = 'buyer' | 'tenant' | 'owner' | 'broker' | 'builder';

export interface DemoSession {
  userId: string;
  role: DashboardRole;
}

const sessionKey = 'gobroker.demo-session';

export function setDemoSession(userId: string, role: DashboardRole): void {
  window.localStorage.setItem(
    sessionKey,
    JSON.stringify({ userId, role } satisfies DemoSession),
  );
}

export function getDemoSession(): DemoSession | null {
  const raw = window.localStorage.getItem(sessionKey);
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) return null;
    const session = value as Partial<DemoSession>;
    if (
      typeof session.userId !== 'string' ||
      !['buyer', 'tenant', 'owner', 'broker', 'builder'].includes(
        session.role ?? '',
      )
    )
      return null;
    return { userId: session.userId, role: session.role as DashboardRole };
  } catch {
    return null;
  }
}

export function clearDemoSession(): void {
  window.localStorage.removeItem(sessionKey);
}
