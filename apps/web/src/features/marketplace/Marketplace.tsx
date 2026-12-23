import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from 'react';
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import {
  ArrowDownWideNarrow,
  ArrowRight,
  BedDouble,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Compass,
  Expand,
  Flag,
  Heart,
  MapPin,
  Maximize2,
  Menu,
  Search,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  formatInr,
  mockEnquiryService,
  mockFavouriteService,
  mockPropertyReportService,
  mockPropertyService,
  mockVisitService,
  propertySearchSchema,
  type Property,
  type PropertyPurpose,
  type PropertySearchInput,
  type PropertyType,
} from '@gobroker/shared';
import {
  Button,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  StatusPill,
} from '../../components/ui';
import { getDemoSession } from '../auth/demoSession';
import heroImageUrl from '../../../../../docs/design/assets/hero.png?url';
import logoMarkUrl from '../../../../../docs/design/assets/logo-mark.svg?url';
import './marketplace.css';

const pageSize = 6;
const amenities = ['Parking', 'Balcony', 'Lift', 'Gym'];
const purposeText: Record<PropertyPurpose, string> = {
  buy: 'Buy',
  rent: 'Rent',
};
const typeText: Record<PropertyType, string> = {
  apartment: 'Apartment / flat',
  'house-villa': 'House / villa',
  plot: 'Plot / land',
};

function useSearchNavigation() {
  const navigate = useNavigate();
  return (purpose?: PropertyPurpose, location = '') => {
    const params = new URLSearchParams();
    if (purpose) params.set('purpose', purpose);
    if (location.trim()) params.set('location', location.trim());
    navigate(`/search${params.size ? `?${params}` : ''}`);
  };
}

function HomeSearch() {
  const [location, setLocation] = useState('');
  const [purpose, setPurpose] = useState<PropertyPurpose>('buy');
  const search = useSearchNavigation();
  const submit = (event: FormEvent) => {
    event.preventDefault();
    search(purpose, location);
  };
  return (
    <form className="market-home-search" onSubmit={submit}>
      <div className="market-purpose-toggle" aria-label="Property purpose">
        {(['buy', 'rent'] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={purpose === value}
            className={purpose === value ? 'is-active' : ''}
            onClick={() => setPurpose(value)}
          >
            {purposeText[value]}
          </button>
        ))}
      </div>
      <label className="market-home-location">
        <MapPin size={19} aria-hidden="true" />
        <input
          aria-label="City, locality or landmark"
          placeholder="Enter city, locality or landmark"
          value={location}
          onChange={(event) => setLocation(event.target.value)}
        />
        <Button type="submit">
          <Search size={17} aria-hidden="true" />
          Search properties
        </Button>
      </label>
      <span className="market-search-hint">
        Try Bengaluru, Whitefield or Powai
      </span>
    </form>
  );
}

function PropertyCard({
  property,
  compact = false,
}: {
  property: Property;
  compact?: boolean;
}) {
  return (
    <article className={`market-property-card ${compact ? 'is-compact' : ''}`}>
      <Link
        to={`/properties/${property.id}`}
        className="market-property-photo"
        aria-label={`View ${property.title}`}
      >
        <img
          src={heroImageUrl}
          alt="Sample apartment exterior"
          loading="lazy"
        />
        <span className="market-photo-count">
          <Building2 size={14} />
          {property.photoCount} photos
        </span>
        <span className="market-purpose-tag">
          For {property.purpose === 'buy' ? 'sale' : 'rent'}
        </span>
      </Link>
      <div className="market-property-copy">
        <div className="market-price-row">
          <strong>{formatInr(property.priceInr)}</strong>
          {property.purpose === 'rent' && <span>/ month</span>}
          <StatusPill status={property.status} />
        </div>
        <Link
          className="market-property-title"
          to={`/properties/${property.id}`}
        >
          {property.title}
        </Link>
        <span className="market-property-place">
          <MapPin size={14} />
          {property.locality}, {property.city}
        </span>
        <div className="market-property-facts">
          <span>{typeText[property.type]}</span>
          {property.bedrooms !== undefined && (
            <span>
              <BedDouble size={15} />
              {property.bedrooms} BHK
            </span>
          )}
          <span>
            <Maximize2 size={14} />
            {property.areaSqFt.toLocaleString('en-IN')} sq ft
          </span>
        </div>
        {!compact && (
          <div className="market-property-meta">
            {property.furnishing && (
              <span>{property.furnishing.replace('-', ' ')}</span>
            )}
            <span>
              <Clock3 size={14} />
              {property.postedDaysAgo === 0
                ? 'Today'
                : `${property.postedDaysAgo} days ago`}
            </span>
          </div>
        )}
      </div>
    </article>
  );
}

function MarketplaceHome() {
  const [featured, setFeatured] = useState<Property[]>([]);
  const [status, setStatus] = useState<
    'loading' | 'ready' | 'error' | 'offline'
  >('loading');
  const [error, setError] = useState('');
  const load = useCallback(() => {
    setStatus('loading');
    setError('');
    void mockPropertyService
      .getFeatured()
      .then((items) => {
        setFeatured(items);
        setStatus('ready');
      })
      .catch((cause: unknown) => {
        const message =
          cause instanceof Error ? cause.message : 'Please try again.';
        setError(message);
        setStatus(/offline/i.test(message) ? 'offline' : 'error');
      });
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  const localities = [
    ...new Map(
      featured.map((item) => [
        `${item.locality}, ${item.city}`,
        { locality: item.locality, city: item.city },
      ]),
    ).values(),
  ].slice(0, 6);
  return (
    <>
      <main className="market-home">
        <section className="market-home-hero">
          <div className="market-home-inner">
            <span className="market-eyebrow">
              <Compass size={15} />A simpler way to find your next home
            </span>
            <h1>
              Find a place
              <br />
              to call home.
            </h1>
            <p>Explore sample homes for sale and rent in one simple search.</p>
            <HomeSearch />
            <div className="market-home-proof">
              <span>
                <ShieldCheck size={16} />
                Direct owner listings
              </span>
              <span>
                <CircleDollarSign size={16} />
                Clear property details
              </span>
              <span>
                <ArrowDownWideNarrow size={16} />
                Search your way
              </span>
            </div>
          </div>
        </section>
        <section className="market-section market-home-listings">
          <div className="market-section-heading">
            <div>
              <span className="market-eyebrow">SAMPLE DATA</span>
              <h2>Places to explore</h2>
              <p>Browse a few sample listings to get started.</p>
            </div>
            <Link className="market-text-link" to="/search">
              View all properties <ArrowRight size={16} />
            </Link>
          </div>
          {status === 'loading' && (
            <LoadingState label="Loading sample properties" />
          )}
          {status === 'error' && (
            <ErrorState description={error} onRetry={load} />
          )}
          {status === 'offline' && (
            <ErrorState
              title="You’re offline"
              description="Check your connection and retry loading sample properties."
              onRetry={load}
            />
          )}
          {status === 'ready' &&
            (featured.length ? (
              <div className="market-property-grid">
                {featured.slice(0, 3).map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No properties to show"
                description="Try again later to see sample listings."
              />
            ))}
        </section>
        {localities.length > 0 && (
          <section className="market-localities">
            <div className="market-section market-localities-inner">
              <div>
                <span className="market-eyebrow">EXPLORE BY LOCATION</span>
                <h2>Popular sample localities</h2>
              </div>
              <div className="market-locality-list">
                {localities.map((place) => (
                  <Link
                    key={place.locality}
                    to={`/search?location=${encodeURIComponent(place.locality)}`}
                  >
                    <MapPin size={17} />
                    <span>
                      <strong>{place.locality}</strong>
                      <small>{place.city}</small>
                    </span>
                    <ArrowRight size={15} />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
        <Footer />
      </main>
    </>
  );
}

function Footer() {
  return (
    <footer className="market-footer">
      <div>
        <Link to="/" className="market-footer-brand">
          GoBroker
        </Link>
        <span>Find. Connect. Move.</span>
      </div>
      <nav aria-label="Footer">
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
        <a href="#help">Help / FAQs</a>
        <a href="#terms">Terms</a>
        <a href="#privacy">Privacy</a>
        <a href="#listing-policy">Listing Policy</a>
        <a href="#grievance">Grievance</a>
      </nav>
      <small>Sample data for design review</small>
    </footer>
  );
}

function readQueryParams(params: URLSearchParams): PropertySearchInput {
  const numberParam = (key: string) => {
    const value = params.get(key);
    if (!value) return undefined;
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 ? number : undefined;
  };
  const bedrooms = numberParam('bedrooms');
  const purpose = params.get('purpose');
  const type = params.get('type');
  const furnishing = params.get('furnishing');
  return {
    location: params.get('location')?.trim() || undefined,
    purpose: purpose === 'buy' || purpose === 'rent' ? purpose : undefined,
    type:
      type === 'apartment' || type === 'house-villa' || type === 'plot'
        ? type
        : undefined,
    minPrice: numberParam('minPrice'),
    maxPrice: numberParam('maxPrice'),
    bedrooms: bedrooms && bedrooms > 0 ? bedrooms : undefined,
    furnishing:
      furnishing === 'unfurnished' ||
      furnishing === 'semi-furnished' ||
      furnishing === 'fully-furnished'
        ? furnishing
        : undefined,
    minAreaSqFt: numberParam('minAreaSqFt'),
    maxAreaSqFt: numberParam('maxAreaSqFt'),
    amenities: params.getAll('amenity'),
  };
}
function parsePositiveInt(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function MarketplaceResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => readQueryParams(searchParams), [searchParams]);
  const page = parsePositiveInt(searchParams.get('page'), 1);
  const sort = searchParams.get('sort') ?? 'newest';
  const [draft, setDraft] = useState<PropertySearchInput>(filters);
  const [properties, setProperties] = useState<Property[]>([]);
  const [status, setStatus] = useState<
    'loading' | 'ready' | 'error' | 'offline'
  >('loading');
  const [error, setError] = useState('');
  const [validationError, setValidationError] = useState('');
  useEffect(() => {
    setDraft(filters);
  }, [filters]);
  const load = useCallback(() => {
    setStatus('loading');
    setError('');
    void mockPropertyService
      .search(filters)
      .then((items) => {
        setProperties(items);
        setStatus('ready');
      })
      .catch((cause: unknown) => {
        const message =
          cause instanceof Error ? cause.message : 'Please try again.';
        setError(message);
        setStatus(/offline/i.test(message) ? 'offline' : 'error');
      });
  }, [filters]);
  useEffect(() => {
    load();
  }, [load]);
  const updateParams = (next: PropertySearchInput, resetPage = true) => {
    const params = new URLSearchParams();
    Object.entries(next).forEach(([key, value]) => {
      if (Array.isArray(value))
        value.forEach((item) => params.append('amenity', item));
      else if (value !== undefined && value !== '')
        params.set(key, String(value));
    });
    if (!resetPage && searchParams.has('page'))
      params.set('page', searchParams.get('page')!);
    if (searchParams.has('sort')) params.set('sort', searchParams.get('sort')!);
    setSearchParams(params);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = propertySearchSchema.safeParse(draft);
    if (!parsed.success) {
      setValidationError(
        parsed.error.issues[0]?.message ?? 'Check your filters.',
      );
      return;
    }
    setValidationError('');
    updateParams(parsed.data);
  };
  const clear = () => {
    setDraft({});
    setValidationError('');
    setSearchParams(new URLSearchParams());
  };
  const sorted = useMemo(
    () =>
      [...properties].sort((a, b) =>
        sort === 'price-low'
          ? a.priceInr - b.priceInr
          : sort === 'price-high'
            ? b.priceInr - a.priceInr
            : a.postedDaysAgo - b.postedDaysAgo,
      ),
    [properties, sort],
  );
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paged = sorted.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const setPage = (value: number) => {
    const params = new URLSearchParams(searchParams);
    if (value === 1) params.delete('page');
    else params.set('page', String(value));
    setSearchParams(params);
  };
  const setSort = (value: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('sort', value);
    params.delete('page');
    setSearchParams(params);
  };
  return (
    <main className="market-results-page">
      <div className="market-results-heading">
        <div>
          <span className="market-eyebrow">SAMPLE DATA</span>
          <h1>
            {filters.purpose
              ? `Properties to ${filters.purpose}`
              : 'Find a property'}
          </h1>
          <p>
            {filters.location
              ? `Showing sample matches near ${filters.location}`
              : 'Browse sample listings and refine your search.'}
          </p>
        </div>
        <span className="market-results-sample">For design review</span>
      </div>
      <div className="market-results-layout">
        <aside className="market-filter-card">
          <div className="market-filter-heading">
            <h2>
              <SlidersHorizontal size={18} />
              Filters
            </h2>
            <button type="button" onClick={clear}>
              Clear all
            </button>
          </div>
          <form className="market-filter-form" onSubmit={submit}>
            <label className="market-label" htmlFor="filter-location">
              Location
            </label>
            <input
              id="filter-location"
              className="market-control"
              placeholder="City or locality"
              value={draft.location ?? ''}
              onChange={(event) =>
                setDraft({ ...draft, location: event.target.value })
              }
            />
            <label className="market-label" htmlFor="filter-purpose">
              Purpose
            </label>
            <select
              id="filter-purpose"
              className="market-control"
              value={draft.purpose ?? ''}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  purpose: event.target.value
                    ? (event.target.value as PropertyPurpose)
                    : undefined,
                })
              }
            >
              <option value="">Buy or rent</option>
              <option value="buy">Buy</option>
              <option value="rent">Rent</option>
            </select>
            <label className="market-label" htmlFor="filter-type">
              Property type
            </label>
            <select
              id="filter-type"
              className="market-control"
              value={draft.type ?? ''}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  type: event.target.value
                    ? (event.target.value as PropertyType)
                    : undefined,
                })
              }
            >
              <option value="">Any type</option>
              {Object.entries(typeText).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <fieldset className="market-filter-fieldset">
              <legend>Price range (₹)</legend>
              <div className="market-range-row">
                <input
                  className="market-control"
                  aria-label="Minimum price in rupees"
                  inputMode="numeric"
                  placeholder="Min"
                  value={draft.minPrice ?? ''}
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      minPrice: event.target.value
                        ? Number(event.target.value.replace(/\D/g, ''))
                        : undefined,
                    })
                  }
                />
                <span>to</span>
                <input
                  className="market-control"
                  aria-label="Maximum price in rupees"
                  inputMode="numeric"
                  placeholder="Max"
                  value={draft.maxPrice ?? ''}
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      maxPrice: event.target.value
                        ? Number(event.target.value.replace(/\D/g, ''))
                        : undefined,
                    })
                  }
                />
              </div>
            </fieldset>
            <label className="market-label" htmlFor="filter-bedrooms">
              Bedrooms
            </label>
            <select
              id="filter-bedrooms"
              className="market-control"
              value={draft.bedrooms ?? ''}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  bedrooms: event.target.value
                    ? Number(event.target.value)
                    : undefined,
                })
              }
            >
              <option value="">Any BHK</option>
              {[1, 2, 3, 4].map((value) => (
                <option key={value} value={value}>
                  {value} BHK
                </option>
              ))}
            </select>
            <label className="market-label" htmlFor="filter-furnishing">
              Furnishing
            </label>
            <select
              id="filter-furnishing"
              className="market-control"
              value={draft.furnishing ?? ''}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  furnishing: event.target.value
                    ? (event.target.value as PropertySearchInput['furnishing'])
                    : undefined,
                })
              }
            >
              <option value="">Any furnishing</option>
              <option value="unfurnished">Unfurnished</option>
              <option value="semi-furnished">Semi-furnished</option>
              <option value="fully-furnished">Fully furnished</option>
            </select>
            <fieldset className="market-filter-fieldset">
              <legend>Area (sq ft)</legend>
              <div className="market-range-row">
                <input
                  className="market-control"
                  aria-label="Minimum area in square feet"
                  inputMode="numeric"
                  placeholder="Min"
                  value={draft.minAreaSqFt ?? ''}
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      minAreaSqFt: event.target.value
                        ? Number(event.target.value)
                        : undefined,
                    })
                  }
                />
                <span>to</span>
                <input
                  className="market-control"
                  aria-label="Maximum area in square feet"
                  inputMode="numeric"
                  placeholder="Max"
                  value={draft.maxAreaSqFt ?? ''}
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      maxAreaSqFt: event.target.value
                        ? Number(event.target.value)
                        : undefined,
                    })
                  }
                />
              </div>
            </fieldset>
            <fieldset className="market-filter-fieldset">
              <legend>Amenities</legend>
              {amenities.map((amenity) => (
                <label className="market-check" key={amenity}>
                  <input
                    type="checkbox"
                    checked={draft.amenities?.includes(amenity) ?? false}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        amenities: event.target.checked
                          ? [...(draft.amenities ?? []), amenity]
                          : (draft.amenities ?? []).filter(
                              (item) => item !== amenity,
                            ),
                      })
                    }
                  />
                  {amenity}
                </label>
              ))}
            </fieldset>
            {validationError && (
              <p className="market-validation" role="alert">
                {validationError}
              </p>
            )}
            <Button type="submit" className="market-apply-button">
              <SlidersHorizontal size={17} />
              Apply filters
            </Button>
          </form>
        </aside>
        <section className="market-results-content" aria-live="polite">
          <div className="market-results-toolbar">
            <div>
              <h2>Search results</h2>
              {status === 'ready' && (
                <span>
                  {sorted.length} sample{' '}
                  {sorted.length === 1 ? 'property' : 'properties'} found
                </span>
              )}
            </div>
            <label>
              Sort by
              <select
                aria-label="Sort results"
                className="market-control"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <option value="newest">Newest</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
              </select>
            </label>
          </div>
          {status === 'loading' && <LoadingState label="Loading properties" />}
          {status === 'error' && (
            <ErrorState description={error} onRetry={load} />
          )}
          {status === 'offline' && (
            <ErrorState
              title="You’re offline"
              description="Check your connection and retry this search."
              onRetry={load}
            />
          )}
          {status === 'ready' &&
            (sorted.length ? (
              <>
                <div className="market-results-grid">
                  {paged.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>
                <nav
                  className="market-pagination"
                  aria-label="Search results pages"
                >
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setPage(currentPage - 1)}
                  >
                    <ChevronLeft size={17} />
                    Previous
                  </button>
                  <span>
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage(currentPage + 1)}
                  >
                    Next
                    <ChevronRight size={17} />
                  </button>
                </nav>
              </>
            ) : (
              <EmptyState
                title="No properties match these filters"
                description="Try broadening your search or clearing some filters."
                action={
                  <Button variant="outline" onClick={clear}>
                    Clear filters
                  </Button>
                }
              />
            ))}
        </section>
      </div>
      <Footer />
    </main>
  );
}

function PropertyDetail({ id }: { id: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [property, setProperty] = useState<Property | null>(null);
  const [status, setStatus] = useState<
    'loading' | 'ready' | 'error' | 'offline'
  >('loading');
  const [error, setError] = useState('');
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [savedLoaded, setSavedLoaded] = useState(false);
  const [message, setMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [dialog, setDialog] = useState<'enquiry' | 'visit' | 'report' | null>(
    null,
  );
  const [visitDate, setVisitDate] = useState('');
  const [reportReason, setReportReason] = useState('');
  const load = useCallback(() => {
    setStatus('loading');
    setError('');
    void mockPropertyService
      .getById(id)
      .then((item) => {
        setProperty(item ?? null);
        setStatus('ready');
      })
      .catch((cause: unknown) => {
        const text =
          cause instanceof Error ? cause.message : 'Please try again.';
        setError(text);
        setStatus(/offline/i.test(text) ? 'offline' : 'error');
      });
  }, [id]);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    const session = getDemoSession();
    if (!session) {
      setSaved(false);
      setSavedLoaded(true);
      return;
    }
    setSavedLoaded(false);
    void mockFavouriteService
      .list(session.userId)
      .then((items) => setSaved(items.some((item) => item.id === id)))
      .catch(() => setSaved(false))
      .finally(() => setSavedLoaded(true));
  }, [id]);
  const authRequired = () =>
    navigate('/auth/login', { state: { returnTo: location.pathname } });
  const toggleSave = async () => {
    const session = getDemoSession();
    if (!session) {
      authRequired();
      return;
    }
    setBusy(true);
    try {
      const next = await mockFavouriteService.toggle(session.userId, id);
      setSaved(next);
      setNotice(
        next
          ? 'Saved to your sample properties.'
          : 'Removed from saved properties.',
      );
    } catch (cause) {
      setNotice(cause instanceof Error ? cause.message : 'Please retry.');
    } finally {
      setBusy(false);
    }
  };
  const submitDialog = async (event: FormEvent) => {
    event.preventDefault();
    const session = getDemoSession();
    if (!session) {
      setDialog(null);
      authRequired();
      return;
    }
    setBusy(true);
    setNotice('');
    try {
      if (dialog === 'enquiry') {
        await mockEnquiryService.create({
          propertyId: id,
          seekerId: session.userId,
          ownerId: 'user-owner',
          message,
        });
        setNotice('Your sample enquiry has been sent.');
      }
      if (dialog === 'visit') {
        await mockVisitService.requestVisit({
          propertyId: id,
          seekerId: session.userId,
          ownerId: 'user-owner',
          requestedSlots: [new Date(`${visitDate}T10:00:00`).toISOString()],
        });
        setNotice(
          'Visit requested. It is not confirmed until the owner accepts.',
        );
      }
      if (dialog === 'report') {
        if (!reportReason) throw new Error('Choose a reason to continue.');
        await mockPropertyReportService.create({
          propertyId: id,
          reporterId: session.userId,
          reason: reportReason,
          details: reportReason,
        });
        setNotice('Your sample report has been recorded for review.');
      }
      setDialog(null);
    } catch (cause) {
      setNotice(cause instanceof Error ? cause.message : 'Please retry.');
    } finally {
      setBusy(false);
    }
  };
  const share = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href);
      setNotice('Property link copied.');
    } catch {
      setNotice('Copy this property URL from your browser address bar.');
    }
  };
  if (status === 'loading')
    return (
      <main className="market-detail-page">
        <LoadingState label="Loading property details" />
      </main>
    );
  if (status === 'error' || status === 'offline')
    return (
      <main className="market-detail-page">
        {status === 'offline' ? (
          <ErrorState
            title="You’re offline"
            description="Check your connection and retry this property."
            onRetry={load}
          />
        ) : (
          <ErrorState description={error} onRetry={load} />
        )}
      </main>
    );
  if (!property)
    return (
      <main className="market-detail-page">
        <EmptyState
          title="Property not found"
          description="This sample property may be unavailable."
          action={
            <Link className="gb-button gb-button--outline" to="/search">
              Back to search
            </Link>
          }
        />
      </main>
    );
  const availableAmenities = property.amenities ?? [];
  return (
    <main className="market-detail-page">
      <nav className="market-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={14} />
        <Link
          to={`/search${property.purpose ? `?purpose=${property.purpose}` : ''}`}
        >
          Search results
        </Link>
        <ChevronRight size={14} />
        <span>{property.locality}</span>
      </nav>
      <div className="market-detail-title">
        <div>
          <span className="market-eyebrow">SAMPLE LISTING</span>
          <h1>{property.title}</h1>
          <p>
            <MapPin size={16} />
            {property.locality}, {property.city}
          </p>
        </div>
        <div className="market-detail-actions">
          <Button
            variant="outline"
            disabled={busy || !savedLoaded}
            onClick={toggleSave}
          >
            <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
            {saved ? 'Saved' : 'Save'}
          </Button>
          <Button variant="outline" onClick={share}>
            <Share2 size={17} />
            Share
          </Button>
          <Button variant="subtle" onClick={() => setDialog('report')}>
            <Flag size={17} />
            Report
          </Button>
        </div>
      </div>
      <section className="market-gallery" aria-label="Property photos">
        <button
          type="button"
          className="market-gallery-main"
          onClick={() => setGalleryOpen(true)}
          aria-label="Open property photos"
        >
          <img src={heroImageUrl} alt={`Sample photo for ${property.title}`} />
          <span>
            <Expand size={16} />
            View photos
          </span>
        </button>
        <div className="market-gallery-side">
          {[1, 2].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setGalleryOpen(true)}
              aria-label={`Open sample photo ${n + 1}`}
            >
              <img src={heroImageUrl} alt="Sample property view" />
            </button>
          ))}
          <button
            type="button"
            className="market-gallery-more"
            onClick={() => setGalleryOpen(true)}
          >
            <img src={heroImageUrl} alt="Sample property view" />
            <span>+{Math.max(0, property.photoCount - 3)} more photos</span>
          </button>
        </div>
      </section>
      <div className="market-detail-layout">
        <div className="market-detail-main">
          <section className="market-detail-card">
            <div className="market-detail-price">
              <div>
                <strong>{formatInr(property.priceInr)}</strong>
                {property.purpose === 'rent' && <span>/ month</span>}
              </div>
              <StatusPill status={property.status} />
            </div>
            <div className="market-attribute-grid">
              {property.bedrooms !== undefined && (
                <div>
                  <BedDouble />
                  <span>
                    <strong>{property.bedrooms} BHK</strong>
                    <small>Bedrooms</small>
                  </span>
                </div>
              )}
              <div>
                <Maximize2 />
                <span>
                  <strong>
                    {property.areaSqFt.toLocaleString('en-IN')} sq ft
                  </strong>
                  <small>Area</small>
                </span>
              </div>
              <div>
                <Building2 />
                <span>
                  <strong>{typeText[property.type]}</strong>
                  <small>Property type</small>
                </span>
              </div>
              {property.furnishing && (
                <div>
                  <Building2 />
                  <span>
                    <strong>{property.furnishing.replace('-', ' ')}</strong>
                    <small>Furnishing</small>
                  </span>
                </div>
              )}
            </div>
          </section>
          <section className="market-detail-card">
            <h2>About this property</h2>
            <p>
              {property.title} in {property.locality}, {property.city}. Review
              the listed details and contact the owner through GoBroker to learn
              more.
            </p>
            <div className="market-detail-facts">
              <span>
                Listed{' '}
                {property.postedDaysAgo === 0
                  ? 'today'
                  : `${property.postedDaysAgo} days ago`}
              </span>
              <span>{property.photoCount} sample photos</span>
              <span>Approximate locality only</span>
            </div>
          </section>
          <section className="market-detail-card">
            <h2>Amenities</h2>
            {availableAmenities.length ? (
              <ul className="market-amenities">
                {availableAmenities.map((amenity) => (
                  <li key={amenity}>
                    <Check size={16} />
                    {amenity}
                  </li>
                ))}
              </ul>
            ) : (
              <p>There are no amenities listed for this sample property.</p>
            )}
          </section>
          <section className="market-detail-card market-owner-card">
            <span className="market-owner-avatar">DO</span>
            <div>
              <h2>Demo Owner</h2>
              <p>Sample listing owner</p>
            </div>
            <Button variant="outline" onClick={() => setDialog('enquiry')}>
              Contact owner
            </Button>
          </section>
        </div>
        <aside className="market-contact-card">
          <span className="market-eyebrow">INTERESTED?</span>
          <h2>Ask about this property</h2>
          <p>
            Send a sample enquiry or request a visit. Your request stays pending
            until the owner responds.
          </p>
          <Button onClick={() => setDialog('enquiry')}>Send enquiry</Button>
          <Button variant="outline" onClick={() => setDialog('visit')}>
            Request a visit
          </Button>
          <small>No phone number is shown on this sample page.</small>
        </aside>
      </div>
      <Footer />
      {notice && (
        <div className="market-toast" role="status">
          {notice}
          <button aria-label="Dismiss message" onClick={() => setNotice('')}>
            <X size={15} />
          </button>
        </div>
      )}
      {galleryOpen && (
        <div
          className="market-gallery-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Sample property photos"
        >
          <button
            className="market-gallery-close"
            aria-label="Close photos"
            onClick={() => setGalleryOpen(false)}
          >
            <X size={22} />
          </button>
          <img src={heroImageUrl} alt={`Sample photo for ${property.title}`} />
          <span>Sample property photo · 1 of {property.photoCount}</span>
        </div>
      )}
      {dialog && (
        <div
          className="market-modal-backdrop"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setDialog(null);
          }}
        >
          <section
            className="market-action-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="market-dialog-title"
          >
            <button
              className="market-modal-close"
              aria-label="Close dialog"
              onClick={() => setDialog(null)}
            >
              <X size={19} />
            </button>
            <h2 id="market-dialog-title">
              {dialog === 'enquiry'
                ? 'Send an enquiry'
                : dialog === 'visit'
                  ? 'Request a visit'
                  : 'Report this property'}
            </h2>
            <p>This is a sample action for design review.</p>
            <form onSubmit={submitDialog}>
              {dialog === 'enquiry' && (
                <label className="market-label">
                  Your message
                  <textarea
                    required
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="I’d like to know more about this property."
                    rows={4}
                  />
                </label>
              )}
              {dialog === 'visit' && (
                <Input
                  label="Preferred visit date"
                  type="date"
                  required
                  value={visitDate}
                  onChange={(event) => setVisitDate(event.target.value)}
                  min={new Date().toISOString().slice(0, 10)}
                />
              )}
              {dialog === 'report' && (
                <label className="market-label" htmlFor="report-reason">
                  Reason
                  <select
                    id="report-reason"
                    className="market-control"
                    required
                    value={reportReason}
                    onChange={(event) => setReportReason(event.target.value)}
                  >
                    <option value="">Choose a reason</option>
                    <option>Fake listing</option>
                    <option>Duplicate listing</option>
                    <option>Incorrect details</option>
                    <option>Suspected scam</option>
                    <option>Abusive content</option>
                    <option>Other</option>
                  </select>
                </label>
              )}
              <div className="market-modal-actions">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialog(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" loading={busy}>
                  {dialog === 'enquiry'
                    ? 'Send enquiry'
                    : dialog === 'visit'
                      ? 'Request visit'
                      : 'Submit report'}
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

export function PropertyRoute() {
  const location = useLocation();
  const id = location.pathname.split('/').at(-1) ?? '';
  return <PropertyDetail id={id} />;
}

export function SearchRoute() {
  return <MarketplaceResults />;
}
export function HomeRoute() {
  return <MarketplaceHome />;
}

export function PurposeRoute({ purpose }: { purpose: PropertyPurpose }) {
  return <Navigate to={`/search?purpose=${purpose}`} replace />;
}

export function MarketplaceHeader() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const session = getDemoSession();
  return (
    <div className="market-shell-header">
      <div className="market-header-inner">
        <Link className="market-brand" to="/" aria-label="GoBroker home">
          <img src={logoMarkUrl} alt="" />
          <strong>GoBroker</strong>
        </Link>
        <button
          type="button"
          className="market-menu-button"
          aria-label={
            menuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <nav className={menuOpen ? 'is-open' : ''} aria-label="Main navigation">
          <Link to="/search?purpose=buy" onClick={() => setMenuOpen(false)}>
            Buy
          </Link>
          <Link to="/search?purpose=rent" onClick={() => setMenuOpen(false)}>
            Rent
          </Link>
          <Link to="/auth/register" onClick={() => setMenuOpen(false)}>
            Sell
          </Link>
        </nav>
        <div>
          <Button variant="outline" onClick={() => navigate('/auth/register')}>
            + Post Property
          </Button>
          {session ? (
            <Button onClick={() => navigate(`/dashboard/${session.role}`)}>
              Dashboard
            </Button>
          ) : (
            <Button onClick={() => navigate('/auth/login')}>
              Login / Sign Up
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
