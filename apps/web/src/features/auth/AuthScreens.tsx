import {
  useEffect,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  IndianRupee,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {
  emailSchema,
  loginSchema,
  mockAuthService,
  mobileSchema,
  otpSchema,
  registrationSchema,
} from '@gobroker/shared';
import {
  Button,
  ErrorState,
  Header,
  Input,
  OfflineState,
  PhoneField,
  Tabs,
} from '../../components/ui';
import { heroClaims } from '@gobroker/shared';
import logoMarkUrl from '../../../../../docs/design/assets/logo-mark.svg?url';
import heroImageUrl from '../../../../../docs/design/assets/hero.png?url';
import houseIllustrationUrl from '../../../../../docs/design/assets/house-illustration.png?url';
import { setDemoSession, type DashboardRole } from './demoSession';

export type AuthScreenId =
  'login' | 'verify' | 'email' | 'forgot' | 'sent' | 'register' | 'role';

const routeFor = (screen: AuthScreenId) => `/auth/${screen}`;

function AuthBrand() {
  return (
    <div className="auth-brand" aria-label="GoBroker, Find. Connect. Move.">
      <img src={logoMarkUrl} alt="" />
      <strong>GoBroker</strong>
      <span>FIND. CONNECT. MOVE.</span>
    </div>
  );
}

function Benefits() {
  const iconMap = {
    'indian-rupee': IndianRupee,
    'shield-check': ShieldCheck,
    zap: Zap,
  };
  return (
    <section className="auth-hero" aria-label="GoBroker benefits">
      <h1>
        Find Your
        <br />
        Next Home
        <br />
        with GoBroker
      </h1>
      <p className="auth-hero-tagline">
        Buy&nbsp; • &nbsp;Rent&nbsp; • &nbsp;Sell&nbsp; • &nbsp;Without a Broker
      </p>
      <ul>
        {heroClaims.map((claim) => {
          const Icon = iconMap[claim.icon];
          return (
            <li key={claim.title}>
              <span className="auth-hero-icon">
                <Icon size={23} strokeWidth={2.3} />
              </span>
              <span>
                <strong>{claim.title}</strong>
                <small>{claim.description}</small>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function AuthHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="auth-heading">
      <h2>{title}</h2>
      <p>{subtitle}</p>
    </div>
  );
}

function OrDivider() {
  return (
    <div className="auth-divider" aria-label="or">
      <span />
      <b>OR</b>
      <span />
    </div>
  );
}

function GoogleButton({
  onClick,
  loading,
}: {
  onClick: () => void;
  loading: boolean;
}) {
  return (
    <Button
      variant="outline"
      className="auth-google"
      type="button"
      onClick={onClick}
      loading={loading}
    >
      Continue with Google
    </Button>
  );
}

function AuthCard({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`auth-card ${className}`}>
      <AuthBrand />
      {children}
    </section>
  );
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Please try again.';
}

export function AuthPage({ screen }: { screen: AuthScreenId }) {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as {
    mobile?: string;
    email?: string;
    role?: string;
    userId?: string;
    returnTo?: string;
  } | null;
  const [mobile, setMobile] = useState(state?.mobile ?? '');
  const [email, setEmail] = useState(state?.email ?? '');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fieldError, setFieldError] = useState('');
  const [requestError, setRequestError] = useState('');
  const [retryAction, setRetryAction] = useState<(() => Promise<void>) | null>(
    null,
  );
  const [cooldown, setCooldown] = useState(30);

  useEffect(() => {
    if (screen !== 'verify' || cooldown <= 0) return;
    const timer = window.setTimeout(
      () => setCooldown((value) => value - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [screen, cooldown]);

  const clearErrors = () => {
    setFieldError('');
    setRequestError('');
    setRetryAction(null);
  };
  const runRequest = async (action: () => Promise<void>) => {
    clearErrors();
    setRetryAction(() => action);
    setLoading(true);
    try {
      await action();
    } catch (error) {
      setRequestError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const sendOtp = (event: FormEvent) => {
    event.preventDefault();
    const validation = mobileSchema.safeParse(mobile);
    if (!validation.success) {
      setFieldError(
        validation.error.issues[0]?.message ?? 'Enter a valid mobile number',
      );
      return;
    }
    void runRequest(async () => {
      await mockAuthService.sendOtp(mobile);
      setCooldown(30);
      navigate(routeFor('verify'), {
        state: { mobile, returnTo: state?.returnTo },
      });
    });
  };

  const verifyOtp = (event: FormEvent) => {
    event.preventDefault();
    const validation = otpSchema.safeParse(otp);
    if (!validation.success) {
      setFieldError(
        validation.error.issues[0]?.message ?? 'Enter the 6-digit OTP',
      );
      return;
    }
    void runRequest(async () => {
      const user = await mockAuthService.verifyOtp(mobile, otp);
      if (!user)
        navigate(routeFor('role'), {
          state: { mobile, returnTo: state?.returnTo },
        });
      else {
        const role = user.activeRole as DashboardRole;
        setDemoSession(user.id, role);
        navigate(state?.returnTo ?? `/dashboard/${role}`);
      }
    });
  };

  const resendOtp = () => {
    void runRequest(async () => {
      await mockAuthService.sendOtp(mobile);
      setCooldown(30);
    });
  };

  const emailLogin = (event: FormEvent) => {
    event.preventDefault();
    const validation = loginSchema.safeParse({
      method: 'email',
      email,
      password,
    });
    if (!validation.success) {
      setFieldError(
        validation.error.issues[0]?.message ?? 'Check your details',
      );
      return;
    }
    void runRequest(async () => {
      const user = await mockAuthService.login(validation.data);
      if (
        user.activeRole !== 'buyer' &&
        user.activeRole !== 'tenant' &&
        user.activeRole !== 'owner' &&
        user.activeRole !== 'broker' &&
        user.activeRole !== 'builder'
      ) {
        throw new Error('Unable to sign in with those details.');
      }
      setDemoSession(user.id, user.activeRole);
      navigate(state?.returnTo ?? `/dashboard/${user.activeRole}`);
    });
  };

  const register = (event: FormEvent) => {
    event.preventDefault();
    const validation = registrationSchema.safeParse({
      fullName,
      email,
      password,
    });
    if (!validation.success) {
      setFieldError(
        validation.error.issues[0]?.message ?? 'Check your details',
      );
      return;
    }
    void runRequest(async () => {
      const user = await mockAuthService.register(validation.data);
      navigate(routeFor('role'), {
        state: { email, userId: user.id, returnTo: state?.returnTo },
      });
    });
  };

  const sendReset = (event: FormEvent) => {
    event.preventDefault();
    const validation = emailSchema.safeParse(email);
    if (!validation.success) {
      setFieldError(
        validation.error.issues[0]?.message ?? 'Enter a valid email address',
      );
      return;
    }
    setFieldError('');
    navigate(routeFor('sent'), { state: { email } });
  };

  const googleSignIn = () =>
    void runRequest(async () => {
      const user = await mockAuthService.googleSignIn();
      setDemoSession(user.id, 'buyer');
      navigate(state?.returnTo ?? '/dashboard/buyer');
    });

  const selectRole = (role: DashboardRole) => {
    const userId =
      state?.userId ??
      (state?.mobile ? `demo-mobile-${state.mobile}` : 'demo-user');
    void runRequest(async () => {
      const user = await mockAuthService.selectRole(userId, role, {
        name: fullName || 'New member',
        ...(email ? { email } : {}),
        ...(state?.mobile ? { mobile: state.mobile } : {}),
      });
      setDemoSession(user.id, role);
      navigate(state?.returnTo ?? `/dashboard/${role}`, { state: { role } });
    });
  };

  const titleByScreen: Partial<Record<AuthScreenId, [string, string]>> = {
    login: ['Welcome Back!', 'Sign in to continue to GoBroker'],
    verify: ['Verify your number', 'Enter the code sent to your mobile'],
    email: ['Welcome Back!', 'Sign in to continue to GoBroker'],
    forgot: ['Reset your password', 'We will email you a reset link'],
    sent: ['Check your email', 'If an account exists, a link has been sent.'],
    register: ['Create your account', 'Tell us about yourself'],
    role: ['How will you use GoBroker?', 'Choose one to start'],
  };
  const heading = titleByScreen[screen] ?? titleByScreen.login!;
  const emailTabs = (
    <Tabs
      label="Sign in method"
      value={screen === 'login' ? 'mobile' : 'email'}
      onChange={(tab) =>
        navigate(routeFor(tab === 'mobile' ? 'login' : 'email'), {
          state: { returnTo: state?.returnTo },
        })
      }
      items={[
        { id: 'mobile', label: 'Mobile (OTP)' },
        { id: 'email', label: 'Email & Password' },
      ]}
    />
  );

  let content: ReactNode;
  if (screen === 'login') {
    content = (
      <>
        <AuthHeading title={heading[0]} subtitle={heading[1]} />
        {emailTabs}
        <form className="auth-form" onSubmit={sendOtp} noValidate>
          <PhoneField
            label=""
            value={mobile}
            onChange={setMobile}
            error={fieldError}
          />
          <Button type="submit" loading={loading} disabled={loading}>
            Send OTP
          </Button>
        </form>
        <OrDivider />
        <GoogleButton onClick={googleSignIn} loading={loading} />
        <p className="auth-account-link">
          Don't have an account?{' '}
          <button
            type="button"
            onClick={() =>
              navigate(routeFor('register'), {
                state: { returnTo: state?.returnTo },
              })
            }
          >
            Sign Up
          </button>
        </p>
      </>
    );
  } else if (screen === 'verify') {
    content = (
      <>
        <AuthHeading title={heading[0]} subtitle={heading[1]} />
        <form className="auth-form" onSubmit={verifyOtp} noValidate>
          <Input
            label="One-time password"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="Enter OTP"
            value={otp}
            onChange={(event) => setOtp(event.target.value.replace(/\D/g, ''))}
            error={fieldError}
          />
          <Button type="submit" loading={loading} disabled={loading}>
            Verify and continue
          </Button>
        </form>
        <p className="auth-resend">
          {cooldown > 0 ? (
            `Resend code after ${String(Math.floor(cooldown / 60)).padStart(2, '0')}:${String(cooldown % 60).padStart(2, '0')}`
          ) : (
            <button type="button" onClick={resendOtp} disabled={loading}>
              Resend code
            </button>
          )}
        </p>
        <button
          className="auth-text-button"
          type="button"
          onClick={() => navigate(routeFor('login'))}
        >
          <ArrowLeft size={15} />
          Change mobile number
        </button>
      </>
    );
  } else if (screen === 'email') {
    content = (
      <>
        <AuthHeading title={heading[0]} subtitle={heading[1]} />
        {emailTabs}
        <form
          className="auth-form auth-form--email"
          onSubmit={emailLogin}
          noValidate
        >
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={fieldError}
          />
          <div className="auth-password-wrap">
            <label className="auth-label" htmlFor="auth-password">
              Password
            </label>
            <div className="auth-password-control">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={!!fieldError}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((value) => !value)}
              >
                {showPassword ? (
                  <>
                    <EyeOff size={16} />
                    Hide
                  </>
                ) : (
                  <>
                    <Eye size={16} />
                    Show
                  </>
                )}
              </button>
            </div>
          </div>
          <button
            className="auth-forgot-link"
            type="button"
            onClick={() => navigate(routeFor('forgot'), { state: { email } })}
          >
            Forgot Password?
          </button>
          <Button type="submit" loading={loading} disabled={loading}>
            Sign In
          </Button>
        </form>
        <OrDivider />
        <GoogleButton onClick={googleSignIn} loading={loading} />
        <p className="auth-account-link">
          Don't have an account?{' '}
          <button
            type="button"
            onClick={() =>
              navigate(routeFor('register'), {
                state: { returnTo: state?.returnTo },
              })
            }
          >
            Sign Up
          </button>
        </p>
      </>
    );
  } else if (screen === 'forgot') {
    content = (
      <>
        <AuthHeading title={heading[0]} subtitle={heading[1]} />
        <form className="auth-form" onSubmit={sendReset} noValidate>
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={fieldError}
          />
          <Button type="submit" loading={loading} disabled={loading}>
            Send reset link
          </Button>
        </form>
        <button
          className="auth-text-button"
          type="button"
          onClick={() => navigate(routeFor('email'))}
        >
          Back to sign in
        </button>
      </>
    );
  } else if (screen === 'sent') {
    content = (
      <>
        <AuthHeading title={heading[0]} subtitle={heading[1]} />
        <Button type="button" onClick={() => navigate(routeFor('email'))}>
          Back to sign in
        </Button>
      </>
    );
  } else if (screen === 'register') {
    content = (
      <>
        <AuthHeading title={heading[0]} subtitle={heading[1]} />
        <form className="auth-form" onSubmit={register} noValidate>
          <Input
            label="Full name"
            autoComplete="name"
            placeholder="Enter your name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            error={fieldError}
          />
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Create a password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <Button type="submit" loading={loading} disabled={loading}>
            Continue
          </Button>
        </form>
        <p className="auth-account-link">
          Already have an account?{' '}
          <button type="button" onClick={() => navigate(routeFor('login'))}>
            Sign In
          </button>
        </p>
      </>
    );
  } else {
    content = (
      <>
        <AuthHeading title={heading[0]} subtitle={heading[1]} />
        <div className="auth-role-options">
          <Button
            variant="outline"
            loading={loading}
            disabled={loading}
            onClick={() => selectRole('buyer')}
          >
            Buyer / Tenant
          </Button>
          <Button
            variant="outline"
            loading={loading}
            disabled={loading}
            onClick={() => selectRole('owner')}
          >
            Owner
          </Button>
          <Button
            variant="outline"
            loading={loading}
            disabled={loading}
            onClick={() => selectRole('broker')}
          >
            Broker / Agent
          </Button>
          <Button
            variant="outline"
            loading={loading}
            disabled={loading}
            onClick={() => selectRole('builder')}
          >
            Builder
          </Button>
        </div>
      </>
    );
  }

  return (
    <div className={`auth-page auth-page--${screen}`}>
      <div className="auth-desktop-header">
        <Header
          onLogin={() => navigate(routeFor('login'))}
          onPostProperty={() => navigate(routeFor('role'))}
        />
      </div>
      <main
        className="auth-main"
        style={
          { '--auth-hero-image': `url("${heroImageUrl}")` } as CSSProperties
        }
      >
        <Benefits />
        <AuthCard className={screen === 'sent' ? 'auth-card--sent' : ''}>
          {content}
          {requestError &&
            (requestError.toLowerCase().includes('offline') ? (
              <OfflineState
                onRetry={() => {
                  if (retryAction) void runRequest(retryAction);
                }}
              />
            ) : (
              <ErrorState
                title="Unable to continue"
                description={requestError}
                onRetry={() => {
                  if (retryAction) void runRequest(retryAction);
                }}
              />
            ))}
        </AuthCard>
      </main>
      <div className="auth-mobile-brand">
        <AuthBrand />
        <img
          src={houseIllustrationUrl}
          alt="Illustration of a home and trees"
        />
      </div>
    </div>
  );
}
