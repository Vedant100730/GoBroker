import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CalendarDays,
  Home,
  Search,
  Settings,
  Bookmark,
  MessageSquare,
} from 'lucide-react';
import {
  formatInr,
  mockEnquiryService,
  mockFavouriteService,
  mockPropertyService,
  mockVisitService,
  type Enquiry,
  type OwnerListing,
  type Property,
  type VisitRequest,
} from '@gobroker/shared';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  StatusPill,
} from '../../components/ui';
import { WorkspaceScreen } from './WorkspaceScreens';
import {
  clearDemoSession,
  getDemoSession,
  setDemoSession,
  type DashboardRole,
} from '../auth/demoSession';
import heroImageUrl from '../../../../../docs/design/assets/hero.png?url';

type DashboardKind = 'buyer' | 'owner';
type MenuEntry = { label: string; icon: typeof Home; destination: string };

const seekerMenu: MenuEntry[] = [
  { label: 'Overview', icon: Home, destination: 'overview' },
  {
    label: 'Saved properties',
    icon: Bookmark,
    destination: 'saved-properties',
  },
  { label: 'My enquiries', icon: MessageSquare, destination: 'my-enquiries' },
  {
    label: 'Visit requests',
    icon: CalendarDays,
    destination: 'visit-requests',
  },
  { label: 'Notifications', icon: Bell, destination: 'notifications' },
  {
    label: 'Account settings',
    icon: Settings,
    destination: 'account-settings',
  },
];
const ownerMenu: MenuEntry[] = [
  { label: 'Overview', icon: Home, destination: 'overview' },
  { label: 'My listings', icon: Bookmark, destination: 'my-listings' },
  {
    label: 'Enquiries received',
    icon: MessageSquare,
    destination: 'enquiries-received',
  },
  {
    label: 'Visit calendar',
    icon: CalendarDays,
    destination: 'visit-calendar',
  },
  { label: 'Notifications', icon: Bell, destination: 'notifications' },
  {
    label: 'Account settings',
    icon: Settings,
    destination: 'account-settings',
  },
];

export function DashboardRoute() {
  const { role = '' } = useParams();
  const session = getDemoSession();
  if (!session) return <Navigate to="/auth/login" replace />;
  if (!['buyer', 'tenant', 'owner', 'broker', 'builder'].includes(role))
    return <Navigate to={`/dashboard/${session.role}`} replace />;
  if (role !== session.role)
    return <Navigate to={`/dashboard/${session.role}`} replace />;
  return (
    <Dashboard
      kind={role === 'buyer' || role === 'tenant' ? 'buyer' : 'owner'}
    />
  );
}

function DashboardHeader({ role }: { role: DashboardRole }) {
  const navigate = useNavigate();
  const isListingRole =
    role === 'owner' || role === 'broker' || role === 'builder';
  const nextRole: DashboardRole = isListingRole ? 'buyer' : 'owner';
  const switchLabel = isListingRole
    ? 'Switch to Buyer / Tenant'
    : 'Switch to Owner';
  const switchRole = () => {
    const session = getDemoSession();
    if (session) setDemoSession(session.userId, nextRole);
    navigate(`/dashboard/${nextRole}`);
  };
  const logout = () => {
    clearDemoSession();
    navigate('/auth/login', { replace: true });
  };
  return (
    <header className="dashboard-header">
      <Link to="/" className="dashboard-wordmark">
        GoBroker
      </Link>
      <nav aria-label="Marketplace navigation">
        <Link to="/buy">Buy</Link>
        <Link to="/rent">Rent</Link>
        <Link to="/sell">Sell</Link>
      </nav>
      <div className="dashboard-actions">
        <Button variant="outline" onClick={switchRole}>
          {switchLabel}
        </Button>
        <Button variant="outline" onClick={logout}>
          Log out
        </Button>
      </div>
    </header>
  );
}

function DashboardSidebar({
  kind,
  role,
  active,
}: {
  kind: DashboardKind;
  role: DashboardRole;
  active: string;
}) {
  const menu = kind === 'owner' ? ownerMenu : seekerMenu;
  return (
    <aside
      className="dashboard-sidebar"
      aria-label={`${kind} dashboard navigation`}
    >
      <nav>
        {menu.map(({ label, icon: Icon, destination }) => (
          <Link
            key={destination}
            to={`/dashboard/${role}/${destination}`}
            className={active === destination ? 'is-active' : ''}
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

function StatCard({
  value,
  label,
  color,
}: {
  value: string | number;
  label: string;
  color: string;
}) {
  return (
    <Card className="dashboard-stat">
      <span className="dashboard-stat-bar" style={{ backgroundColor: color }} />
      <strong>{value}</strong>
      <span>{label}</span>
    </Card>
  );
}

function PropertyCard({ property }: { property: Property }) {
  const price =
    property.purpose === 'rent'
      ? `${formatInr(property.priceInr)} / month`
      : formatInr(property.priceInr);
  return (
    <article className="seeker-property-card">
      <img src={heroImageUrl} alt="Sample apartment exterior" />
      <div className="seeker-property-details">
        <strong>{price}</strong>
        <b>
          {property.bedrooms
            ? `${property.bedrooms} BHK apartment`
            : property.title}
        </b>
        <span>
          Sample locality{' '}
          {String.fromCharCode(65 + ((Number(property.id.slice(-1)) + 4) % 5))}
        </span>
        <span
          className={`dashboard-property-state ${property.status === 'sold' ? 'is-sold' : ''}`}
        >
          {property.status === 'sold' ? 'Sold' : 'Available'}
        </span>
      </div>
    </article>
  );
}

function SeekerDashboard() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [visits, setVisits] = useState<VisitRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const userId = getDemoSession()?.userId ?? 'user-buyer';
  const load = useCallback(
    (isActive: () => boolean = () => true) => {
      setLoading(true);
      setFailed(false);
      Promise.all([
        mockFavouriteService.list(userId),
        mockEnquiryService.listForUser(userId),
        mockVisitService.listForUser(userId),
      ])
        .then(([saved, enquiryItems, visitItems]) => {
          if (!isActive()) return;
          setProperties(saved.slice(0, 3));
          setEnquiries(enquiryItems.slice(0, 2));
          setVisits(visitItems);
        })
        .catch(() => {
          if (isActive()) setFailed(true);
        })
        .finally(() => {
          if (isActive()) setLoading(false);
        });
    },
    [userId],
  );
  useEffect(() => {
    let active = true;
    load(() => active);
    return () => {
      active = false;
    };
  }, [load]);
  const unread = useMemo(() => 4, []);
  return (
    <>
      <div className="dashboard-page-heading">
        <div>
          <h1>Welcome back</h1>
          <p>Your property search at a glance (sample data)</p>
        </div>
        <Link
          className="gb-button gb-button--primary"
          to={`/dashboard/${getDemoSession()?.role ?? 'buyer'}/search`}
        >
          <Search size={16} />
          Search properties
        </Link>
      </div>
      <div className="dashboard-stat-grid">
        <StatCard
          value={properties.length || 3}
          label="Saved properties"
          color="#155EEF"
        />
        <StatCard
          value={enquiries.length || 2}
          label="My enquiries"
          color="#7A5AF8"
        />
        <StatCard
          value={visits.length || 1}
          label="Visit requests"
          color="#12B886"
        />
        <StatCard value={unread} label="Unread notifications" color="#F79009" />
      </div>
      {loading ? (
        <Card>
          <LoadingState label="Loading your dashboard…" />
        </Card>
      ) : failed ? (
        <ErrorState title="We couldn’t load your dashboard" onRetry={load} />
      ) : (
        <>
          <section className="dashboard-section">
            <h2>Saved properties</h2>
            {properties.length ? (
              <div className="seeker-property-grid">
                {properties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            ) : (
              <Card>
                <EmptyState
                  title="No saved properties"
                  description="Save a property and it will appear here."
                  action={
                    <Button
                      onClick={() =>
                        window.location.assign(
                          '/dashboard/' +
                            (getDemoSession()?.role ?? 'buyer') +
                            '/search',
                        )
                      }
                    >
                      Search properties
                    </Button>
                  }
                />
              </Card>
            )}
          </section>
          <Card className="dashboard-enquiry-card">
            <h2>Enquiries and visits</h2>
            {enquiries.length ? (
              <div className="dashboard-enquiry-list">
                {enquiries.map((enquiry, index) => (
                  <div key={enquiry.id}>
                    <span>
                      <strong>
                        {index === 0
                          ? '2 BHK apartment, Sample locality A'
                          : '3 BHK apartment, Sample locality B'}
                      </strong>
                      <small>
                        {enquiry.status === 'visit-requested'
                          ? 'Visit time requested, waiting for the owner'
                          : 'The owner has replied to your enquiry'}
                      </small>
                    </span>
                    <span
                      className={`enquiry-badge ${enquiry.status === 'visit-requested' ? 'is-warning' : 'is-success'}`}
                    >
                      {enquiry.status === 'visit-requested'
                        ? 'Visit requested'
                        : 'Responded'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState title="No enquiries yet" />
            )}
          </Card>
        </>
      )}
    </>
  );
}

function OwnerDashboard() {
  const [listings, setListings] = useState<OwnerListing[]>([]);
  const [visit, setVisit] = useState<
    'requested' | 'accepted' | 'declined' | 'alternate'
  >('requested');
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const load = () => {
    setLoading(true);
    setFailed(false);
    mockPropertyService
      .getOwnerListings(getDemoSession()?.userId ?? 'user-owner')
      .then(setListings)
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);
  return (
    <>
      <div className="dashboard-page-heading">
        <div>
          <h1>Owner dashboard</h1>
          <p>Manage your listings and replies (sample data)</p>
        </div>
        <Link
          className="gb-button gb-button--primary"
          to="/dashboard/owner/post-property"
        >
          + Post Property
        </Link>
      </div>
      <div className="dashboard-stat-grid">
        <StatCard value="2" label="Active listings" color="#12B886" />
        <StatCard value="148" label="Total views" color="#155EEF" />
        <StatCard value="3" label="New enquiries" color="#7A5AF8" />
        <StatCard value="1" label="Visit requests" color="#F79009" />
      </div>
      <Card className="owner-listings-card" title="My listings">
        {loading ? (
          <LoadingState label="Loading listings…" />
        ) : failed ? (
          <ErrorState title="We couldn’t load your listings" onRetry={load} />
        ) : (
          <div className="owner-listings">
            {listings.map((listing) => (
              <div className="owner-listing-row" key={listing.id}>
                <img src={heroImageUrl} alt="" />
                <div className="owner-listing-copy">
                  <strong>{listing.title}</strong>
                  <span>
                    {listing.rejectionReason ??
                      `${listing.locality}  •  ${listing.views ? `${listing.views} views  •  ` : ''}${listing.enquiryCount ? `${listing.enquiryCount} ${listing.enquiryCount === 1 ? 'enquiry' : 'enquiries'}` : listing.status === 'pending-review' ? 'Submitted for moderation' : ''}`}
                  </span>
                </div>
                <StatusPill status={listing.status} />
                <Link to={`/dashboard/owner/edit/${listing.id}`}>Edit</Link>
              </div>
            ))}
          </div>
        )}
      </Card>
      <Card className="visit-answer-card" title="Visit request to answer">
        {visit === 'requested' ? (
          <>
            <p>
              2 BHK apartment, Sample locality A&nbsp; • &nbsp;Saturday, 11:00
              AM
            </p>
            <div className="visit-actions">
              <Button onClick={() => setVisit('accepted')}>Accept</Button>
              <Button variant="outline" onClick={() => setVisit('alternate')}>
                Propose new time
              </Button>
              <Button variant="outline" onClick={() => setVisit('declined')}>
                Decline
              </Button>
            </div>
          </>
        ) : (
          <div className="visit-result">
            <span>
              {visit === 'accepted'
                ? 'Visit request accepted'
                : visit === 'declined'
                  ? 'Visit request declined'
                  : 'Alternate time proposed'}{' '}
              (sample state)
            </span>
            <Button variant="subtle" onClick={() => setVisit('requested')}>
              Undo
            </Button>
          </div>
        )}
      </Card>
    </>
  );
}

function ComingSoon({
  kind,
  role,
  page,
}: {
  kind: DashboardKind;
  role: DashboardRole;
  page: string;
}) {
  const menu = kind === 'owner' ? ownerMenu : seekerMenu;
  const label =
    menu.find((entry) => entry.destination === page)?.label ??
    {
      search: 'Search properties',
      'post-property': 'Post Property',
      edit: 'Edit listing',
    }[page] ??
    'This page';
  return (
    <Card className="coming-soon-card">
      <div className="coming-soon-icon">
        <CalendarDays size={23} />
      </div>
      <span className="sample-badge">Coming soon</span>
      <h1>{label}</h1>
      <p>
        This dashboard section is planned. Its screen will be added in a later
        phase.
      </p>
      <Link
        className="gb-button gb-button--outline"
        to={`/dashboard/${role}/overview`}
      >
        Back to overview
        <ArrowRight size={16} />
      </Link>
    </Card>
  );
}

function Dashboard({ kind }: { kind: DashboardKind }) {
  const location = useLocation();
  const pieces = location.pathname.split('/').filter(Boolean);
  const page = pieces[2] ?? 'overview';
  const session = getDemoSession();
  if (!session) return <Navigate to="/auth/login" replace />;
  if (
    kind === 'owner' &&
    (session.role === 'buyer' || session.role === 'tenant')
  )
    return <Navigate to={`/dashboard/${session.role}`} replace />;
  const menu = kind === 'owner' ? ownerMenu : seekerMenu;
  const active = menu.some((entry) => entry.destination === page);
  return (
    <div className="dashboard-shell">
      <DashboardHeader role={session.role} />
      <div className="dashboard-body">
        <DashboardSidebar
          kind={kind}
          role={session.role}
          active={active ? page : ''}
        />
        <main className="dashboard-main">
          {page === 'overview' ? (
            kind === 'owner' ? (
              <OwnerDashboard />
            ) : (
              <SeekerDashboard />
            )
          ) : page === 'search' ? (
            <Navigate to="/search" replace />
          ) : [
              'post-property',
              'my-listings',
              'enquiries-received',
              'my-enquiries',
              'visit-calendar',
              'visit-requests',
              'saved-properties',
              'notifications',
            ].includes(page) ? (
            <WorkspaceScreen role={session.role} page={page} />
          ) : (
            <ComingSoon kind={kind} role={session.role} page={page} />
          )}
        </main>
      </div>
    </div>
  );
}
