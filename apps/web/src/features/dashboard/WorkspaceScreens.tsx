import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  ImagePlus,
  MessageSquare,
  MoveDown,
  MoveUp,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import {
  formatInr,
  mockEnquiryService,
  mockFavouriteService,
  mockNotificationService,
  mockPropertyService,
  mockVisitService,
  type Enquiry,
  type Notification,
  type OwnerListing,
  type OwnerListingDraftInput,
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
import { getDemoSession } from '../auth/demoSession';
import heroImageUrl from '../../../../../docs/design/assets/hero.png?url';
import './workspace-screens.css';

type Role = 'buyer' | 'tenant' | 'owner' | 'broker' | 'builder';
const isListingRole = (role: Role) =>
  role === 'owner' || role === 'broker' || role === 'builder';
type LoadingStateName = 'loading' | 'ready' | 'failed';

function WorkspaceHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  return (
    <div className="workspace-heading">
      <div>
        <span className="workspace-sample">SAMPLE DATA</span>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

function WorkspaceLoading({
  label = 'Loading sample data…',
}: {
  label?: string;
}) {
  return (
    <Card>
      <LoadingState label={label} />
    </Card>
  );
}

function WorkspacePropertyCard({ property }: { property: Property }) {
  return (
    <article className="workspace-property-card">
      <img src={heroImageUrl} alt="Sample apartment exterior" />
      <div>
        <strong>
          {formatInr(property.priceInr)}
          {property.purpose === 'rent' ? ' / month' : ''}
        </strong>
        <Link to={`/properties/${property.id}`}>{property.title}</Link>
        <span>
          {property.locality}, {property.city}
        </span>
        <StatusPill status={property.status} />
      </div>
    </article>
  );
}

function SavedProperties({ role }: { role: Role }) {
  const userId = getDemoSession()?.userId ?? '';
  const [items, setItems] = useState<Property[]>([]);
  const [status, setStatus] = useState<LoadingStateName>('loading');
  const [error, setError] = useState('');
  const load = useCallback(() => {
    setStatus('loading');
    setError('');
    void mockFavouriteService
      .list(userId)
      .then((saved) => {
        setItems(saved);
        setStatus('ready');
      })
      .catch((cause: unknown) => {
        setError(cause instanceof Error ? cause.message : 'Please retry.');
        setStatus('failed');
      });
  }, [userId]);
  useEffect(() => {
    load();
  }, [load]);
  return (
    <>
      <WorkspaceHeading
        title="Saved properties"
        subtitle={
          role === 'tenant'
            ? 'Sample rental homes you have saved to revisit.'
            : 'Sample homes you have saved to revisit.'
        }
      />
      {status === 'loading' ? (
        <WorkspaceLoading label="Loading saved properties…" />
      ) : status === 'failed' ? (
        <ErrorState
          title="Saved properties could not be loaded"
          description={error}
          onRetry={load}
        />
      ) : items.length ? (
        <div className="workspace-property-grid">
          {items.map((property) => (
            <WorkspacePropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            title="No saved properties"
            description="Save a property from its detail page and it will appear here."
            action={
              <Link className="gb-button gb-button--primary" to="/search">
                Search properties
              </Link>
            }
          />
        </Card>
      )}
    </>
  );
}

function EnquiryRows({ role }: { role: Role }) {
  const ownerView = isListingRole(role);
  const userId = getDemoSession()?.userId ?? '';
  const [items, setItems] = useState<Enquiry[]>([]);
  const [status, setStatus] = useState<LoadingStateName>('loading');
  const [error, setError] = useState('');
  const [replyId, setReplyId] = useState('');
  const [reply, setReply] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    setStatus('loading');
    setError('');
    void mockEnquiryService
      .listForUser(userId)
      .then((records) => {
        setItems(records);
        setStatus('ready');
      })
      .catch((cause: unknown) => {
        setError(cause instanceof Error ? cause.message : 'Please retry.');
        setStatus('failed');
      });
  }, [userId]);
  useEffect(() => {
    load();
  }, [load]);
  const sendReply = async (event: FormEvent) => {
    event.preventDefault();
    setActionError('');
    if (!reply.trim()) {
      setActionError('Write a reply before sending.');
      return;
    }
    setBusy(true);
    try {
      await mockEnquiryService.respond(replyId, userId, reply);
      setReply('');
      setReplyId('');
      load();
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'Please retry.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <WorkspaceHeading
        title={ownerView ? 'Enquiries received' : 'My enquiries'}
        subtitle={
          ownerView
            ? 'Buyer messages for your sample listings.'
            : 'Follow up on your sample property enquiries.'
        }
      />
      {status === 'loading' ? (
        <WorkspaceLoading label="Loading enquiries…" />
      ) : status === 'failed' ? (
        <ErrorState
          title="Enquiries could not be loaded"
          description={error}
          onRetry={load}
        />
      ) : items.length ? (
        <div className="workspace-record-list">
          {items.map((item) => (
            <Card className="workspace-record-card" key={item.id}>
              <div className="workspace-record-top">
                <span className="workspace-record-icon">
                  <MessageSquare size={18} />
                </span>
                <div className="workspace-record-title">
                  <Link to={`/properties/${item.propertyId}`}>
                    Property {item.propertyId.replace('property-', '#')}
                  </Link>
                  <small>{new Date(item.createdAt).toLocaleString()}</small>
                </div>
                <span className={`workspace-status status-${item.status}`}>
                  {item.status.replaceAll('-', ' ')}
                </span>
              </div>
              <p className="workspace-message">{item.message}</p>
              {item.response && (
                <div className="workspace-response">
                  <strong>Owner reply</strong>
                  <p>{item.response}</p>
                </div>
              )}
              {ownerView && item.status !== 'responded' && (
                <div className="workspace-record-actions">
                  {replyId === item.id ? (
                    <form
                      className="workspace-inline-form"
                      onSubmit={sendReply}
                    >
                      <label
                        className="workspace-label"
                        htmlFor={`reply-${item.id}`}
                      >
                        Reply to buyer
                      </label>
                      <textarea
                        id={`reply-${item.id}`}
                        value={reply}
                        onChange={(event) => setReply(event.target.value)}
                        placeholder="Write a response"
                        rows={3}
                        required
                      />
                      <div>
                        <Button type="submit" loading={busy}>
                          <Send size={15} />
                          Send reply
                        </Button>
                        <Button
                          type="button"
                          variant="subtle"
                          onClick={() => {
                            setReplyId('');
                            setActionError('');
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                      {actionError && (
                        <p className="workspace-inline-error" role="alert">
                          {actionError}
                        </p>
                      )}
                    </form>
                  ) : (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setReplyId(item.id);
                        setReply('');
                      }}
                    >
                      <MessageSquare size={15} />
                      Reply
                    </Button>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            title={ownerView ? 'No enquiries received yet' : 'No enquiries yet'}
            description={
              ownerView
                ? 'Buyer enquiries will appear here.'
                : 'Send an enquiry from a property detail page to see it here.'
            }
            action={
              !ownerView ? (
                <Link to="/search" className="gb-button gb-button--outline">
                  Search properties
                </Link>
              ) : undefined
            }
          />
        </Card>
      )}
    </>
  );
}

function visitLabel(status: VisitRequest['status']) {
  return status.replaceAll('-', ' ');
}
function VisitRows({ role }: { role: Role }) {
  const ownerView = isListingRole(role);
  const userId = getDemoSession()?.userId ?? '';
  const [items, setItems] = useState<VisitRequest[]>([]);
  const [status, setStatus] = useState<LoadingStateName>('loading');
  const [error, setError] = useState('');
  const [proposalId, setProposalId] = useState('');
  const [proposalDate, setProposalDate] = useState('');
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState('');
  const load = useCallback(() => {
    setStatus('loading');
    setError('');
    void mockVisitService
      .listForUser(userId)
      .then((records) => {
        setItems(records);
        setStatus('ready');
      })
      .catch((cause: unknown) => {
        setError(cause instanceof Error ? cause.message : 'Please retry.');
        setStatus('failed');
      });
  }, [userId]);
  useEffect(() => {
    load();
  }, [load]);
  const respond = async (
    item: VisitRequest,
    next: 'accepted' | 'declined' | 'alternate-proposed',
    slot?: string,
  ) => {
    setBusyId(item.id);
    setActionError('');
    try {
      await mockVisitService.respond(
        item.id,
        userId,
        next,
        '',
        slot ? [new Date(`${slot}T11:00:00`).toISOString()] : undefined,
      );
      setProposalId('');
      setProposalDate('');
      load();
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'Please retry.');
    } finally {
      setBusyId('');
    }
  };
  return (
    <>
      <WorkspaceHeading
        title={ownerView ? 'Visit calendar' : 'Visit requests'}
        subtitle={
          ownerView
            ? 'Respond to sample visit requests. A request stays unconfirmed until you accept it.'
            : 'Track requested, accepted, declined, or alternate visit times.'
        }
      />
      {status === 'loading' ? (
        <WorkspaceLoading label="Loading visit requests…" />
      ) : status === 'failed' ? (
        <ErrorState
          title="Visit requests could not be loaded"
          description={error}
          onRetry={load}
        />
      ) : items.length ? (
        <div className="workspace-record-list">
          {items.map((item) => (
            <Card className="workspace-record-card" key={item.id}>
              <div className="workspace-record-top">
                <span className="workspace-record-icon">
                  <CalendarDays size={18} />
                </span>
                <div className="workspace-record-title">
                  <Link to={`/properties/${item.propertyId}`}>
                    Property {item.propertyId.replace('property-', '#')}
                  </Link>
                  <small>
                    Requested time:{' '}
                    {new Date(item.requestedSlots[0] ?? '').toLocaleString()}
                  </small>
                </div>
                <span className={`workspace-status status-${item.status}`}>
                  {visitLabel(item.status)}
                </span>
              </div>
              {item.response && (
                <p className="workspace-message">{item.response}</p>
              )}
              {item.proposedSlots?.map((slot) => (
                <p className="workspace-proposal" key={slot}>
                  Proposed time: {new Date(slot).toLocaleString()}
                </p>
              ))}
              {ownerView && item.status === 'requested' && (
                <div className="workspace-record-actions">
                  <Button
                    loading={busyId === item.id}
                    onClick={() => respond(item, 'accepted')}
                  >
                    Accept visit
                  </Button>
                  <Button
                    variant="outline"
                    disabled={!!busyId}
                    onClick={() => {
                      setProposalId(item.id);
                      setActionError('');
                    }}
                  >
                    Propose new time
                  </Button>
                  <Button
                    variant="outline"
                    disabled={!!busyId}
                    onClick={() => respond(item, 'declined')}
                  >
                    Decline
                  </Button>
                  {proposalId === item.id && (
                    <form
                      className="workspace-inline-form"
                      onSubmit={(event) => {
                        event.preventDefault();
                        if (proposalDate)
                          void respond(
                            item,
                            'alternate-proposed',
                            proposalDate,
                          );
                      }}
                    >
                      <label
                        className="workspace-label"
                        htmlFor={`proposal-${item.id}`}
                      >
                        Alternate date
                      </label>
                      <input
                        id={`proposal-${item.id}`}
                        type="date"
                        min={new Date().toISOString().slice(0, 10)}
                        value={proposalDate}
                        onChange={(event) =>
                          setProposalDate(event.target.value)
                        }
                        required
                      />
                      <Button type="submit" loading={busyId === item.id}>
                        Send alternate time
                      </Button>
                    </form>
                  )}
                </div>
              )}
              {actionError && (
                <p className="workspace-inline-error" role="alert">
                  {actionError}
                </p>
              )}
              {!ownerView && item.status === 'requested' && (
                <p className="workspace-footnote">
                  This visit is not confirmed until the owner accepts.
                </p>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            title={
              ownerView ? 'No visit requests yet' : 'No visit requests yet'
            }
            description={
              ownerView
                ? 'Buyer visit requests will appear here.'
                : 'Request a visit from a property detail page to track it here.'
            }
            action={
              !ownerView ? (
                <Link to="/search" className="gb-button gb-button--outline">
                  Search properties
                </Link>
              ) : undefined
            }
          />
        </Card>
      )}
    </>
  );
}

function Notifications({ role }: { role: Role }) {
  const userId = getDemoSession()?.userId ?? '';
  const [items, setItems] = useState<Notification[]>([]);
  const [status, setStatus] = useState<LoadingStateName>('loading');
  const [error, setError] = useState('');
  const load = useCallback(() => {
    setStatus('loading');
    setError('');
    void mockNotificationService
      .list(userId)
      .then((records) => {
        setItems(records);
        setStatus('ready');
      })
      .catch((cause: unknown) => {
        setError(cause instanceof Error ? cause.message : 'Please retry.');
        setStatus('failed');
      });
  }, [userId]);
  useEffect(() => {
    load();
  }, [load]);
  const markRead = async (item: Notification) => {
    await mockNotificationService.markRead(item.id);
    load();
  };
  return (
    <>
      <WorkspaceHeading
        title="Notifications"
        subtitle={
          isListingRole(role)
            ? 'Sample updates about your listings and customer requests.'
            : 'Sample updates about your property activity and requests.'
        }
      />
      {status === 'loading' ? (
        <WorkspaceLoading label="Loading notifications…" />
      ) : status === 'failed' ? (
        <ErrorState
          title="Notifications could not be loaded"
          description={error}
          onRetry={load}
        />
      ) : items.length ? (
        <div className="workspace-record-list">
          {items.map((item) => (
            <Card
              className={`workspace-notification ${item.read ? 'is-read' : 'is-unread'}`}
              key={item.id}
            >
              <span className="workspace-record-icon">
                <Bell size={18} />
              </span>
              <div>
                <strong>{item.title}</strong>
                <p>{item.message}</p>
                <small>{new Date(item.createdAt).toLocaleString()}</small>
              </div>
              {!item.read && (
                <Button variant="subtle" onClick={() => markRead(item)}>
                  Mark read
                </Button>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            title="No notifications"
            description="Updates from your sample activity will appear here."
          />
        </Card>
      )}
    </>
  );
}

type WizardForm = {
  purpose: 'buy' | 'rent' | '';
  type: 'apartment' | 'house-villa' | 'plot' | '';
  title: string;
  city: string;
  locality: string;
  addressPrivate: string;
  price: string;
  bedrooms: string;
  area: string;
  furnishing: '' | 'unfurnished' | 'semi-furnished' | 'fully-furnished';
  deposit: string;
  maintenance: string;
  negotiable: boolean;
  amenities: string[];
  description: string;
  photoNames: string[];
  contactPreference: '' | 'message' | 'email';
  consent: boolean;
};
const blankForm: WizardForm = {
  purpose: '',
  type: '',
  title: '',
  city: '',
  locality: '',
  addressPrivate: '',
  price: '',
  bedrooms: '',
  area: '',
  furnishing: '',
  deposit: '',
  maintenance: '',
  negotiable: false,
  amenities: [],
  description: '',
  photoNames: [],
  contactPreference: '',
  consent: false,
};
const wizardSteps = [
  'Purpose and type',
  'Location',
  'Property details',
  'Price and terms',
  'Amenities and description',
  'Photos',
  'Contact and consent',
  'Preview and submit',
];
function toDraft(
  form: WizardForm,
  currentStep: number,
): OwnerListingDraftInput {
  return {
    currentStep,
    purpose: form.purpose || undefined,
    type: form.type || undefined,
    title: form.title.trim() || undefined,
    city: form.city.trim() || undefined,
    locality: form.locality.trim() || undefined,
    addressPrivate: form.addressPrivate.trim() || undefined,
    priceInr: form.price ? Number(form.price) : undefined,
    bedrooms: form.bedrooms ? Number(form.bedrooms) : undefined,
    areaSqFt: form.area ? Number(form.area) : undefined,
    furnishing: form.furnishing || undefined,
    depositInr: form.deposit ? Number(form.deposit) : undefined,
    maintenanceInr: form.maintenance ? Number(form.maintenance) : undefined,
    negotiable: form.negotiable,
    amenities: form.amenities,
    description: form.description.trim() || undefined,
    photoNames: form.photoNames,
    contactPreference: form.contactPreference || undefined,
    consent: form.consent,
  } as OwnerListingDraftInput;
}
function fromDraft(
  draft: Awaited<ReturnType<typeof mockPropertyService.getOwnerDrafts>>[number],
): WizardForm {
  return {
    purpose: draft.purpose ?? '',
    type: draft.type ?? '',
    title: draft.title ?? '',
    city: draft.city ?? '',
    locality: draft.locality ?? '',
    addressPrivate: draft.addressPrivate ?? '',
    price: draft.priceInr?.toString() ?? '',
    bedrooms: draft.bedrooms?.toString() ?? '',
    area: draft.areaSqFt?.toString() ?? '',
    furnishing: draft.furnishing ?? '',
    deposit: draft.depositInr?.toString() ?? '',
    maintenance: draft.maintenanceInr?.toString() ?? '',
    negotiable: draft.negotiable ?? false,
    amenities: draft.amenities ?? [],
    description: draft.description ?? '',
    photoNames: draft.photoNames ?? [],
    contactPreference: draft.contactPreference ?? '',
    consent: draft.consent ?? false,
  };
}

function PostPropertyWizard() {
  const navigate = useNavigate();
  const ownerId = getDemoSession()?.userId ?? '';
  const [params, setParams] = useSearchParams();
  const requestedStep = Number(params.get('step') ?? 1);
  const step =
    Number.isInteger(requestedStep) &&
    requestedStep >= 1 &&
    requestedStep <= wizardSteps.length
      ? requestedStep
      : 1;
  const draftId = params.get('draft') ?? undefined;
  const [form, setForm] = useState<WizardForm>(blankForm);
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (!draftId) return;
    setLoadingDraft(true);
    void mockPropertyService
      .getOwnerDrafts(ownerId)
      .then((items) => {
        const draft = items.find((item) => item.id === draftId);
        if (draft) setForm(fromDraft(draft));
      })
      .catch((cause: unknown) =>
        setError(
          cause instanceof Error ? cause.message : 'Draft could not be loaded.',
        ),
      )
      .finally(() => setLoadingDraft(false));
  }, [draftId, ownerId]);
  const setStep = (next: number) => {
    const nextParams = new URLSearchParams(params);
    nextParams.set('step', String(next));
    setParams(nextParams);
    setError('');
    setNotice('');
  };
  const validateStep = () => {
    if (step === 1 && (!form.purpose || !form.type))
      return 'Choose a purpose and property type.';
    if (step === 2 && (!form.city.trim() || !form.locality.trim()))
      return 'Enter a city and locality.';
    if (
      step === 3 &&
      (!form.title.trim() ||
        Number(form.area) <= 0 ||
        (form.bedrooms && Number(form.bedrooms) <= 0))
    )
      return 'Enter a listing title and valid area.';
    if (step === 4 && Number(form.price) <= 0)
      return 'Enter a price greater than zero.';
    if (step === 7 && (!form.contactPreference || !form.consent))
      return 'Choose a contact preference and confirm consent.';
    return '';
  };
  const saveDraft = async () => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const draft = await mockPropertyService.saveOwnerDraft(
        ownerId,
        toDraft(form, step),
        draftId,
      );
      const nextParams = new URLSearchParams(params);
      nextParams.set('draft', draft.id);
      nextParams.set('step', String(step));
      setParams(nextParams);
      setNotice('Draft saved for this session.');
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Draft could not be saved.',
      );
    } finally {
      setBusy(false);
    }
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (step < wizardSteps.length) {
      const issue = validateStep();
      if (issue) {
        setError(issue);
        return;
      }
      setStep(step + 1);
      return;
    }
    const issue = validateStep();
    if (issue) {
      setError(issue);
      return;
    }
    setBusy(true);
    setError('');
    try {
      await mockPropertyService.submitOwnerListing(
        ownerId,
        toDraft(form, step),
        draftId,
      );
      navigate('/dashboard/owner/my-listings?submitted=1');
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Listing could not be submitted.',
      );
    } finally {
      setBusy(false);
    }
  };
  const update = <K extends keyof WizardForm>(key: K, value: WizardForm[K]) =>
    setForm((current) => ({ ...current, [key]: value }));
  if (loadingDraft)
    return (
      <>
        <WorkspaceHeading
          title="Post a property"
          subtitle="Create your sample owner listing."
        />
        <WorkspaceLoading label="Loading draft…" />
      </>
    );
  return (
    <>
      <WorkspaceHeading
        title="Post a property"
        subtitle="Build a sample property listing step by step."
      />
      <Card className="listing-wizard-card">
        <div className="listing-wizard-progress">
          <div>
            <span>
              Step {step} of {wizardSteps.length}
            </span>
            <strong>{wizardSteps[step - 1]}</strong>
          </div>
          <progress
            max={wizardSteps.length}
            value={step}
            aria-label={`Step ${step} of ${wizardSteps.length}`}
          />
        </div>
        <form className="listing-wizard-form" onSubmit={submit}>
          {step === 1 && (
            <section className="listing-wizard-step">
              <h2>What are you listing?</h2>
              <fieldset>
                <legend>Purpose</legend>
                <div className="listing-choice-row">
                  {(['buy', 'rent'] as const).map((value) => (
                    <label
                      className={`listing-choice ${form.purpose === value ? 'is-selected' : ''}`}
                      key={value}
                    >
                      <input
                        type="radio"
                        name="purpose"
                        value={value}
                        checked={form.purpose === value}
                        onChange={() => update('purpose', value)}
                      />
                      {value === 'buy' ? 'For sale' : 'For rent'}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="workspace-label" htmlFor="listing-type">
                Property type
              </label>
              <select
                className="workspace-control"
                id="listing-type"
                value={form.type}
                onChange={(event) =>
                  update('type', event.target.value as WizardForm['type'])
                }
              >
                <option value="">Choose a property type</option>
                <option value="apartment">Apartment / flat</option>
                <option value="house-villa">House / villa</option>
                <option value="plot">Plot / land</option>
              </select>
            </section>
          )}
          {step === 2 && (
            <section className="listing-wizard-step">
              <h2>Where is the property?</h2>
              <label className="workspace-label" htmlFor="listing-city">
                City
              </label>
              <input
                className="workspace-control"
                id="listing-city"
                value={form.city}
                onChange={(event) => update('city', event.target.value)}
                placeholder="Enter city"
                required
              />
              <label className="workspace-label" htmlFor="listing-locality">
                Locality
              </label>
              <input
                className="workspace-control"
                id="listing-locality"
                value={form.locality}
                onChange={(event) => update('locality', event.target.value)}
                placeholder="Enter locality"
                required
              />
              <label
                className="workspace-label"
                htmlFor="listing-private-address"
              >
                Property address (kept private in this demo)
              </label>
              <textarea
                className="workspace-control"
                id="listing-private-address"
                value={form.addressPrivate}
                onChange={(event) =>
                  update('addressPrivate', event.target.value)
                }
                rows={3}
                placeholder="Optional address details"
              />
              <p className="workspace-hint">
                Public pages show the locality only; exact address visibility
                remains a product decision.
              </p>
            </section>
          )}
          {step === 3 && (
            <section className="listing-wizard-step">
              <h2>Tell seekers about the property</h2>
              <label className="workspace-label" htmlFor="listing-title">
                Listing title
              </label>
              <input
                className="workspace-control"
                id="listing-title"
                value={form.title}
                onChange={(event) => update('title', event.target.value)}
                placeholder="For example, bright 2 BHK apartment"
                required
              />
              <div className="listing-fields-two">
                <div>
                  <label className="workspace-label" htmlFor="listing-bedrooms">
                    Bedrooms / BHK
                  </label>
                  <select
                    className="workspace-control"
                    id="listing-bedrooms"
                    value={form.bedrooms}
                    onChange={(event) => update('bedrooms', event.target.value)}
                  >
                    <option value="">Not applicable</option>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n} BHK
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="workspace-label" htmlFor="listing-area">
                    Area (sq ft)
                  </label>
                  <input
                    className="workspace-control"
                    id="listing-area"
                    type="number"
                    min="1"
                    value={form.area}
                    onChange={(event) => update('area', event.target.value)}
                    required
                  />
                </div>
              </div>
              <label className="workspace-label" htmlFor="listing-furnishing">
                Furnishing
              </label>
              <select
                className="workspace-control"
                id="listing-furnishing"
                value={form.furnishing}
                onChange={(event) =>
                  update(
                    'furnishing',
                    event.target.value as WizardForm['furnishing'],
                  )
                }
              >
                <option value="">Not specified</option>
                <option value="unfurnished">Unfurnished</option>
                <option value="semi-furnished">Semi-furnished</option>
                <option value="fully-furnished">Fully furnished</option>
              </select>
            </section>
          )}
          {step === 4 && (
            <section className="listing-wizard-step">
              <h2>Set price and terms</h2>
              <label className="workspace-label" htmlFor="listing-price">
                {form.purpose === 'rent'
                  ? 'Monthly rent (₹)'
                  : 'Expected price (₹)'}
              </label>
              <input
                className="workspace-control"
                id="listing-price"
                type="number"
                min="1"
                value={form.price}
                onChange={(event) => update('price', event.target.value)}
                required
              />
              {form.purpose === 'rent' && (
                <>
                  <label className="workspace-label" htmlFor="listing-deposit">
                    Deposit (₹)
                  </label>
                  <input
                    className="workspace-control"
                    id="listing-deposit"
                    type="number"
                    min="0"
                    value={form.deposit}
                    onChange={(event) => update('deposit', event.target.value)}
                  />
                  <label
                    className="workspace-label"
                    htmlFor="listing-maintenance"
                  >
                    Maintenance (₹)
                  </label>
                  <input
                    className="workspace-control"
                    id="listing-maintenance"
                    type="number"
                    min="0"
                    value={form.maintenance}
                    onChange={(event) =>
                      update('maintenance', event.target.value)
                    }
                  />
                </>
              )}
              <label className="listing-check">
                <input
                  type="checkbox"
                  checked={form.negotiable}
                  onChange={(event) =>
                    update('negotiable', event.target.checked)
                  }
                />
                Price is negotiable
              </label>
            </section>
          )}
          {step === 5 && (
            <section className="listing-wizard-step">
              <h2>Amenities and description</h2>
              <fieldset>
                <legend>Amenities</legend>
                <div className="listing-amenity-grid">
                  {['Parking', 'Balcony', 'Lift', 'Gym'].map((amenity) => (
                    <label className="listing-check" key={amenity}>
                      <input
                        type="checkbox"
                        checked={form.amenities.includes(amenity)}
                        onChange={(event) =>
                          update(
                            'amenities',
                            event.target.checked
                              ? [...form.amenities, amenity]
                              : form.amenities.filter(
                                  (item) => item !== amenity,
                                ),
                          )
                        }
                      />
                      {amenity}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="workspace-label" htmlFor="listing-description">
                Description
              </label>
              <textarea
                className="workspace-control"
                id="listing-description"
                rows={5}
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
                placeholder="Share useful details about this property."
              />
            </section>
          )}
          {step === 6 && (
            <section className="listing-wizard-step">
              <h2>Property photos</h2>
              <p className="workspace-hint">
                Photos stay as sample filenames in memory; nothing is uploaded.
              </p>
              <label className="listing-upload">
                <ImagePlus size={20} />
                <span>Add photo filenames</span>
                <input
                  aria-label="Add photo filenames"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(event) =>
                    update('photoNames', [
                      ...form.photoNames,
                      ...Array.from(event.target.files ?? []).map(
                        (file) => file.name,
                      ),
                    ])
                  }
                />
              </label>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  update('photoNames', [
                    ...form.photoNames,
                    `Sample photo ${form.photoNames.length + 1}.jpg`,
                  ])
                }
              >
                <Plus size={15} />
                Add sample photo
              </Button>
              {form.photoNames.length ? (
                <ol className="listing-photo-list">
                  {form.photoNames.map((name, index) => (
                    <li key={`${name}-${index}`}>
                      <img src={heroImageUrl} alt="" />
                      <span>
                        {name}
                        {index === 0 && <small>Cover</small>}
                      </span>
                      <button
                        type="button"
                        aria-label={`Move ${name} up`}
                        disabled={index === 0}
                        onClick={() => {
                          const next = [...form.photoNames];
                          [next[index - 1], next[index]] = [
                            next[index]!,
                            next[index - 1]!,
                          ];
                          update('photoNames', next);
                        }}
                      >
                        <MoveUp size={16} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${name} down`}
                        disabled={index === form.photoNames.length - 1}
                        onClick={() => {
                          const next = [...form.photoNames];
                          [next[index + 1], next[index]] = [
                            next[index]!,
                            next[index + 1]!,
                          ];
                          update('photoNames', next);
                        }}
                      >
                        <MoveDown size={16} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${name}`}
                        onClick={() =>
                          update(
                            'photoNames',
                            form.photoNames.filter(
                              (_, itemIndex) => itemIndex !== index,
                            ),
                          )
                        }
                      >
                        <Trash2 size={16} />
                      </button>
                    </li>
                  ))}
                </ol>
              ) : (
                <EmptyState
                  title="No sample photos added"
                  description="You can continue without photos while photo rules await approval."
                />
              )}
            </section>
          )}
          {step === 7 && (
            <section className="listing-wizard-step">
              <h2>Contact preference and consent</h2>
              <fieldset>
                <legend>Preferred contact</legend>
                <label className="listing-check">
                  <input
                    type="radio"
                    name="contact-preference"
                    checked={form.contactPreference === 'message'}
                    onChange={() => update('contactPreference', 'message')}
                  />
                  GoBroker message
                </label>
                <label className="listing-check">
                  <input
                    type="radio"
                    name="contact-preference"
                    checked={form.contactPreference === 'email'}
                    onChange={() => update('contactPreference', 'email')}
                  />
                  Email
                </label>
              </fieldset>
              <label className="listing-check listing-consent">
                <input
                  type="checkbox"
                  checked={form.consent}
                  onChange={(event) => update('consent', event.target.checked)}
                />
                I agree to receive enquiries through this demo flow.
              </label>
              <p className="workspace-hint">
                No phone number is shown publicly. Contact policy needs product
                approval.
              </p>
            </section>
          )}
          {step === 8 && (
            <section className="listing-wizard-step">
              <h2>Review your sample listing</h2>
              <div className="listing-preview">
                <img src={heroImageUrl} alt="Sample property preview" />
                <div>
                  <span className="workspace-status status-draft">
                    Draft preview
                  </span>
                  <h3>{form.title || 'Your listing title'}</h3>
                  <p>
                    {form.locality || 'Locality'}, {form.city || 'City'}
                  </p>
                  <strong>
                    {form.price
                      ? formatInr(Number(form.price))
                      : 'Price not entered'}
                    {form.purpose === 'rent' ? ' / month' : ''}
                  </strong>
                  <dl>
                    <div>
                      <dt>Purpose</dt>
                      <dd>{form.purpose || 'Not selected'}</dd>
                    </div>
                    <div>
                      <dt>Type</dt>
                      <dd>{form.type || 'Not selected'}</dd>
                    </div>
                    <div>
                      <dt>Area</dt>
                      <dd>
                        {form.area ? `${form.area} sq ft` : 'Not entered'}
                      </dd>
                    </div>
                    <div>
                      <dt>Photos</dt>
                      <dd>{form.photoNames.length}</dd>
                    </div>
                  </dl>
                </div>
              </div>
              <p className="workspace-hint">
                Submitting sends this sample listing to moderation with status
                Pending Review.
              </p>
            </section>
          )}
          {error && (
            <p className="workspace-inline-error" role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className="workspace-inline-success" role="status">
              {notice}
            </p>
          )}
          <div className="listing-wizard-actions">
            {step > 1 && (
              <Button
                type="button"
                variant="subtle"
                onClick={() => setStep(step - 1)}
              >
                <ChevronLeft size={16} />
                Back
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              loading={busy}
              onClick={saveDraft}
            >
              Save draft
            </Button>
            {step < wizardSteps.length ? (
              <Button type="submit">
                Continue
                <ChevronRight size={16} />
              </Button>
            ) : (
              <Button type="submit" loading={busy}>
                <Check size={16} />
                Submit for review
              </Button>
            )}
          </div>
        </form>
      </Card>
      <div className="workspace-wizard-footer">
        <Link to="/dashboard/owner/my-listings">
          <ArrowLeft size={15} />
          Back to my listings
        </Link>
      </div>
    </>
  );
}

function OwnerListings() {
  const ownerId = getDemoSession()?.userId ?? '';
  const [listings, setListings] = useState<OwnerListing[]>([]);
  const [drafts, setDrafts] = useState<
    Awaited<ReturnType<typeof mockPropertyService.getOwnerDrafts>>
  >([]);
  const [status, setStatus] = useState<LoadingStateName>('loading');
  const [error, setError] = useState('');
  const load = useCallback(() => {
    setStatus('loading');
    setError('');
    void Promise.all([
      mockPropertyService.getOwnerListings(ownerId),
      mockPropertyService.getOwnerDrafts(ownerId),
    ])
      .then(([items, draftItems]) => {
        setListings(items);
        setDrafts(draftItems);
        setStatus('ready');
      })
      .catch((cause: unknown) => {
        setError(cause instanceof Error ? cause.message : 'Please retry.');
        setStatus('failed');
      });
  }, [ownerId]);
  useEffect(() => {
    load();
  }, [load]);
  return (
    <>
      <WorkspaceHeading
        title="My listings"
        subtitle="Review listings and saved drafts for this sample owner account."
        action={
          <Link
            className="gb-button gb-button--primary"
            to="/dashboard/owner/post-property"
          >
            <Plus size={17} />
            Post a property
          </Link>
        }
      />
      {status === 'loading' ? (
        <WorkspaceLoading label="Loading listings…" />
      ) : status === 'failed' ? (
        <ErrorState
          title="Listings could not be loaded"
          description={error}
          onRetry={load}
        />
      ) : (
        <>
          <section className="workspace-list-section">
            <h2>Submitted listings</h2>
            {listings.length ? (
              <div className="workspace-record-list">
                {listings.map((item) => (
                  <Card className="workspace-listing-row" key={item.id}>
                    <img src={heroImageUrl} alt="Sample property exterior" />
                    <div>
                      <strong>{item.title}</strong>
                      <span>
                        {item.locality}, {item.city} ·{' '}
                        {formatInr(item.priceInr)}
                      </span>
                      <small>
                        {item.status === 'pending-review'
                          ? 'Submitted and waiting for moderation'
                          : `${item.views} sample views · ${item.enquiryCount} enquiries`}
                      </small>
                    </div>
                    <StatusPill status={item.status} />
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <EmptyState
                  title="No listings yet"
                  description="Start a sample property listing to see its status here."
                  action={
                    <Link
                      className="gb-button gb-button--primary"
                      to="/dashboard/owner/post-property"
                    >
                      Post a property
                    </Link>
                  }
                />
              </Card>
            )}
          </section>
          <section className="workspace-list-section">
            <h2>Drafts</h2>
            {drafts.length ? (
              <div className="workspace-record-list">
                {drafts.map((draft) => (
                  <Card className="workspace-draft-row" key={draft.id}>
                    <span className="workspace-record-icon">
                      <FileText size={18} />
                    </span>
                    <div>
                      <strong>
                        {draft.title || 'Untitled property draft'}
                      </strong>
                      <small>
                        Last saved {new Date(draft.updatedAt).toLocaleString()}{' '}
                        · Step {draft.currentStep} of {wizardSteps.length}
                      </small>
                    </div>
                    <Link
                      className="gb-button gb-button--outline"
                      to={`/dashboard/owner/post-property?draft=${draft.id}&step=${draft.currentStep}`}
                    >
                      Continue draft
                      <ArrowRight size={15} />
                    </Link>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <EmptyState
                  title="No saved drafts"
                  description="Save a step in the property wizard to continue later in this session."
                />
              </Card>
            )}
          </section>
        </>
      )}
    </>
  );
}

export function WorkspaceScreen({ role, page }: { role: Role; page: string }) {
  if (page === 'post-property' && isListingRole(role))
    return <PostPropertyWizard />;
  if (page === 'my-listings' && isListingRole(role)) return <OwnerListings />;
  if (page === 'enquiries-received' && isListingRole(role))
    return <EnquiryRows role={role} />;
  if (page === 'my-enquiries' && !isListingRole(role))
    return <EnquiryRows role={role} />;
  if (page === 'visit-calendar' && isListingRole(role))
    return <VisitRows role={role} />;
  if (page === 'visit-requests' && !isListingRole(role))
    return <VisitRows role={role} />;
  if (page === 'saved-properties' && !isListingRole(role))
    return <SavedProperties role={role} />;
  if (page === 'notifications') return <Notifications role={role} />;
  return null;
}
