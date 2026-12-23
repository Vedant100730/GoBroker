import type { PropsWithChildren, ReactNode } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ImageStyle,
  type StyleProp,
  type TextInputProps,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { designTokens } from '@gobroker/shared';
import LogoMark from '../../assets/logo-mark.svg';
import heroImage from '../../assets/hero.png';

export const colors = designTokens.color;

export function ScreenFrame({
  children,
  scroll = true,
  contentStyle,
  keyboard = true,
  backgroundColor = colors.background,
}: PropsWithChildren<{
  scroll?: boolean;
  contentStyle?: ViewStyle;
  keyboard?: boolean;
  backgroundColor?: string;
}>) {
  const body = scroll ? (
    <ScrollView
      contentContainerStyle={[styles.scrollContent, contentStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.scrollContent, contentStyle]}>{children}</View>
  );
  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor }]}
      edges={['top', 'left', 'right']}
    >
      {keyboard ? (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {body}
        </KeyboardAvoidingView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <View
      style={styles.brand}
      accessibilityLabel="GoBroker, Find. Connect. Move."
    >
      <LogoMark width={compact ? 50 : 58} height={compact ? 38 : 44} />
      <Text style={[styles.brandName, compact && styles.brandNameCompact]}>
        GoBroker
      </Text>
      <Text style={styles.tagline}>FIND. CONNECT. MOVE.</Text>
    </View>
  );
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  accessibilityLabel,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'quiet' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && styles.buttonPrimary,
        variant === 'outline' && styles.buttonOutline,
        variant === 'quiet' && styles.buttonQuiet,
        variant === 'danger' && styles.buttonDanger,
        (disabled || loading) && styles.buttonDisabled,
        pressed && !disabled && !loading && styles.buttonPressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={
            variant === 'primary' || variant === 'danger'
              ? '#fff'
              : colors.primary
          }
        />
      ) : (
        <Text
          style={[
            styles.buttonText,
            variant === 'primary' && styles.buttonTextPrimary,
            variant === 'danger' && styles.buttonTextPrimary,
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

export function TextField({
  label,
  error,
  hint,
  trailing,
  ...inputProps
}: TextInputProps & {
  label: string;
  error?: string;
  hint?: string;
  trailing?: ReactNode;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputShell, error && styles.inputError]}>
        <TextInput
          {...inputProps}
          accessibilityLabel={inputProps.accessibilityLabel ?? label}
          placeholderTextColor="#667085"
          style={[styles.input, inputProps.style]}
        />
        {trailing}
      </View>
      {!!error && (
        <Text accessibilityRole="alert" style={styles.errorText}>
          {error}
        </Text>
      )}
      {!error && !!hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

export function InlineAction({
  title,
  onPress,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={8}
      style={styles.inlineAction}
    >
      <Text style={[styles.inlineActionText, disabled && styles.faded]}>
        {title}
      </Text>
    </Pressable>
  );
}

export function Card({
  children,
  style,
  accessibilityRole,
  accessibilityLabel,
  accessibilityLiveRegion,
}: PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  accessibilityRole?: ViewProps['accessibilityRole'];
  accessibilityLabel?: string;
  accessibilityLiveRegion?: ViewProps['accessibilityLiveRegion'];
}>) {
  return (
    <View
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityLiveRegion={accessibilityLiveRegion}
      style={[styles.card, style]}
    >
      {children}
    </View>
  );
}

export function Heading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <View style={styles.heading}>
      <Text style={styles.headingTitle}>{title}</Text>
      {!!subtitle && <Text style={styles.headingSubtitle}>{subtitle}</Text>}
    </View>
  );
}

export function Notice({
  title,
  message,
  tone = 'info',
  action,
}: {
  title: string;
  message: string;
  tone?: 'info' | 'error' | 'success';
  action?: { label: string; onPress: () => void };
}) {
  return (
    <Card
      accessibilityRole={tone === 'error' ? 'alert' : 'summary'}
      accessibilityLiveRegion={tone === 'error' ? 'assertive' : 'polite'}
      style={[
        styles.notice,
        tone === 'error' && styles.noticeError,
        tone === 'success' && styles.noticeSuccess,
      ]}
    >
      <Text style={styles.noticeTitle}>{title}</Text>
      <Text style={styles.noticeBody}>{message}</Text>
      {!!action && (
        <InlineAction title={action.label} onPress={action.onPress} />
      )}
    </Card>
  );
}

export function PropertyPhoto({ style }: { style?: StyleProp<ImageStyle> }) {
  return (
    <Image
      source={heroImage}
      resizeMode="cover"
      style={[styles.photo, style]}
    />
  );
}

export const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 30,
    gap: 16,
  },
  brand: { alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  brandName: {
    color: colors.primary,
    fontSize: 29,
    lineHeight: 34,
    fontWeight: '700',
    marginTop: 1,
  },
  brandNameCompact: { fontSize: 21, lineHeight: 26 },
  tagline: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 0.2,
    marginTop: 1,
  },
  button: {
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  buttonPrimary: { backgroundColor: colors.primary },
  buttonOutline: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  buttonQuiet: { backgroundColor: 'transparent' },
  buttonDanger: { backgroundColor: colors.danger },
  buttonDisabled: { opacity: 0.55 },
  buttonPressed: { opacity: 0.8 },
  buttonText: { color: colors.text, fontSize: 15, fontWeight: '600' },
  buttonTextPrimary: { color: colors.surface },
  field: { gap: 6 },
  label: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  inputShell: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  inputError: { borderColor: colors.danger },
  input: {
    flex: 1,
    minHeight: 46,
    paddingVertical: 10,
    color: colors.text,
    fontSize: 15,
  },
  errorText: { color: colors.danger, fontSize: 12 },
  hint: { color: colors.muted, fontSize: 12 },
  inlineAction: {
    minHeight: 36,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  inlineActionText: { color: colors.primary, fontSize: 14, fontWeight: '600' },
  faded: { opacity: 0.45 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: 16,
    gap: 10,
  },
  heading: { gap: 4 },
  headingTitle: {
    color: colors.text,
    fontSize: 25,
    lineHeight: 32,
    fontWeight: '700',
  },
  headingSubtitle: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  notice: { backgroundColor: '#F5F8FF', borderColor: '#C7D7FE' },
  noticeError: { backgroundColor: '#FFF3F2', borderColor: '#FDA29B' },
  noticeSuccess: { backgroundColor: '#ECFDF3', borderColor: '#ABEFC6' },
  noticeTitle: { color: colors.text, fontWeight: '700', fontSize: 14 },
  noticeBody: { color: colors.muted, lineHeight: 19 },
  photo: {
    width: '100%',
    height: 176,
    borderRadius: 12,
    backgroundColor: '#EAF0F7',
  },
});
