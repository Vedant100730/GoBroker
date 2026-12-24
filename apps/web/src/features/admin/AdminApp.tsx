import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Link,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useParams,
} from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  Check,
  ChevronRight,
  Clock3,
  FileText,
  Flag,
  Grid2X2,
  Home,
  LogOut,
  Search,
  Users,
  X,
} from 'lucide-react';
import { formatInr, mockAdminService, mockAuthService } from '@gobroker/shared';
import logoMarkUrl from '../../../../../docs/design/assets/logo-mark.svg?url';
import heroUrl from '../../../../../docs/design/assets/hero.png?url';

type AdminRole = 'admin' | 'moderator';
interface AdminSession {
  userId: string;
  name: string;
  email: string;
  role: AdminRole;
}
const sessionKey = 'gobroker.admin-demo-session';
const readSession = (): AdminSession | null => {
  const value = localStorage.getItem(sessionKey);
  if (!value) return null;
  try {
    const parsed = JSON.parse(value) as Partial<AdminSession>;
    if (
      typeof parsed.userId === 'string' &&
      typeof parsed.email === 'string' &&
      typeof parsed.name === 'string' &&
      (parsed.role === 'admin' || parsed.role === 'moderator')
    )
      return parsed as AdminSession;
  } catch {
    return null;
  }
  return null;
};
const menu = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    href: '/admin/dashboard',
    icon: Grid2X2,
    roles: ['admin', 'moderator'],
  },
  {
    id: 'users',
    label: 'Users',
    href: '/admin/users',
    icon: Users,
    roles: ['admin'],
  },
  {
    id: 'moderation',
    label: 'Listing moderation',
    href: '/admin/moderation',
    icon: Home,
    roles: ['admin', 'moderator'],
  },
  {
    id: 'reports',
    label: 'Reports',
    href: '/admin/reports',
    icon: Flag,
    roles: ['admin', 'moderator'],
  },
  {
    id: 'taxonomy',
    label: 'Taxonomy',
    href: '/admin/taxonomy',
    icon: Grid2X2,
    roles: ['admin'],
  },
  {
    id: 'content',
    label: 'Content',
    href: '/admin/content',
    icon: FileText,
    roles: ['admin'],
  },
  {
    id: 'audit',
    label: 'Audit log',
    href: '/admin/audit',
    icon: Clock3,
    roles: ['admin', 'moderator'],
  },
] as const;

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await mockAuthService.login({
        method: 'email',
        email,
        password,
      });
      if (user.activeRole !== 'admin' && user.activeRole !== 'moderator')
        throw new Error('Unable to sign in with those details.');
      const session: AdminSession = {
        userId: user.id,
        name: user.name,
        email: user.email ?? email,
        role: user.activeRole,
      };
      localStorage.setItem(sessionKey, JSON.stringify(session));
      navigate('/admin/dashboard', { replace: true });
    } catch {
      setError('Unable to sign in with those details.');
    } finally {
      setLoading(false);
    }
  };
  return (
    <main className="admin-login-page">
      <section className="admin-login-card" aria-labelledby="admin-login-title">
        <div className="admin-login-brand">
          <img src={logoMarkUrl} alt="" />
          <strong>GoBroker</strong>
        </div>
        <h1 id="admin-login-title">GoBroker Admin</h1>
        <p className="admin-login-subtitle">Authorised staff only</p>
        <form onSubmit={submit} noValidate>
          <label htmlFor="admin-email">Work email</label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <label htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {error && (
            <p className="admin-form-error" role="alert">
              {error}
            </p>
          )}
          <button
            className="admin-primary-button"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </section>
    </main>
  );
}

function AdminLayout({
  children,
  active,
}: {
  children: React.ReactNode;
  active: string;
}) {
  const navigate = useNavigate();
  const session = readSession()!;
  const [search, setSearch] = useState('');
  const logout = () => {
    localStorage.removeItem(sessionKey);
    navigate('/admin/login', { replace: true });
  };
  const goSearch = (event: FormEvent) => {
    event.preventDefault();
    navigate(`/admin/users?q=${encodeURIComponent(search)}`);
  };
  const visibleMenu = menu.filter((item) =>
    item.roles.some((role: string) => role === session.role),
  );
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-sidebar-brand" to="/admin/dashboard">
          <strong>GoBroker</strong>
          <span>ADMIN PANEL</span>
        </Link>
        <nav aria-label="Admin navigation">
          {visibleMenu.map(({ id, label, href, icon: Icon }) => (
            <Link
              key={id}
              to={href}
              className={active === id ? 'is-active' : ''}
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
        <button className="admin-sidebar-logout" onClick={logout}>
          <LogOut size={17} />
          Log out
        </button>
      </aside>
      <div className="admin-workspace">
        <header className="admin-topbar">
          <form className="admin-search" onSubmit={goSearch}>
            <Search size={17} aria-hidden="true" />
            <input
              aria-label="Search users, listings or reports"
              placeholder="Search users, listings or reports"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </form>
          <div className="admin-user-chip">
            <span>{session.role === 'admin' ? 'AD' : 'MO'}</span>
            <strong>
              {session.role === 'admin' ? 'Admin user' : 'Moderator user'}
            </strong>
          </div>
        </header>
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}

function PageHeading({
  title,
  subtitle,
  badge = false,
}: {
  title: string;
  subtitle: string;
  badge?: boolean;
}) {
  return (
    <div className="admin-page-heading">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {badge && (
        <span className="admin-sample-badge">
          Sample data for design review
        </span>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  tone,
  icon: Icon,
}: {
  label: string;
  value: number;
  tone: string;
  icon: typeof Users;
}) {
  return (
    <article className="admin-stat-card">
      <span className={`admin-stat-icon tone-${tone}`}>
        <Icon size={18} />
      </span>
      <strong>{value.toLocaleString('en-IN')}</strong>
      <span>{label}</span>
    </article>
  );
}

function DashboardScreen() {
  const loadDashboard = useCallback(
    () =>
      Promise.all([
        mockAdminService.getDashboardSummary(),
        mockAdminService.getReports(),
        mockAdminService.listPending(),
      ]),
    [],
  );
  const resource = useAdminQuery(loadDashboard);
  if (resource.loading || resource.error || !resource.data)
    return (
      <>
        <PageHeading
          title="Dashboard"
          subtitle="Overview of platform activity"
          badge
        />
        <AdminDataState
          loading={resource.loading}
          error={resource.error}
          empty={false}
          onRetry={() => void resource.reload()}
        >
          <></>
        </AdminDataState>
      </>
    );
  const [stats, reportItems, pending] = resource.data;
  const reports = reportItems.filter((item) => item.status === 'open');
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return (
    <>
      <PageHeading
        title="Dashboard"
        subtitle="Overview of platform activity"
        badge
      />
      <section className="admin-stat-grid" aria-label="Platform statistics">
        <StatCard label="Users" value={stats.users} tone="blue" icon={Users} />
        <StatCard
          label="Active listings"
          value={stats.activeListings}
          tone="green"
          icon={Home}
        />
        <StatCard
          label="Pending listings"
          value={stats.pendingListings}
          tone="amber"
          icon={Clock3}
        />
        <StatCard
          label="Enquiries"
          value={stats.enquiries}
          tone="purple"
          icon={Bell}
        />
        <StatCard
          label="Open reports"
          value={stats.openReports}
          tone="red"
          icon={Flag}
        />
      </section>
      <section className="admin-overview-grid">
        <article className="admin-panel admin-chart-panel">
          <h2>Enquiries in the last 7 days ({stats.enquiries} total)</h2>
          <div className="admin-chart" aria-label="Enquiries Monday to Sunday">
            {stats.enquiriesByDay.map((value, index) => (
              <div className="admin-chart-day" key={labels[index]}>
                <div className="admin-chart-track">
                  <span
                    className={index === 5 ? 'is-current' : ''}
                    style={{ height: `${Math.max(20, (value / 130) * 100)}%` }}
                    title={`${value} enquiries`}
                  />
                </div>
                <small>{labels[index]}</small>
              </div>
            ))}
          </div>
        </article>
        <article className="admin-panel admin-reports-panel">
          <h2>Recent reports</h2>
          {reports.slice(0, 3).map((report, index) => (
            <div className="admin-report-preview" key={report.id}>
              <i className={`report-dot report-dot-${index}`} />
              <span>
                <strong>
                  {report.reason === 'duplicate listing'
                    ? 'Duplicate listing'
                    : report.reason === 'incorrect details'
                      ? 'Incorrect details'
                      : 'Suspected scam'}
                </strong>
                <small>
                  {index === 0
                    ? '2 BHK flat, sample locality A'
                    : index === 1
                      ? 'Villa, sample locality B'
                      : '1 BHK flat, sample locality C'}
                </small>
              </span>
            </div>
          ))}
        </article>
      </section>
      <article className="admin-panel admin-queue-preview">
        <h2>
          Listings waiting for review ({Math.min(3, pending.length)} of 18)
        </h2>
        <table>
          <thead>
            <tr>
              <th>Listing</th>
              <th>Owner</th>
              <th>Submitted</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {pending.slice(0, 3).map((item, index) => (
              <tr key={item.id}>
                <td>
                  <Link to={`/admin/moderation/${item.id}`}>{item.title}</Link>
                </td>
                <td>Sample owner {index + 1}</td>
                <td>{index === 2 ? 'Yesterday' : 'Today'}</td>
                <td>
                  <span className="admin-table-status">Pending</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Link className="admin-view-all" to="/admin/moderation">
          Open moderation queue
          <ChevronRight size={15} />
        </Link>
      </article>
    </>
  );
}

interface ConfirmAction {
  title: string;
  description: string;
  confirmLabel: string;
  requireReason: boolean;
  action: (reason: string) => Promise<unknown>;
}
function ConfirmDialog({
  action,
  close,
  complete,
}: {
  action: ConfirmAction;
  close: () => void;
  complete: (result: unknown) => void;
}) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !loading) close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [close, loading]);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (action.requireReason && !reason.trim()) {
      setError('Enter a reason to continue.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const result = await action.action(reason.trim());
      complete(result);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Action failed.');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div
      className="admin-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <section
        className="admin-confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
      >
        <button
          className="admin-modal-close"
          type="button"
          aria-label="Close dialog"
          onClick={close}
        >
          <X size={18} />
        </button>
        <span className="admin-confirm-icon">
          <AlertTriangle size={21} />
        </span>
        <h2 id="confirm-title">{action.title}</h2>
        <p>{action.description}</p>
        <form onSubmit={submit}>
          {action.requireReason && (
            <label htmlFor="admin-action-reason">
              Reason
              <textarea
                id="admin-action-reason"
                autoFocus
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Enter the reason for this action"
                rows={3}
                required
              />
            </label>
          )}
          {error && (
            <p className="admin-form-error" role="alert">
              {error}
            </p>
          )}
          <div className="admin-modal-actions">
            <button
              type="button"
              className="admin-outline-button"
              onClick={close}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              className="admin-primary-button"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Working…' : action.confirmLabel}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function useAdminAction() {
  const [pendingAction, setPendingAction] = useState<ConfirmAction | null>(
    null,
  );
  const [toast, setToast] = useState('');
  const complete = () => {
    setPendingAction(null);
    setToast('Action saved to the sample audit log.');
    window.setTimeout(() => setToast(''), 3200);
  };
  return {
    setPendingAction,
    toast,
    complete,
    modal: pendingAction && (
      <ConfirmDialog
        action={pendingAction}
        close={() => setPendingAction(null)}
        complete={complete}
      />
    ),
    toastElement: toast && (
      <div className="admin-toast" role="status">
        <Check size={17} />
        {toast}
      </div>
    ),
  };
}

function DataTable({
  children,
  headers,
}: {
  children: React.ReactNode;
  headers: string[];
}) {
  return (
    <div
      className="admin-table-wrap"
      role="region"
      aria-label={`${headers.join(', ')} table`}
      tabIndex={0}
    >
      <table>
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header} scope="col">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function useAdminQuery<T>(loader: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await loader());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Please try again.');
    } finally {
      setLoading(false);
    }
  }, [loader]);
  useEffect(() => {
    void reload();
  }, [reload]);
  return { data, loading, error, reload };
}

function AdminDataState({
  loading,
  error,
  empty,
  onRetry,
  children,
}: {
  loading: boolean;
  error: string;
  empty: boolean;
  onRetry: () => void;
  children: React.ReactNode;
}) {
  if (loading)
    return (
      <p className="admin-data-state" role="status" aria-live="polite">
        Loading sample data…
      </p>
    );
  if (error)
    return (
      <div className="admin-data-error" role="alert">
        <span>Could not load sample data: {error}</span>
        <button className="admin-outline-button" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  if (empty)
    return (
      <p className="admin-data-state" role="status">
        No sample results found.
      </p>
    );
  return children;
}

function UsersScreen() {
  const session = readSession()!;
  const [query, setQuery] = useState(
    new URLSearchParams(window.location.search).get('q') ?? '',
  );
  const actions = useAdminAction();
  const loadUsers = useCallback(
    () => mockAdminService.getUsers(query),
    [query],
  );
  const resource = useAdminQuery(loadUsers);
  const users = resource.data ?? [];
  return (
    <>
      <PageHeading title="Users" subtitle="Search and manage demo accounts" />
      <div className="admin-toolbar">
        <label className="admin-inline-search">
          <Search size={16} />
          <input
            aria-label="Filter users"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search users"
          />
        </label>
        <span>{users.length} sample users</span>
      </div>
      <AdminDataState
        loading={resource.loading}
        error={resource.error}
        empty={users.length === 0}
        onRetry={() => void resource.reload()}
      >
        <DataTable headers={['User', 'Email', 'Role', 'Status', 'Actions']}>
          {users.map((user) => (
            <tr key={user.id}>
              <td>
                <Link to={`/admin/users/${user.id}`}>{user.name}</Link>
              </td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>
                <span className={`admin-status ${user.status}`}>
                  {user.status}
                </span>
              </td>
              <td>
                {user.id === session.userId ? (
                  <span className="admin-muted">Current account</span>
                ) : (
                  <button
                    className="admin-table-action"
                    onClick={() =>
                      actions.setPendingAction({
                        title:
                          user.status === 'active'
                            ? 'Suspend this user?'
                            : 'Reactivate this user?',
                        description:
                          'This action will be recorded in the audit log.',
                        confirmLabel:
                          user.status === 'active'
                            ? 'Suspend user'
                            : 'Reactivate user',
                        requireReason: true,
                        action: (reason) =>
                          mockAdminService.setUserStatus(
                            session.userId,
                            user.id,
                            user.status === 'active' ? 'suspended' : 'active',
                            reason,
                          ),
                      })
                    }
                  >
                    {user.status === 'active' ? 'Suspend' : 'Reactivate'}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </DataTable>
      </AdminDataState>
      {actions.toastElement}
      {actions.modal}
    </>
  );
}

function UserDetailScreen() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const session = readSession()!;
  const loadUser = useCallback(async () => {
    const users = await mockAdminService.getUsers();
    return users.find((item) => item.id === id) ?? null;
  }, [id]);
  const resource = useAdminQuery(loadUser);
  const user = resource.data ?? null;
  const actions = useAdminAction();
  if (resource.loading || resource.error || !user)
    return (
      <>
        <PageHeading
          title="User detail"
          subtitle="Sample user account details"
        />
        <AdminDataState
          loading={resource.loading}
          error={resource.error}
          empty={!resource.loading && !resource.error}
          onRetry={() => void resource.reload()}
        >
          <></>
        </AdminDataState>
      </>
    );
  return (
    <>
      <button
        className="admin-back-link"
        onClick={() => navigate('/admin/users')}
      >
        ← Back to users
      </button>
      <PageHeading title={user.name} subtitle="Sample user account details" />
      <article className="admin-panel admin-detail-card">
        <dl>
          <div>
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{user.role}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <span className={`admin-status ${user.status}`}>
                {user.status}
              </span>
            </dd>
          </div>
          <div>
            <dt>Created</dt>
            <dd>{new Date(user.createdAt).toLocaleDateString('en-IN')}</dd>
          </div>
        </dl>
        {user.id !== session.userId && (
          <button
            className={
              user.status === 'active'
                ? 'admin-danger-button'
                : 'admin-outline-button'
            }
            onClick={() =>
              actions.setPendingAction({
                title:
                  user.status === 'active'
                    ? 'Suspend this user?'
                    : 'Reactivate this user?',
                description:
                  'The change will be recorded with your reason in the audit log.',
                confirmLabel:
                  user.status === 'active' ? 'Suspend user' : 'Reactivate user',
                requireReason: true,
                action: (reason) =>
                  mockAdminService.setUserStatus(
                    session.userId,
                    user.id,
                    user.status === 'active' ? 'suspended' : 'active',
                    reason,
                  ),
              })
            }
          >
            {user.status === 'active' ? 'Suspend user' : 'Reactivate user'}
          </button>
        )}
      </article>
      {actions.toastElement}
      {actions.modal}
    </>
  );
}

function ModerationScreen() {
  const loadPending = useCallback(() => mockAdminService.listPending(), []);
  const resource = useAdminQuery(loadPending);
  const items = resource.data ?? [];
  return (
    <>
      <PageHeading
        title="Listing moderation"
        subtitle="Review sample listings before publication"
      />
      <div className="admin-toolbar">
        <span>{items.length} listings in the sample queue</span>
      </div>
      <AdminDataState
        loading={resource.loading}
        error={resource.error}
        empty={items.length === 0}
        onRetry={() => void resource.reload()}
      >
        <DataTable
          headers={['Listing', 'Purpose', 'Locality', 'Submitted', 'Status']}
        >
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <Link to={`/admin/moderation/${item.id}`}>{item.title}</Link>
              </td>
              <td>{item.purpose}</td>
              <td>{item.locality}</td>
              <td>
                {item.postedDaysAgo === 0
                  ? 'Today'
                  : `${item.postedDaysAgo} day ago`}
              </td>
              <td>
                <span className="admin-table-status">Pending</span>
              </td>
            </tr>
          ))}
        </DataTable>
      </AdminDataState>
    </>
  );
}

function ListingReviewScreen() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const session = readSession()!;
  const loadListing = useCallback(async () => {
    const items = await mockAdminService.listPending();
    return items.find((item) => item.id === id) ?? null;
  }, [id]);
  const resource = useAdminQuery(loadListing);
  const listing = resource.data ?? null;
  const actions = useAdminAction();
  if (resource.loading || resource.error || !listing)
    return (
      <>
        <PageHeading
          title="Listing review"
          subtitle="Review sample listing details and moderation actions"
        />
        <AdminDataState
          loading={resource.loading}
          error={resource.error}
          empty={!resource.loading && !resource.error}
          onRetry={() => void resource.reload()}
        >
          <Link to="/admin/moderation">Return to moderation</Link>
        </AdminDataState>
      </>
    );
  const run = (
    operation: 'approve' | 'reject' | 'request-edits' | 'pause' | 'remove',
  ) =>
    actions.setPendingAction({
      title: {
        approve: 'Approve this listing?',
        reject: 'Reject this listing?',
        'request-edits': 'Request listing edits?',
        pause: 'Pause this listing?',
        remove: 'Remove this listing?',
      }[operation],
      description: `This action will be recorded in the audit log for “${listing.title}”.`,
      confirmLabel: {
        approve: 'Approve listing',
        reject: 'Reject listing',
        'request-edits': 'Request edits',
        pause: 'Pause listing',
        remove: 'Remove listing',
      }[operation],
      requireReason: operation !== 'approve',
      action: (reason) =>
        mockAdminService.moderate(
          session.userId,
          listing.id,
          operation,
          reason,
        ),
    });
  return (
    <>
      <button
        className="admin-back-link"
        onClick={() => navigate('/admin/moderation')}
      >
        ← Back to moderation queue
      </button>
      <PageHeading
        title="Listing review"
        subtitle="Review sample listing details and moderation actions"
      />
      <div className="admin-review-grid">
        <article className="admin-panel admin-review-photo">
          <img src={heroUrl} alt="Sample apartment building" />
          <span>{listing.photoCount} sample photos</span>
        </article>
        <article className="admin-panel admin-review-details">
          <span className="admin-table-status">Pending review</span>
          <h2>{listing.title}</h2>
          <dl>
            <div>
              <dt>Purpose</dt>
              <dd>{listing.purpose === 'buy' ? 'For sale' : 'For rent'}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>
                {listing.locality}, {listing.city}
              </dd>
            </div>
            <div>
              <dt>Price</dt>
              <dd>
                {formatInr(listing.priceInr)}
                {listing.purpose === 'rent' ? ' / month' : ''}
              </dd>
            </div>
            <div>
              <dt>Property type</dt>
              <dd>{listing.type}</dd>
            </div>
            <div>
              <dt>Area</dt>
              <dd>{listing.areaSqFt.toLocaleString('en-IN')} sq ft</dd>
            </div>
            <div>
              <dt>Owner</dt>
              <dd>Sample owner</dd>
            </div>
          </dl>
          <div className="admin-review-actions">
            <button
              className="admin-primary-button"
              onClick={() => run('approve')}
            >
              Approve
            </button>
            <button
              className="admin-outline-button"
              onClick={() => run('request-edits')}
            >
              Request edits
            </button>
            <button
              className="admin-danger-button"
              onClick={() => run('reject')}
            >
              Reject
            </button>
            <button
              className="admin-danger-outline-button"
              onClick={() => run('pause')}
            >
              Pause
            </button>
            <button
              className="admin-danger-outline-button"
              onClick={() => run('remove')}
            >
              Remove
            </button>
          </div>
        </article>
      </div>
      {actions.toastElement}
      {actions.modal}
    </>
  );
}

function ReportsScreen() {
  const loadReports = useCallback(() => mockAdminService.getReports(), []);
  const resource = useAdminQuery(loadReports);
  const reports = resource.data ?? [];
  const session = readSession()!;
  const actions = useAdminAction();
  return (
    <>
      <PageHeading title="Reports" subtitle="Review sample user reports" />
      <AdminDataState
        loading={resource.loading}
        error={resource.error}
        empty={reports.length === 0}
        onRetry={() => void resource.reload()}
      >
        <DataTable
          headers={['Reason', 'Listing', 'Details', 'Status', 'Action']}
        >
          {reports.map((report) => (
            <tr key={report.id}>
              <td className="capitalize">{report.reason}</td>
              <td>
                <Link to={`/admin/moderation/${report.propertyId}`}>
                  {report.propertyId}
                </Link>
              </td>
              <td>{report.details}</td>
              <td>
                <span
                  className={`admin-status ${report.status === 'open' ? 'suspended' : 'active'}`}
                >
                  {report.status}
                </span>
              </td>
              <td>
                {report.status === 'open' && (
                  <button
                    className="admin-table-action"
                    onClick={() =>
                      actions.setPendingAction({
                        title: 'Resolve this report?',
                        description:
                          'Add a resolution note. The report action will be audited.',
                        confirmLabel: 'Resolve report',
                        requireReason: true,
                        action: (reason) =>
                          mockAdminService.resolveReport(
                            session.userId,
                            report.id,
                            reason,
                          ),
                      })
                    }
                  >
                    Resolve
                  </button>
                )}
              </td>
            </tr>
          ))}
        </DataTable>
      </AdminDataState>
      {actions.toastElement}
      {actions.modal}
    </>
  );
}

function TaxonomyScreen() {
  const loadTaxonomy = useCallback(() => mockAdminService.getTaxonomy(), []);
  const resource = useAdminQuery(loadTaxonomy);
  const items = resource.data ?? [];
  const session = readSession()!;
  const actions = useAdminAction();
  return (
    <>
      <PageHeading
        title="Taxonomy"
        subtitle="Manage sample cities, localities, property types and amenities"
      />
      <AdminDataState
        loading={resource.loading}
        error={resource.error}
        empty={items.length === 0}
        onRetry={() => void resource.reload()}
      >
        <DataTable headers={['Category', 'Name', 'Status', 'Action']}>
          {items.map((item) => (
            <tr key={item.id}>
              <td>{item.category}</td>
              <td>{item.label}</td>
              <td>
                <span
                  className={`admin-status ${item.status === 'active' ? 'active' : 'suspended'}`}
                >
                  {item.status}
                </span>
              </td>
              <td>
                <button
                  className="admin-table-action"
                  onClick={() =>
                    actions.setPendingAction({
                      title: `${item.status === 'active' ? 'Deactivate' : 'Activate'} ${item.label}?`,
                      description:
                        'The change will be recorded in the audit log.',
                      confirmLabel:
                        item.status === 'active' ? 'Deactivate' : 'Activate',
                      requireReason: true,
                      action: (reason) =>
                        mockAdminService.setTaxonomyStatus(
                          session.userId,
                          item.id,
                          item.status === 'active' ? 'inactive' : 'active',
                          reason,
                        ),
                    })
                  }
                >
                  {item.status === 'active' ? 'Deactivate' : 'Activate'}
                </button>
              </td>
            </tr>
          ))}
        </DataTable>
      </AdminDataState>
      {actions.toastElement}
      {actions.modal}
    </>
  );
}

function ContentScreen() {
  const loadContent = useCallback(() => mockAdminService.getContent(), []);
  const resource = useAdminQuery(loadContent);
  const items = resource.data ?? [];
  const session = readSession()!;
  const actions = useAdminAction();
  return (
    <>
      <PageHeading
        title="Content"
        subtitle="Manage sample homepage and help content"
      />
      <AdminDataState
        loading={resource.loading}
        error={resource.error}
        empty={items.length === 0}
        onRetry={() => void resource.reload()}
      >
        <DataTable headers={['Type', 'Title', 'Status', 'Updated', 'Action']}>
          {items.map((item) => (
            <tr key={item.id}>
              <td>{item.type}</td>
              <td>{item.title}</td>
              <td>
                <span
                  className={`admin-status ${item.status === 'published' ? 'active' : 'suspended'}`}
                >
                  {item.status}
                </span>
              </td>
              <td>{item.updatedAt}</td>
              <td>
                <button
                  className="admin-table-action"
                  onClick={() =>
                    actions.setPendingAction({
                      title: `${item.status === 'published' ? 'Move to draft' : 'Publish'} this content?`,
                      description:
                        'The content state change will be recorded in the audit log.',
                      confirmLabel:
                        item.status === 'published'
                          ? 'Move to draft'
                          : 'Publish content',
                      requireReason: false,
                      action: (reason) =>
                        mockAdminService.setContentStatus(
                          session.userId,
                          item.id,
                          item.status === 'published' ? 'draft' : 'published',
                          reason,
                        ),
                    })
                  }
                >
                  {item.status === 'published' ? 'Move to draft' : 'Publish'}
                </button>
              </td>
            </tr>
          ))}
        </DataTable>
      </AdminDataState>
      {actions.toastElement}
      {actions.modal}
    </>
  );
}

function AuditScreen() {
  const loadAudit = useCallback(() => mockAdminService.getAuditLog(), []);
  const resource = useAdminQuery(loadAudit);
  const events = resource.data ?? [];
  return (
    <>
      <PageHeading title="Audit log" subtitle="Recorded sample admin actions" />
      <AdminDataState
        loading={resource.loading}
        error={resource.error}
        empty={events.length === 0}
        onRetry={() => void resource.reload()}
      >
        <DataTable
          headers={['Action', 'Target', 'Actor', 'Reason', 'Timestamp']}
        >
          {events.map((event) => (
            <tr key={event.id}>
              <td>{event.action}</td>
              <td>{event.targetId}</td>
              <td>{event.actorId}</td>
              <td>{event.reason || '—'}</td>
              <td>{new Date(event.createdAt).toLocaleString('en-IN')}</td>
            </tr>
          ))}
        </DataTable>
      </AdminDataState>
    </>
  );
}

function AdminContentRoute({ page }: { page: string }) {
  const session = readSession()!;
  const activeItem = menu.find((item) => item.id === page);
  if (
    activeItem &&
    !activeItem.roles.some((role: string) => role === session.role)
  )
    return <Navigate to="/admin/dashboard" replace />;
  if (page === 'dashboard') return <DashboardScreen />;
  if (page === 'users') return <UsersScreen />;
  if (page === 'user-detail') return <UserDetailScreen />;
  if (page === 'moderation') return <ModerationScreen />;
  if (page === 'listing-detail') return <ListingReviewScreen />;
  if (page === 'reports') return <ReportsScreen />;
  if (page === 'taxonomy') return <TaxonomyScreen />;
  if (page === 'content') return <ContentScreen />;
  return <AuditScreen />;
}

function AdminShellRoute({ page }: { page: string }) {
  const session = readSession();
  if (!session) return <Navigate to="/admin/login" replace />;
  const active =
    page === 'user-detail'
      ? 'users'
      : page === 'listing-detail'
        ? 'moderation'
        : page;
  return (
    <AdminLayout active={active}>
      <AdminContentRoute page={page} />
    </AdminLayout>
  );
}

export function AdminApp() {
  return (
    <Routes>
      <Route
        path="/admin"
        element={
          <Navigate
            to={readSession() ? '/admin/dashboard' : '/admin/login'}
            replace
          />
        }
      />
      <Route
        path="/admin/login"
        element={
          readSession() ? (
            <Navigate to="/admin/dashboard" replace />
          ) : (
            <AdminLogin />
          )
        }
      />
      <Route
        path="/admin/dashboard"
        element={<AdminShellRoute page="dashboard" />}
      />
      <Route path="/admin/users" element={<AdminShellRoute page="users" />} />
      <Route
        path="/admin/users/:id"
        element={<AdminShellRoute page="user-detail" />}
      />
      <Route
        path="/admin/moderation"
        element={<AdminShellRoute page="moderation" />}
      />
      <Route
        path="/admin/moderation/:id"
        element={<AdminShellRoute page="listing-detail" />}
      />
      <Route
        path="/admin/reports"
        element={<AdminShellRoute page="reports" />}
      />
      <Route
        path="/admin/taxonomy"
        element={<AdminShellRoute page="taxonomy" />}
      />
      <Route
        path="/admin/content"
        element={<AdminShellRoute page="content" />}
      />
      <Route path="/admin/audit" element={<AdminShellRoute page="audit" />} />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}
