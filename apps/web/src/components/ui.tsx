import {
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  CircleHelp,
  Home,
  LoaderCircle,
  LogOut,
  Menu,
  Search,
  WifiOff,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ListingStatus } from '@gobroker/shared';
import logoMarkUrl from '../../../../docs/design/assets/logo-mark.svg?url';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'subtle';
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  loading = false,
  disabled,
  children,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      className={`gb-button gb-button--${variant} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <LoaderCircle aria-hidden="true" className="gb-spin" size={18} />
      )}
      {children}
    </button>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}
export function Input({
  label,
  error,
  hint,
  id,
  className = '',
  ...props
}: InputProps) {
  const fieldId =
    id ?? props.name ?? label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const helpId = `${fieldId}-help`;
  return (
    <div className="gb-field">
      <label className="gb-label" htmlFor={fieldId}>
        {label}
      </label>
      <input
        id={fieldId}
        className={`gb-input ${error ? 'gb-input--error' : ''} ${className}`}
        aria-invalid={!!error}
        aria-describedby={error || hint ? helpId : undefined}
        {...props}
      />
      {error && (
        <span id={helpId} className="gb-field-message gb-field-message--error">
          {error}
        </span>
      )}
      {!error && hint && (
        <span id={helpId} className="gb-field-message">
          {hint}
        </span>
      )}
    </div>
  );
}

interface PhoneFieldProps {
  label?: string;
  value?: string;
  onChange?: (value: string) => void;
  error?: string;
}
export function PhoneField({
  label = 'Mobile number',
  value,
  onChange,
  error,
}: PhoneFieldProps) {
  return (
    <div className="gb-field">
      {label ? (
        <label className="gb-label" htmlFor="phone-number">
          {label}
        </label>
      ) : (
        <label className="sr-only" htmlFor="phone-number">
          Mobile number
        </label>
      )}
      <div className={`gb-phone ${error ? 'gb-input--error' : ''}`}>
        <span className="gb-country" aria-label="India, country code plus 91">
          <span aria-hidden="true">🇮🇳</span>
          <span>+91</span>
        </span>
        <input
          id="phone-number"
          inputMode="numeric"
          autoComplete="tel-national"
          maxLength={10}
          placeholder="Enter mobile number"
          value={value}
          onChange={(event) =>
            onChange?.(event.target.value.replace(/\D/g, ''))
          }
          aria-invalid={!!error}
          aria-describedby={error ? 'phone-error' : undefined}
        />
      </div>
      {error && (
        <span
          id="phone-error"
          className="gb-field-message gb-field-message--error"
        >
          {error}
        </span>
      )}
    </div>
  );
}

export interface TabItem {
  id: string;
  label: string;
}
interface TabsProps {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  label?: string;
}
export function Tabs({ items, value, onChange, label = 'Options' }: TabsProps) {
  return (
    <div className="gb-tabs" role="tablist" aria-label={label}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={value === item.id}
          className={value === item.id ? 'is-active' : ''}
          onClick={() => onChange(item.id)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function Card({
  children,
  className = '',
  title,
  ...props
}: {
  children: ReactNode;
  className?: string;
  title?: string;
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <section className={`gb-card ${className}`} aria-label={title} {...props}>
      {title && <h2 className="gb-card-title">{title}</h2>}
      {children}
    </section>
  );
}

const statusInfo: Record<ListingStatus, { label: string; tone: string }> = {
  draft: { label: 'Draft', tone: 'neutral' },
  'pending-review': { label: 'Pending review', tone: 'warning' },
  published: { label: 'Published', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'danger' },
  paused: { label: 'Paused', tone: 'neutral' },
  expired: { label: 'Expired', tone: 'neutral' },
  sold: { label: 'Sold', tone: 'purple' },
  rented: { label: 'Rented', tone: 'purple' },
  removed: { label: 'Removed', tone: 'neutral' },
};
export function StatusPill({ status }: { status: ListingStatus }) {
  const info = statusInfo[status];
  return (
    <span className={`gb-status gb-status--${info.tone}`}>
      <span aria-hidden="true" />
      {info.label}
    </span>
  );
}

export function Header({
  compact = false,
  onLogin,
  onPostProperty,
}: {
  compact?: boolean;
  onLogin?: () => void;
  onPostProperty?: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className={`gb-header ${compact ? 'gb-header--compact' : ''}`}>
      <Link to="/" className="gb-brand" aria-label="GoBroker home">
        <img src={logoMarkUrl} alt="" />
        <strong>GoBroker</strong>
      </Link>
      <button
        type="button"
        className="gb-menu-button"
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      <nav className={menuOpen ? 'is-open' : ''} aria-label="Main navigation">
        <Link to="/buy">Buy</Link>
        <Link to="/rent">Rent</Link>
        <Link to="/sell">Sell</Link>
        <Link to="/services">Services</Link>
        <Button variant="outline" onClick={onPostProperty}>
          + Post Property
        </Button>
        <Button onClick={onLogin}>Login / Sign Up</Button>
      </nav>
    </header>
  );
}

const sidebarItems = [
  { label: 'Overview', icon: Home, href: '/' },
  { label: 'Properties', icon: Building2, href: '/properties' },
  { label: 'Search', icon: Search, href: '/search' },
  { label: 'Help', icon: CircleHelp, href: '/help' },
];
export function Sidebar({
  active = 'Overview',
  onLogout,
}: {
  active?: string;
  onLogout?: () => void;
}) {
  return (
    <aside className="gb-sidebar" aria-label="Dashboard navigation">
      <div className="gb-sidebar-brand">
        <img src={logoMarkUrl} alt="" />
        <strong>GoBroker</strong>
      </div>
      <nav>
        {sidebarItems.map(({ label, icon: Icon, href }) => (
          <Link
            key={label}
            to={href}
            className={active === label ? 'is-active' : ''}
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>
      <Button variant="subtle" onClick={onLogout}>
        <LogOut size={17} aria-hidden="true" />
        Log out
      </Button>
    </aside>
  );
}

export function EmptyState({
  title = 'Nothing here yet',
  description = 'Your results will appear here when they are available.',
  action,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="gb-state">
      <span className="gb-state-icon">
        <Search size={23} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
export function ErrorState({
  title = 'Something went wrong',
  description = 'Please try again.',
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="gb-state gb-state--error" role="alert">
      <span className="gb-state-icon">
        <AlertCircle size={23} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
export function OfflineState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="gb-state" role="status">
      <span className="gb-state-icon">
        <WifiOff size={23} />
      </span>
      <h3>You’re offline</h3>
      <p>Check your connection and try again.</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}
export function LoadingState({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="gb-loading" role="status">
      <LoaderCircle className="gb-spin" aria-hidden="true" size={22} />
      <span>{label}</span>
    </div>
  );
}
export function SuccessState({
  label = 'Saved successfully',
}: {
  label?: string;
}) {
  return (
    <div className="gb-success" role="status">
      <CheckCircle2 size={18} aria-hidden="true" />
      {label}
    </div>
  );
}
