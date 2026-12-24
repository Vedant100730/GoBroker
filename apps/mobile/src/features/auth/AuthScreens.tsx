import { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  emailSchema,
  loginSchema,
  mockAuthService,
  mobileSchema,
  otpSchema,
  registrationSchema,
  type DemoUser,
} from '@gobroker/shared';
import {
  Button,
  InlineAction,
  ScreenFrame,
  TextField,
  colors,
  styles as ui,
} from '../../components/ui';
import type { AppSession, AuthStackParamList } from '../../navigation/types';
import LogoMark from '../../../assets/logo-mark.svg';
import houseIllustration from '../../../assets/house-illustration.png';
type LoginProps = NativeStackScreenProps<AuthStackParamList, 'Login'> & {
  onSession: (session: AppSession) => void;
};
type SessionProps = { onSession: (session: AppSession) => void };

function asSession(user: DemoUser): AppSession {
  const role: AppSession['role'] = [
    'buyer',
    'tenant',
    'owner',
    'broker',
    'builder',
  ].includes(user.activeRole)
    ? (user.activeRole as AppSession['role'])
    : 'buyer';
  return {
    userId: user.id,
    role,
    displayName: user.name,
    ...(user.email ? { email: user.email } : {}),
  };
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Please try again.';
}

function AuthIntro() {
  return (
    <>
      <View style={auth.brandWrap}>
        <View style={auth.brandMark}>
          <LogoMark width={58} height={44} />
        </View>
        <Text style={auth.brandTitle}>GoBroker</Text>
        <Text style={auth.brandTagline}>FIND. CONNECT. MOVE.</Text>
      </View>
      <Image
        source={houseIllustration}
        style={auth.illustration}
        resizeMode="contain"
        accessibilityLabel="GoBroker home illustration"
      />
    </>
  );
}

function AuthTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={auth.titleBlock}>
      <Text style={auth.title}>{title}</Text>
      <Text style={auth.subtitle}>{subtitle}</Text>
    </View>
  );
}

function AuthTabs({
  active,
  onChange,
}: {
  active: 'mobile' | 'email';
  onChange: (next: 'mobile' | 'email') => void;
}) {
  return (
    <View style={auth.tabs} accessibilityRole="tablist">
      {(
        [
          ['mobile', 'Mobile (OTP)'],
          ['email', 'Email & Password'],
        ] as const
      ).map(([value, label]) => (
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: active === value }}
          key={value}
          onPress={() => onChange(value)}
          style={[auth.tab, active === value && auth.tabActive]}
        >
          <Text style={[auth.tabText, active === value && auth.tabTextActive]}>
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function LoginScreen({ navigation, onSession }: LoginProps) {
  const [mobileMode, setMobileMode] = useState(true);
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const sendOtp = async () => {
    const validation = mobileSchema.safeParse(mobile);
    if (!validation.success) {
      setError(
        validation.error.issues[0]?.message ?? 'Enter a valid mobile number.',
      );
      return;
    }
    setBusy(true);
    setError('');
    try {
      await mockAuthService.sendOtp(validation.data);
      navigation.navigate('VerifyOtp', { mobile: validation.data });
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };

  const signIn = async () => {
    const validation = loginSchema.safeParse({
      method: 'email',
      email,
      password,
    });
    if (!validation.success) {
      setError(validation.error.issues[0]?.message ?? 'Check your details.');
      return;
    }
    setBusy(true);
    setError('');
    try {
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
      onSession(asSession(user));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };

  const googleSignIn = async () => {
    setBusy(true);
    setError('');
    try {
      const user = await mockAuthService.googleSignIn();
      onSession(asSession(user));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenFrame
      backgroundColor={colors.surface}
      contentStyle={auth.loginContent}
    >
      <AuthIntro />
      <AuthTitle
        title="Welcome Back!"
        subtitle="Sign in to continue to GoBroker"
      />
      <AuthTabs
        active={mobileMode ? 'mobile' : 'email'}
        onChange={(value) => {
          setError('');
          setMobileMode(value === 'mobile');
        }}
      />
      {mobileMode ? (
        <View style={auth.phoneRow}>
          <View style={auth.countryBox}>
            <Text style={auth.flag} accessibilityLabel="India">
              🇮🇳
            </Text>
            <Text style={auth.countryCode}>+91</Text>
            <Text style={auth.countryChevron}>⌄</Text>
          </View>
          <TextInput
            accessibilityLabel="Enter mobile number"
            autoComplete="tel-national"
            keyboardType="number-pad"
            maxLength={10}
            placeholder="Enter mobile number"
            placeholderTextColor={colors.muted}
            value={mobile}
            onChangeText={setMobile}
            style={auth.phoneInput}
          />
        </View>
      ) : (
        <>
          <TextField
            label="Email"
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
          />
          <TextField
            label="Password"
            autoComplete="current-password"
            placeholder="Enter your password"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
            trailing={
              <Pressable
                accessibilityRole="button"
                onPress={() => setShowPassword(!showPassword)}
                hitSlop={8}
              >
                <Text style={auth.showPassword}>
                  {showPassword ? 'Hide' : 'Show'}
                </Text>
              </Pressable>
            }
          />
          <InlineAction
            title="Forgot Password?"
            onPress={() => navigation.navigate('ForgotPassword')}
          />
        </>
      )}
      {!!error && (
        <Text accessibilityRole="alert" style={ui.errorText}>
          {error}
        </Text>
      )}
      <Button
        title={mobileMode ? 'Send OTP' : 'Sign In'}
        onPress={() => void (mobileMode ? sendOtp() : signIn())}
        loading={busy}
        disabled={busy}
      />
      <View style={auth.divider}>
        <View style={auth.dividerLine} />
        <Text style={auth.or}>OR</Text>
        <View style={auth.dividerLine} />
      </View>
      <Button
        title="Continue with Google"
        variant="outline"
        onPress={() => void googleSignIn()}
        loading={busy}
        disabled={busy}
      />
      <View style={auth.signupRow}>
        <Text style={auth.subtitle}>Don't have an account? </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={auth.signupLink}>Sign Up</Text>
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          onSession({
            userId: 'guest',
            role: 'buyer',
            displayName: 'Guest',
            isGuest: true,
          })
        }
      >
        <Text style={auth.guestLink}>Browse properties as guest</Text>
      </Pressable>
    </ScreenFrame>
  );
}

export function VerifyOtpScreen({
  route,
  navigation,
  onSession,
}: NativeStackScreenProps<AuthStackParamList, 'VerifyOtp'> & SessionProps) {
  const [otp, setOtp] = useState('');
  const [seconds, setSeconds] = useState(30);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setInterval(
      () => setSeconds((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => clearInterval(timer);
  }, [seconds]);
  const verify = async () => {
    const validation = otpSchema.safeParse(otp);
    if (!validation.success) {
      setError(validation.error.issues[0]?.message ?? 'Enter the 6-digit OTP.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const user = await mockAuthService.verifyOtp(
        route.params.mobile,
        validation.data,
      );
      if (!user)
        navigation.navigate('ChooseRole', {
          displayName: 'New member',
          mobile: route.params.mobile,
        });
      else onSession(asSession(user));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };
  const resend = async () => {
    if (seconds) return;
    setBusy(true);
    setError('');
    try {
      await mockAuthService.sendOtp(route.params.mobile);
      setSeconds(30);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };
  return (
    <ScreenFrame backgroundColor={colors.surface} contentStyle={auth.authPage}>
      <AuthIntro />
      <AuthTitle
        title="Verify your number"
        subtitle={`Enter the code sent to +91 ${route.params.mobile}`}
      />
      <TextField
        label="One-time password"
        keyboardType="number-pad"
        maxLength={6}
        autoComplete="sms-otp"
        placeholder="Enter 6-digit OTP"
        value={otp}
        onChangeText={setOtp}
      />
      <Text style={auth.demoHint}>Demo OTP: 123456</Text>
      {!!error && (
        <Text accessibilityRole="alert" style={ui.errorText}>
          {error}
        </Text>
      )}
      <Button
        title="Verify and continue"
        onPress={() => void verify()}
        loading={busy}
        disabled={busy}
      />
      <InlineAction
        title={seconds ? `Resend code in ${seconds}s` : 'Resend code'}
        onPress={() => void resend()}
        disabled={seconds > 0 || busy}
      />
      <InlineAction
        title="Change mobile number"
        onPress={() => navigation.goBack()}
      />
    </ScreenFrame>
  );
}

export function EmailLoginScreen({
  route,
  navigation,
  onSession,
}: NativeStackScreenProps<AuthStackParamList, 'EmailLogin'> & SessionProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const signIn = async () => {
    const validation = loginSchema.safeParse({
      method: 'email',
      email,
      password,
    });
    if (!validation.success) {
      setError(validation.error.issues[0]?.message ?? 'Check your details.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      onSession(asSession(await mockAuthService.login(validation.data)));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };
  return (
    <ScreenFrame backgroundColor={colors.surface} contentStyle={auth.authPage}>
      <AuthIntro />
      <AuthTitle
        title="Welcome Back!"
        subtitle="Sign in to continue to GoBroker"
      />
      <TextField
        label="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        placeholder="Enter your email"
        value={email}
        onChangeText={setEmail}
      />
      <TextField
        label="Password"
        autoComplete="current-password"
        placeholder="Enter your password"
        secureTextEntry={!showPassword}
        value={password}
        onChangeText={setPassword}
        trailing={
          <Pressable
            accessibilityRole="button"
            onPress={() => setShowPassword(!showPassword)}
          >
            <Text style={auth.showPassword}>
              {showPassword ? 'Hide' : 'Show'}
            </Text>
          </Pressable>
        }
      />
      <InlineAction
        title="Forgot Password?"
        onPress={() => navigation.navigate('ForgotPassword')}
      />
      {!!error && (
        <Text accessibilityRole="alert" style={ui.errorText}>
          {error}
        </Text>
      )}
      <Button
        title="Sign In"
        onPress={() => void signIn()}
        loading={busy}
        disabled={busy}
      />
      <View style={auth.divider}>
        <View style={auth.dividerLine} />
        <Text style={auth.or}>OR</Text>
        <View style={auth.dividerLine} />
      </View>
      <Button
        title="Continue with Google"
        variant="outline"
        onPress={async () => {
          setBusy(true);
          setError('');
          try {
            onSession(asSession(await mockAuthService.googleSignIn()));
          } catch (cause) {
            setError(errorMessage(cause));
          } finally {
            setBusy(false);
          }
        }}
        loading={busy}
      />
      <View style={auth.signupRow}>
        <Text style={auth.subtitle}>Don't have an account? </Text>
        <Pressable onPress={() => navigation.navigate('Register')}>
          <Text style={auth.signupLink}>Sign Up</Text>
        </Pressable>
      </View>
      {route.params?.returnTo ? (
        <Text style={auth.demoHint}>
          You'll return to the property you opened after signing in.
        </Text>
      ) : null}
    </ScreenFrame>
  );
}

export function ForgotPasswordScreen({
  navigation,
}: NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const send = async () => {
    const validation = emailSchema.safeParse(email);
    if (!validation.success) {
      setError(validation.error.issues[0]?.message ?? 'Enter a valid email.');
      return;
    }
    setBusy(true);
    setError('');
    await new Promise<void>((resolve) => setTimeout(resolve, 250));
    navigation.navigate('ResetSent', { email: validation.data });
    setBusy(false);
  };
  return (
    <ScreenFrame backgroundColor={colors.surface} contentStyle={auth.authPage}>
      <AuthIntro />
      <AuthTitle
        title="Reset your password"
        subtitle="We will email you a reset link"
      />
      <TextField
        label="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        placeholder="Enter your email"
        value={email}
        onChangeText={setEmail}
      />
      {!!error && (
        <Text accessibilityRole="alert" style={ui.errorText}>
          {error}
        </Text>
      )}
      <Button
        title="Send reset link"
        onPress={() => void send()}
        loading={busy}
      />
      <InlineAction
        title="Back to sign in"
        onPress={() => navigation.goBack()}
      />
    </ScreenFrame>
  );
}

export function ResetSentScreen({
  navigation,
  route,
}: NativeStackScreenProps<AuthStackParamList, 'ResetSent'>) {
  return (
    <ScreenFrame backgroundColor={colors.surface} contentStyle={auth.authPage}>
      <AuthIntro />
      <AuthTitle
        title="Check your email"
        subtitle="If an account exists, a link has been sent."
      />
      <View style={auth.successMark}>
        <Text style={auth.successMarkText}>✓</Text>
      </View>
      <Text style={auth.subtitle}>
        A demo reset message was prepared for {route.params.email}.
      </Text>
      <Button title="Back to sign in" onPress={() => navigation.popToTop()} />
    </ScreenFrame>
  );
}

export function RegisterScreen({
  navigation,
}: NativeStackScreenProps<AuthStackParamList, 'Register'>) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async () => {
    const validation = registrationSchema.safeParse({
      fullName,
      email,
      password,
    });
    if (!validation.success) {
      setError(validation.error.issues[0]?.message ?? 'Check your details.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const user = await mockAuthService.register(validation.data);
      navigation.navigate('ChooseRole', {
        userId: user.id,
        displayName: user.name,
        ...(user.email ? { email: user.email } : {}),
      });
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };
  return (
    <ScreenFrame backgroundColor={colors.surface} contentStyle={auth.authPage}>
      <AuthIntro />
      <AuthTitle
        title="Create your account"
        subtitle="Tell us about yourself"
      />
      <TextField
        label="Full name"
        autoComplete="name"
        placeholder="Enter your full name"
        value={fullName}
        onChangeText={setFullName}
      />
      <TextField
        label="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        placeholder="Enter your email"
        value={email}
        onChangeText={setEmail}
      />
      <TextField
        label="Password"
        autoComplete="new-password"
        secureTextEntry
        placeholder="Create a password"
        value={password}
        onChangeText={setPassword}
      />
      {!!error && (
        <Text accessibilityRole="alert" style={ui.errorText}>
          {error}
        </Text>
      )}
      <Button title="Continue" onPress={() => void submit()} loading={busy} />
      <View style={auth.signupRow}>
        <Text style={auth.subtitle}>Already have an account? </Text>
        <Pressable onPress={() => navigation.popToTop()}>
          <Text style={auth.signupLink}>Sign In</Text>
        </Pressable>
      </View>
    </ScreenFrame>
  );
}

export function ChooseRoleScreen({
  route,
  onSession,
}: NativeStackScreenProps<AuthStackParamList, 'ChooseRole'> & SessionProps) {
  const [busyRole, setBusyRole] = useState('');
  const [error, setError] = useState('');
  const choose = async (role: AppSession['role']) => {
    setBusyRole(role);
    setError('');
    try {
      const userId = route.params.userId ?? `mobile-demo-${Date.now()}`;
      const user = await mockAuthService.selectRole(userId, role, {
        name: route.params.displayName ?? 'New member',
        ...(route.params.email ? { email: route.params.email } : {}),
        ...(route.params.mobile ? { mobile: route.params.mobile } : {}),
      });
      onSession({
        userId: user.id,
        role,
        displayName: route.params.displayName ?? user.name,
        ...(route.params.email ? { email: route.params.email } : {}),
      });
    } catch (cause) {
      setError(errorMessage(cause));
      setBusyRole('');
    }
  };
  return (
    <ScreenFrame backgroundColor={colors.surface} contentStyle={auth.authPage}>
      <AuthIntro />
      <AuthTitle
        title="How will you use GoBroker?"
        subtitle="Choose one to start"
      />
      <Button
        title="Buyer / Tenant"
        variant="outline"
        loading={busyRole === 'buyer'}
        disabled={!!busyRole}
        onPress={() => void choose('buyer')}
      />
      <Button
        title="Owner"
        variant="outline"
        loading={busyRole === 'owner'}
        disabled={!!busyRole}
        onPress={() => void choose('owner')}
      />
      <Button
        title="Broker / Agent"
        variant="outline"
        loading={busyRole === 'broker'}
        disabled={!!busyRole}
        onPress={() => void choose('broker')}
      />
      <Button
        title="Builder"
        variant="outline"
        loading={busyRole === 'builder'}
        disabled={!!busyRole}
        onPress={() => void choose('builder')}
      />
      {!!error && (
        <Text accessibilityRole="alert" style={ui.errorText}>
          {error}
        </Text>
      )}
      <Text style={auth.demoHint}>
        Choose the role that best describes how you will use GoBroker.
      </Text>
    </ScreenFrame>
  );
}

export function AuthNavigator({ onSession }: SessionProps) {
  const Stack = createNativeStackNavigator<AuthStackParamList>();
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.surface },
      }}
    >
      <Stack.Screen name="Login">
        {(props: NativeStackScreenProps<AuthStackParamList, 'Login'>) => (
          <LoginScreen {...props} onSession={onSession} />
        )}
      </Stack.Screen>
      <Stack.Screen name="VerifyOtp">
        {(props: NativeStackScreenProps<AuthStackParamList, 'VerifyOtp'>) => (
          <VerifyOtpScreen {...props} onSession={onSession} />
        )}
      </Stack.Screen>
      <Stack.Screen name="EmailLogin">
        {(props: NativeStackScreenProps<AuthStackParamList, 'EmailLogin'>) => (
          <EmailLoginScreen {...props} onSession={onSession} />
        )}
      </Stack.Screen>
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="ResetSent" component={ResetSentScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="ChooseRole">
        {(props: NativeStackScreenProps<AuthStackParamList, 'ChooseRole'>) => (
          <ChooseRoleScreen {...props} onSession={onSession} />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

const auth = StyleSheet.create({
  loginContent: {
    paddingHorizontal: 24,
    paddingTop: 6,
    paddingBottom: 22,
    gap: 12,
    justifyContent: 'flex-start',
  },
  authPage: { paddingTop: 22, gap: 16 },
  brandWrap: { alignItems: 'center', marginBottom: -3 },
  brandMark: {
    height: 46,
    width: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  house: { width: 58, height: 44 },
  brandTitle: {
    color: colors.primary,
    fontSize: 29,
    fontWeight: '700',
    lineHeight: 35,
    marginTop: 1,
  },
  brandTagline: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 14,
    marginTop: 0,
  },
  illustration: { width: '100%', height: 164, marginTop: -3, marginBottom: 1 },
  titleBlock: { alignItems: 'center', gap: 8, marginTop: -2, marginBottom: 0 },
  title: {
    color: colors.text,
    fontSize: 25,
    lineHeight: 32,
    fontWeight: '700',
  },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  tabs: {
    height: 46,
    padding: 4,
    flexDirection: 'row',
    borderRadius: 25,
    backgroundColor: colors.background,
    gap: 4,
  },
  tab: {
    flex: 1,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: { backgroundColor: colors.primary },
  tabText: { color: colors.muted, fontWeight: '600', fontSize: 13 },
  tabTextActive: { color: colors.surface },
  phoneRow: {
    height: 48,
    flexDirection: 'row',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  countryBox: {
    width: 101,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  flag: { fontSize: 17 },
  countryCode: { color: colors.text, fontSize: 14, fontWeight: '500' },
  countryChevron: { color: colors.muted, fontSize: 17, marginTop: -5 },
  phoneInput: {
    flex: 1,
    paddingHorizontal: 13,
    color: colors.text,
    fontSize: 14,
  },
  showPassword: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '600',
    paddingLeft: 10,
  },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 18 },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  or: { color: colors.muted, fontSize: 12 },
  signupRow: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signupLink: { color: colors.primary, fontSize: 14, fontWeight: '700' },
  guestLink: {
    color: colors.primary,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    paddingVertical: 8,
  },
  demoHint: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  successMark: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#ECFDF3',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  successMarkText: { color: colors.secondary, fontWeight: '700', fontSize: 28 },
});
