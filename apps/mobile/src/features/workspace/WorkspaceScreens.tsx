import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import {
  formatInr,
  mockAuthService,
  mockEnquiryService,
  mockFavouriteService,
  mockNotificationService,
  mockPropertyService,
  mockVisitService,
  ownerListingSubmitSchema,
  propertySearchSchema,
  type Enquiry,
  type Notification,
  type OwnerListing,
  type OwnerListingDraftInput,
  type Property,
  type PropertyPurpose,
  type PropertyType,
  type PropertySearchInput,
  type VisitRequest,
} from '@gobroker/shared';
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  MessageCircle,
  Plus,
  Search,
  UserRound,
} from 'lucide-react-native';
import { useAppSession } from '../../context';
import { rootNavigationRef } from '../../navigation/ref';
import type {
  MainTabParamList,
  RootStackParamList,
} from '../../navigation/types';
import {
  Button,
  Card,
  Heading,
  InlineAction,
  Notice,
  PropertyPhoto,
  ScreenFrame,
  TextField,
  colors,
} from '../../components/ui';

function errorMessage(cause: unknown) {
  return cause instanceof Error ? cause.message : 'Please try again.';
}

function AppHeader({ title, back = false }: { title: string; back?: boolean }) {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return (
    <View style={screen.header}>
      {back ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => navigation.goBack()}
          style={screen.backButton}
        >
          <ArrowLeft color={colors.text} size={20} />
        </Pressable>
      ) : (
        <Text style={screen.headerBrand}>GoBroker</Text>
      )}
      <Text style={screen.headerTitle}>{title}</Text>
      {!back && <Text style={screen.sampleTag}>SAMPLE</Text>}
    </View>
  );
}

function PropertyCard({ property }: { property: Property }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${property.title}`}
      onPress={() =>
        rootNavigationRef.navigate('PropertyDetail', {
          propertyId: property.id,
        })
      }
      style={({ pressed }) => [screen.propertyCard, pressed && screen.pressed]}
    >
      <PropertyPhoto style={screen.propertyImage} />
      <View style={screen.propertyBody}>
        <Text style={screen.propertyPrice}>
          {formatInr(property.priceInr)}
          {property.purpose === 'rent' ? ' / month' : ''}
        </Text>
        <Text style={screen.propertyTitle}>{property.title}</Text>
        <Text style={screen.propertySub}>
          {property.locality}, {property.city}
        </Text>
        <View style={screen.tagsRow}>
          <Text style={screen.tag}>
            {property.purpose === 'rent' ? 'For rent' : 'For sale'}
          </Text>
          {property.bedrooms ? (
            <Text style={screen.tag}>{property.bedrooms} BHK</Text>
          ) : null}
          <Text style={screen.tag}>{property.areaSqFt} sq ft</Text>
        </View>
      </View>
      <ChevronRight size={18} color={colors.muted} />
    </Pressable>
  );
}

function LoadingCard({
  message = 'Loading sample data…',
}: {
  message?: string;
}) {
  return (
    <Card style={screen.stateCard}>
      <ActivityIndicator
        accessibilityRole="progressbar"
        accessibilityLabel={message}
        color={colors.primary}
      />
      <Text style={screen.stateText}>{message}</Text>
    </Card>
  );
}

function ErrorCard({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <Notice
      title={
        /offline/i.test(message)
          ? 'You appear to be offline'
          : 'Could not load sample data'
      }
      message={message}
      tone="error"
      action={{ label: 'Try again', onPress: onRetry }}
    />
  );
}

function EmptyCard({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: { label: string; onPress: () => void };
}) {
  return (
    <Card style={screen.emptyCard}>
      <Text style={screen.emptyIcon}>⌂</Text>
      <Text style={screen.emptyTitle}>{title}</Text>
      <Text style={screen.emptyBody}>{body}</Text>
      {action && (
        <Button
          title={action.label}
          onPress={action.onPress}
          variant="outline"
        />
      )}
    </Card>
  );
}

export function BuyerHomeScreen() {
  const { session } = useAppSession();
  const tabs = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    setLoading(true);
    setError('');
    void mockPropertyService
      .getFeatured()
      .then(setProperties)
      .catch((cause: unknown) => setError(errorMessage(cause)))
      .finally(() => setLoading(false));
  }, []);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  return (
    <ScreenFrame contentStyle={screen.content}>
      <AppHeader title="Home" />
      <View style={screen.greeting}>
        <Text style={screen.pageTitle}>Find your next home</Text>
        <Text style={screen.muted}>
          Welcome back, {session?.displayName ?? 'there'}.
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => tabs.navigate('Search')}
        style={screen.searchLaunch}
      >
        <Search color={colors.muted} size={19} />
        <Text style={screen.searchLaunchText}>City, locality or landmark</Text>
      </Pressable>
      <View style={screen.purposeRow}>
        <Button
          title="Buy homes"
          onPress={() => tabs.navigate('Search', { purpose: 'buy' })}
          style={screen.halfButton}
        />
        <Button
          title="Rent homes"
          onPress={() => tabs.navigate('Search', { purpose: 'rent' })}
          variant="outline"
          style={screen.halfButton}
        />
      </View>
      <View style={screen.sectionHeading}>
        <Heading
          title="Recent properties"
          subtitle="Sample homes you can explore."
        />
        <InlineAction title="See all" onPress={() => tabs.navigate('Search')} />
      </View>
      {loading ? (
        <LoadingCard />
      ) : error ? (
        <ErrorCard message={error} onRetry={load} />
      ) : properties.length ? (
        properties
          .slice(0, 5)
          .map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))
      ) : (
        <EmptyCard
          title="No properties yet"
          body="Try search with a different city or purpose."
        />
      )}
    </ScreenFrame>
  );
}

export function BuyerSearchScreen() {
  const tabs = useRoute<RouteProp<MainTabParamList, 'Search'>>();
  const [location, setLocation] = useState('');
  const [purpose, setPurpose] = useState<PropertyPurpose | undefined>(
    tabs.params?.purpose ?? 'buy',
  );
  const [type, setType] = useState<PropertyType | undefined>();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  const [sort, setSort] = useState<'newest' | 'price-low' | 'price-high'>(
    'newest',
  );
  const search = useCallback(async (input: PropertySearchInput) => {
    const validation = propertySearchSchema.safeParse(input);
    if (!validation.success) {
      setError(validation.error.issues[0]?.message ?? 'Check your filters.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      setProperties(await mockPropertyService.search(validation.data));
      setSearched(true);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void search({ purpose: tabs.params?.purpose ?? 'buy' });
  }, [search, tabs.params?.purpose]);
  useEffect(() => {
    if (tabs.params?.purpose) setPurpose(tabs.params.purpose);
  }, [tabs.params?.purpose]);
  const sorted = [...properties].sort((a, b) =>
    sort === 'price-low'
      ? a.priceInr - b.priceInr
      : sort === 'price-high'
        ? b.priceInr - a.priceInr
        : b.postedDaysAgo - a.postedDaysAgo,
  );
  const runSearch = () =>
    void search({
      ...(location.trim() ? { location: location.trim() } : {}),
      ...(purpose ? { purpose } : {}),
      ...(type ? { type } : {}),
    });
  return (
    <ScreenFrame contentStyle={screen.content}>
      <AppHeader title="Search properties" />
      <TextField
        label="Location"
        placeholder="City or locality"
        value={location}
        onChangeText={setLocation}
        returnKeyType="search"
        onSubmitEditing={runSearch}
      />
      <View style={screen.filterBlock}>
        <Text style={screen.filterLabel}>Purpose</Text>
        <View style={screen.choiceRow}>
          {(['buy', 'rent'] as const).map((value) => (
            <Choice
              key={value}
              label={value === 'buy' ? 'Buy' : 'Rent'}
              selected={purpose === value}
              onPress={() => setPurpose(purpose === value ? undefined : value)}
            />
          ))}
        </View>
      </View>
      <View style={screen.filterBlock}>
        <Text style={screen.filterLabel}>Property type</Text>
        <View style={screen.choiceRow}>
          {(
            [
              ['apartment', 'Flat'],
              ['house-villa', 'House'],
              ['plot', 'Plot'],
            ] as const
          ).map(([value, label]) => (
            <Choice
              key={value}
              label={label}
              selected={type === value}
              onPress={() => setType(type === value ? undefined : value)}
            />
          ))}
        </View>
      </View>
      <Button title="Search" onPress={runSearch} />
      <View style={screen.resultBar}>
        <Text style={screen.sectionTitle}>
          {loading ? 'Searching…' : `${properties.length} sample results`}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            setSort((value) =>
              value === 'newest'
                ? 'price-low'
                : value === 'price-low'
                  ? 'price-high'
                  : 'newest',
            )
          }
        >
          <Text style={screen.linkText}>
            Sort:{' '}
            {sort === 'newest'
              ? 'Newest'
              : sort === 'price-low'
                ? 'Price low-high'
                : 'Price high-low'}
          </Text>
        </Pressable>
      </View>
      {loading ? (
        <LoadingCard />
      ) : error ? (
        <ErrorCard message={error} onRetry={runSearch} />
      ) : sorted.length ? (
        sorted.map((property) => (
          <PropertyCard key={property.id} property={property} />
        ))
      ) : (
        <EmptyCard
          title={searched ? 'No matching properties' : 'Search properties'}
          body="Change the location, purpose, or property type and search again."
        />
      )}
    </ScreenFrame>
  );
}

function Choice({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[screen.choice, selected && screen.choiceSelected]}
    >
      <Text style={[screen.choiceText, selected && screen.choiceTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function SavedPropertiesScreen() {
  const { session } = useAppSession();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    setLoading(true);
    setError('');
    void mockFavouriteService
      .list(session?.userId ?? '')
      .then(setProperties)
      .catch((cause: unknown) => setError(errorMessage(cause)))
      .finally(() => setLoading(false));
  }, [session?.userId]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  return (
    <ScreenFrame contentStyle={screen.content}>
      <AppHeader title="Saved properties" />
      <Heading
        title="Your saved homes"
        subtitle="Favourites are kept in memory for this demo session."
      />
      {loading ? (
        <LoadingCard />
      ) : error ? (
        <ErrorCard message={error} onRetry={load} />
      ) : properties.length ? (
        properties.map((property) => (
          <PropertyCard key={property.id} property={property} />
        ))
      ) : (
        <EmptyCard
          title="No saved properties"
          body="Save a property from its detail screen to see it here."
        />
      )}
    </ScreenFrame>
  );
}

export function ActivityScreen() {
  return (
    <ScreenFrame contentStyle={screen.content}>
      <AppHeader title="Activity" />
      <Heading
        title="Your activity"
        subtitle="Keep up with property conversations and visits."
      />
      <Card style={screen.actionCard}>
        <View style={screen.actionIcon}>
          <MessageCircle color={colors.primary} size={20} />
        </View>
        <View style={screen.actionCopy}>
          <Text style={screen.sectionTitle}>My enquiries</Text>
          <Text style={screen.muted}>
            Read owner replies and track your messages.
          </Text>
        </View>
        <Button
          title="Open"
          variant="outline"
          onPress={() => rootNavigationRef.navigate('Enquiries')}
        />
      </Card>
      <Card style={screen.actionCard}>
        <View style={screen.actionIcon}>
          <CalendarDays color={colors.primary} size={20} />
        </View>
        <View style={screen.actionCopy}>
          <Text style={screen.sectionTitle}>Visit requests</Text>
          <Text style={screen.muted}>
            See pending and accepted property visits.
          </Text>
        </View>
        <Button
          title="Open"
          variant="outline"
          onPress={() => rootNavigationRef.navigate('Visits')}
        />
      </Card>
    </ScreenFrame>
  );
}

export function OwnerHomeScreen() {
  const { session } = useAppSession();
  const workspaceTitle =
    session?.role === 'broker'
      ? 'Broker / Agent dashboard'
      : session?.role === 'builder'
        ? 'Builder dashboard'
        : 'Owner dashboard';
  const [listings, setListings] = useState<OwnerListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    let active = true;
    setLoading(true);
    setError('');
    void mockPropertyService
      .getOwnerListings(session?.userId ?? '')
      .then((items) => {
        if (active) setListings(items);
      })
      .catch((cause: unknown) => {
        if (active) setError(errorMessage(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [session?.userId]);
  useFocusEffect(
    useCallback(() => {
      return load();
    }, [load]),
  );
  const pending = listings.filter(
    (listing) => listing.status === 'pending-review',
  ).length;
  return (
    <ScreenFrame contentStyle={screen.content}>
      <AppHeader title={workspaceTitle} />
      <Heading
        title={`Hello, ${session?.displayName ?? 'Owner'}`}
        subtitle="Manage your listings and respond to seekers."
      />
      <Button
        title="+ Post Property"
        onPress={() => rootNavigationRef.navigate('ListingWizard')}
      />
      <View style={screen.statsRow}>
        <Stat
          label="Listings"
          value={loading ? '—' : String(listings.length)}
        />
        <Stat label="Pending review" value={loading ? '—' : String(pending)} />
      </View>
      {error ? (
        <ErrorCard message={error} onRetry={load} />
      ) : loading ? (
        <LoadingCard />
      ) : (
        <>
          <Heading
            title="My listings"
            subtitle="Status for your sample properties."
          />
          {listings.length ? (
            listings
              .slice(0, 3)
              .map((listing) => (
                <PropertyCard key={listing.id} property={listing} />
              ))
          ) : (
            <EmptyCard
              title="No listings yet"
              body="Start a listing and save a draft as you go."
            />
          )}
        </>
      )}
    </ScreenFrame>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card style={screen.stat}>
      <Text style={screen.statValue}>{value}</Text>
      <Text style={screen.statLabel}>{label}</Text>
    </Card>
  );
}

export function OwnerListingsScreen() {
  const { session } = useAppSession();
  const [listings, setListings] = useState<OwnerListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    let active = true;
    setLoading(true);
    setError('');
    void mockPropertyService
      .getOwnerListings(session?.userId ?? '')
      .then((items) => {
        if (active) setListings(items);
      })
      .catch((cause: unknown) => {
        if (active) setError(errorMessage(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [session?.userId]);
  useFocusEffect(
    useCallback(() => {
      return load();
    }, [load]),
  );
  return (
    <ScreenFrame contentStyle={screen.content}>
      <AppHeader title="My listings" />
      <View style={screen.sectionHeading}>
        <Heading
          title="Your listings"
          subtitle="Review status and continue a property listing."
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Post a property"
          onPress={() => rootNavigationRef.navigate('ListingWizard')}
          style={screen.addIcon}
        >
          <Plus color={colors.primary} size={21} />
        </Pressable>
      </View>
      {loading ? (
        <LoadingCard />
      ) : error ? (
        <ErrorCard message={error} onRetry={load} />
      ) : listings.length ? (
        listings.map((listing) => (
          <Card key={listing.id} style={screen.listingRow}>
            <PropertyPhoto style={screen.listingImage} />
            <View style={screen.actionCopy}>
              <Text style={screen.propertyTitle}>{listing.title}</Text>
              <Text style={screen.propertySub}>
                {listing.locality}, {listing.city}
              </Text>
              <Text
                style={[
                  screen.listingStatus,
                  listing.status === 'pending-review' && screen.pendingStatus,
                ]}
              >
                {listing.status === 'pending-review'
                  ? 'Pending Review'
                  : listing.status.replace('-', ' ')}
              </Text>
              <Text style={screen.dateText}>Reference ID: {listing.id}</Text>
              {listing.rejectionReason ? (
                <Text style={screen.errorText}>{listing.rejectionReason}</Text>
              ) : null}
            </View>
          </Card>
        ))
      ) : (
        <EmptyCard
          title="No listings yet"
          body="Create a sample listing to begin."
          action={{
            label: 'Post a property',
            onPress: () => rootNavigationRef.navigate('ListingWizard'),
          }}
        />
      )}
    </ScreenFrame>
  );
}

export function ProfileScreen() {
  const { session, setSession } = useAppSession();
  const [busy, setBusy] = useState(false);
  const logout = async () => {
    setBusy(true);
    await mockAuthService.logout();
    setSession(null);
    rootNavigationRef.resetRoot({ index: 0, routes: [{ name: 'Main' }] });
    setBusy(false);
  };
  return (
    <ScreenFrame contentStyle={screen.content}>
      <AppHeader title="Profile" />
      <Heading
        title={session?.displayName ?? 'Demo account'}
        subtitle={session?.email ?? 'Sample account · data stays in memory'}
      />
      <Card style={screen.profileCard}>
        <View style={screen.profileAvatar}>
          <UserRound color={colors.primary} size={26} />
        </View>
        <Text style={screen.sectionTitle}>
          {session?.role === 'owner' ||
          session?.role === 'broker' ||
          session?.role === 'builder'
            ? `${session.role === 'owner' ? 'Owner' : session.role === 'broker' ? 'Broker / Agent' : 'Builder'} account`
            : 'Buyer / tenant account'}
        </Text>
        <Text style={screen.muted}>GoBroker demo app</Text>
      </Card>
      <Button
        title="Notifications"
        variant="outline"
        onPress={() => rootNavigationRef.navigate('Notifications')}
      />
      <Button
        title={
          session?.role === 'owner' ||
          session?.role === 'broker' ||
          session?.role === 'builder'
            ? 'My listings'
            : 'My enquiries'
        }
        variant="outline"
        onPress={() =>
          session?.role === 'owner' ||
          session?.role === 'broker' ||
          session?.role === 'builder'
            ? rootNavigationRef.navigate('Main')
            : rootNavigationRef.navigate('Enquiries')
        }
      />
      <Button
        title="Log out"
        variant="quiet"
        disabled={busy}
        loading={busy}
        onPress={() => void logout()}
      />
    </ScreenFrame>
  );
}

export function PropertyDetailScreen({
  route,
}: NativeStackScreenProps<RootStackParamList, 'PropertyDetail'>) {
  const { session } = useAppSession();
  const [property, setProperty] = useState<Property | undefined>();
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    setLoading(true);
    setError('');
    void Promise.all([
      mockPropertyService.getById(route.params.propertyId),
      mockFavouriteService.list(session?.userId ?? ''),
    ])
      .then(([item, favourites]) => {
        setProperty(item);
        setSaved(
          favourites.some(
            (favorite) => favorite.id === route.params.propertyId,
          ),
        );
        if (!item) setError('This sample property could not be found.');
      })
      .catch((cause: unknown) => setError(errorMessage(cause)))
      .finally(() => setLoading(false));
  }, [route.params.propertyId, session?.userId]);
  useEffect(() => {
    load();
  }, [load]);
  const run = async (task: () => Promise<unknown>, done: string) => {
    setBusy(true);
    setNotice('');
    setError('');
    try {
      await task();
      setNotice(done);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };
  const toggleSave = () => {
    if (session?.isGuest) {
      rootNavigationRef.navigate('SignInGate', {
        propertyId: route.params.propertyId,
      });
      return;
    }
    void run(
      async () => {
        const next = await mockFavouriteService.toggle(
          session?.userId ?? '',
          route.params.propertyId,
        );
        setSaved(next);
      },
      saved ? 'Removed from saved properties.' : 'Saved to your properties.',
    );
  };
  const sendEnquiry = () => {
    if (session?.isGuest) {
      rootNavigationRef.navigate('SignInGate', {
        propertyId: route.params.propertyId,
      });
      return;
    }
    if (!property || !message.trim()) {
      setError('Write a message before sending.');
      return;
    }
    void run(
      () =>
        mockEnquiryService.create({
          propertyId: property.id,
          seekerId: session?.userId ?? '',
          ownerId: 'user-owner',
          message: message.trim(),
        }),
      'Your enquiry has been sent.',
    );
    setMessage('');
  };
  const requestVisit = () => {
    if (session?.isGuest) {
      rootNavigationRef.navigate('SignInGate', {
        propertyId: route.params.propertyId,
      });
      return;
    }
    if (!property || !/^\d{4}-\d{2}-\d{2}$/.test(visitDate)) {
      setError('Choose a visit date in YYYY-MM-DD format.');
      return;
    }
    void run(
      () =>
        mockVisitService.requestVisit({
          propertyId: property.id,
          seekerId: session?.userId ?? '',
          ownerId: 'user-owner',
          requestedSlots: [new Date(`${visitDate}T10:00:00`).toISOString()],
        }),
      'Visit requested. It is not confirmed until the owner accepts.',
    );
    setVisitDate('');
  };
  return (
    <ScreenFrame contentStyle={screen.content}>
      <AppHeader title="Property details" back />
      {loading ? (
        <LoadingCard />
      ) : error && !property ? (
        <ErrorCard message={error} onRetry={load} />
      ) : property ? (
        <>
          <PropertyPhoto style={screen.detailImage} />
          <Text style={screen.detailTitle}>{property.title}</Text>
          <Text style={screen.muted}>
            {property.locality}, {property.city}
          </Text>
          <Text style={screen.detailPrice}>
            {formatInr(property.priceInr)}
            {property.purpose === 'rent' ? ' / month' : ''}
          </Text>
          <View style={screen.tagsRow}>
            <Text style={screen.tag}>{property.type.replace('-', ' ')}</Text>
            {property.bedrooms ? (
              <Text style={screen.tag}>{property.bedrooms} BHK</Text>
            ) : null}
            <Text style={screen.tag}>{property.areaSqFt} sq ft</Text>
          </View>
          <Card>
            <Text style={screen.sectionTitle}>About this property</Text>
            <Text style={screen.muted}>
              Contact the owner through GoBroker to learn more. Exact address
              and phone number are not displayed in this demo.
            </Text>
          </Card>
          <Button
            title={saved ? 'Saved' : 'Save property'}
            variant="outline"
            onPress={toggleSave}
            loading={busy}
          />
          <TextField
            label="Your message"
            placeholder="Ask the owner about this property"
            multiline
            value={message}
            onChangeText={setMessage}
          />
          <Button
            title="Send enquiry"
            onPress={sendEnquiry}
            loading={busy}
            disabled={!session?.isGuest && !message.trim()}
          />
          <TextField
            label="Preferred visit date"
            placeholder="YYYY-MM-DD"
            value={visitDate}
            onChangeText={setVisitDate}
            keyboardType="numbers-and-punctuation"
          />
          <Button
            title="Request a visit"
            variant="outline"
            onPress={requestVisit}
            loading={busy}
            disabled={!session?.isGuest && !visitDate}
          />
          {error ? (
            <Notice
              title="Could not complete the action"
              message={error}
              tone="error"
            />
          ) : null}
          {notice ? (
            <Notice title="Updated" message={notice} tone="success" />
          ) : null}
        </>
      ) : null}
    </ScreenFrame>
  );
}

export function EnquiriesScreen() {
  return <ActivityList type="enquiries" />;
}
export function VisitsScreen() {
  return <ActivityList type="visits" />;
}
export function OwnerEnquiriesScreen() {
  return <ActivityList type="enquiries" ownerTab />;
}
export function OwnerVisitsScreen() {
  return <ActivityList type="visits" ownerTab />;
}

function ActivityList({
  type,
  ownerTab = false,
}: {
  type: 'enquiries' | 'visits';
  ownerTab?: boolean;
}) {
  const { session } = useAppSession();
  const ownerView =
    session?.role === 'owner' ||
    session?.role === 'broker' ||
    session?.role === 'builder';
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [visits, setVisits] = useState<VisitRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [replyId, setReplyId] = useState('');
  const [reply, setReply] = useState('');
  const [proposalDate, setProposalDate] = useState('');
  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const task =
      type === 'enquiries'
        ? mockEnquiryService.listForUser(session?.userId ?? '')
        : mockVisitService.listForUser(session?.userId ?? '');
    void task
      .then((records) =>
        type === 'enquiries'
          ? setEnquiries(records as Enquiry[])
          : setVisits(records as VisitRequest[]),
      )
      .catch((cause: unknown) => setError(errorMessage(cause)))
      .finally(() => setLoading(false));
  }, [session?.userId, type]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  const respondToEnquiry = async (item: Enquiry) => {
    if (!reply.trim()) {
      setError('Write a reply before sending.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await mockEnquiryService.respond(
        item.id,
        session?.userId ?? '',
        reply.trim(),
      );
      setReply('');
      setReplyId('');
      load();
    } catch (cause) {
      setError(errorMessage(cause));
      setLoading(false);
    }
  };
  const respondToVisit = async (
    item: VisitRequest,
    status: 'accepted' | 'declined' | 'alternate-proposed',
  ) => {
    if (
      status === 'alternate-proposed' &&
      !/^\d{4}-\d{2}-\d{2}$/.test(proposalDate)
    ) {
      setError('Choose an alternate date in YYYY-MM-DD format.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await mockVisitService.respond(
        item.id,
        session?.userId ?? '',
        status,
        '',
        status === 'alternate-proposed'
          ? [new Date(`${proposalDate}T10:00:00`).toISOString()]
          : undefined,
      );
      setProposalDate('');
      load();
    } catch (cause) {
      setError(errorMessage(cause));
      setLoading(false);
    }
  };
  const title =
    type === 'enquiries'
      ? ownerView
        ? 'Enquiries received'
        : 'My enquiries'
      : ownerView
        ? 'Visit calendar'
        : 'Visit requests';
  const back = !ownerTab;
  return (
    <ScreenFrame contentStyle={screen.content}>
      <AppHeader title={title} back={back} />
      {loading ? (
        <LoadingCard />
      ) : error && !enquiries.length && !visits.length ? (
        <ErrorCard message={error} onRetry={load} />
      ) : type === 'enquiries' ? (
        enquiries.length ? (
          enquiries.map((item) => (
            <Card key={item.id}>
              <Text style={screen.sectionTitle}>
                Property {item.propertyId.replace('property-', '#')}
              </Text>
              <Text style={screen.muted}>{item.message}</Text>
              <Text style={screen.statusText}>
                {item.status.replace('-', ' ')}
              </Text>
              {item.response ? (
                <Notice
                  title="Owner reply"
                  message={item.response}
                  tone="success"
                />
              ) : null}
              {ownerView && item.status !== 'responded' ? (
                replyId === item.id ? (
                  <>
                    <TextField
                      label="Reply to buyer"
                      placeholder="Write a response"
                      value={reply}
                      onChangeText={setReply}
                      multiline
                    />
                    <Button
                      title="Send reply"
                      onPress={() => void respondToEnquiry(item)}
                      loading={loading}
                    />
                  </>
                ) : (
                  <Button
                    title="Reply"
                    variant="outline"
                    onPress={() => {
                      setReplyId(item.id);
                      setReply('');
                    }}
                  />
                )
              ) : null}
            </Card>
          ))
        ) : (
          <EmptyCard
            title="No enquiries yet"
            body={
              ownerView
                ? 'Buyer messages will appear here.'
                : 'Ask an owner about a property to start an enquiry.'
            }
          />
        )
      ) : visits.length ? (
        visits.map((item) => (
          <Card key={item.id}>
            <Text style={screen.sectionTitle}>
              Property {item.propertyId.replace('property-', '#')}
            </Text>
            <Text style={screen.muted}>
              Requested:{' '}
              {new Date(item.requestedSlots[0] ?? '').toLocaleString()}
            </Text>
            <Text style={screen.statusText}>
              {item.status.replace('-', ' ')}
            </Text>
            {item.response ? (
              <Text style={screen.muted}>{item.response}</Text>
            ) : null}
            {ownerView && item.status === 'requested' ? (
              <>
                <View style={screen.purposeRow}>
                  <Button
                    title="Accept"
                    onPress={() => void respondToVisit(item, 'accepted')}
                    style={screen.halfButton}
                  />
                  <Button
                    title="Decline"
                    variant="outline"
                    onPress={() => void respondToVisit(item, 'declined')}
                    style={screen.halfButton}
                  />
                </View>
                <TextField
                  label="Propose another date"
                  placeholder="YYYY-MM-DD"
                  value={proposalDate}
                  onChangeText={setProposalDate}
                  keyboardType="numbers-and-punctuation"
                />
                <Button
                  title="Propose time"
                  variant="outline"
                  onPress={() =>
                    void respondToVisit(item, 'alternate-proposed')
                  }
                />
              </>
            ) : null}
          </Card>
        ))
      ) : (
        <EmptyCard
          title="No visit requests"
          body={
            ownerView
              ? 'Buyer visit requests will appear here.'
              : 'Request a property visit to track it here.'
          }
        />
      )}
      {error && (enquiries.length || visits.length) ? (
        <Notice
          title="Action could not be completed"
          message={error}
          tone="error"
        />
      ) : null}
    </ScreenFrame>
  );
}

export function NotificationsScreen() {
  const { session } = useAppSession();
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    setLoading(true);
    setError('');
    void mockNotificationService
      .list(session?.userId ?? '')
      .then(setItems)
      .catch((cause: unknown) => setError(errorMessage(cause)))
      .finally(() => setLoading(false));
  }, [session?.userId]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  const markRead = async (item: Notification) => {
    await mockNotificationService.markRead(item.id);
    load();
  };
  return (
    <ScreenFrame contentStyle={screen.content}>
      <AppHeader title="Notifications" back />
      <Heading title="Updates" subtitle="Sample account activity." />
      {loading ? (
        <LoadingCard />
      ) : error ? (
        <ErrorCard message={error} onRetry={load} />
      ) : items.length ? (
        items.map((item) => (
          <Card key={item.id}>
            <Text style={screen.sectionTitle}>{item.title}</Text>
            <Text style={screen.muted}>{item.message}</Text>
            <Text style={screen.dateText}>
              {new Date(item.createdAt).toLocaleString()}
            </Text>
            {!item.read && (
              <Button
                title="Mark as read"
                variant="outline"
                onPress={() => void markRead(item)}
              />
            )}
          </Card>
        ))
      ) : (
        <EmptyCard
          title="You're all caught up"
          body="New listing, enquiry, and visit updates will appear here."
        />
      )}
    </ScreenFrame>
  );
}

type WizardForm = {
  purpose: PropertyPurpose | '';
  type: PropertyType | '';
  title: string;
  city: string;
  locality: string;
  price: string;
  area: string;
  bedrooms: string;
  negotiable: boolean;
  amenities: string[];
  description: string;
  photoNames: string[];
  contactPreference: 'message' | 'email';
  consent: boolean;
};
const wizardTitles = [
  'Purpose & type',
  'Location',
  'Property details',
  'Price & terms',
  'Amenities',
  'Photos',
  'Contact & consent',
  'Preview',
];
const emptyWizard: WizardForm = {
  purpose: '',
  type: '',
  title: '',
  city: '',
  locality: '',
  price: '',
  area: '',
  bedrooms: '',
  negotiable: false,
  amenities: [],
  description: '',
  photoNames: [],
  contactPreference: 'message',
  consent: false,
};

function asDraft(
  form: WizardForm,
  currentStep: number,
): OwnerListingDraftInput {
  return {
    currentStep,
    ...(form.purpose ? { purpose: form.purpose } : {}),
    ...(form.type ? { type: form.type } : {}),
    ...(form.title.trim() ? { title: form.title.trim() } : {}),
    ...(form.city.trim() ? { city: form.city.trim() } : {}),
    ...(form.locality.trim() ? { locality: form.locality.trim() } : {}),
    ...(form.price ? { priceInr: Number(form.price) } : {}),
    ...(form.area ? { areaSqFt: Number(form.area) } : {}),
    ...(form.bedrooms ? { bedrooms: Number(form.bedrooms) } : {}),
    negotiable: form.negotiable,
    amenities: form.amenities,
    ...(form.description.trim()
      ? { description: form.description.trim() }
      : {}),
    photoNames: form.photoNames,
    contactPreference: form.contactPreference,
    consent: form.consent,
  };
}

export function ListingWizardScreen() {
  const { session } = useAppSession();
  const [form, setForm] = useState(emptyWizard);
  const [step, setStep] = useState(1);
  const [draftId, setDraftId] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const update = <K extends keyof WizardForm>(key: K, value: WizardForm[K]) =>
    setForm((current) => ({ ...current, [key]: value }));
  const validate = () => {
    if (step === 1 && (!form.purpose || !form.type))
      return 'Choose a purpose and property type.';
    if (step === 2 && (!form.city.trim() || !form.locality.trim()))
      return 'Enter the city and locality.';
    if (step === 3 && (form.title.trim().length < 4 || Number(form.area) <= 0))
      return 'Enter a listing title and valid area.';
    if (step === 4 && Number(form.price) <= 0)
      return 'Enter a price greater than zero.';
    if (step === 7 && !form.consent)
      return 'Confirm the contact consent to continue.';
    return '';
  };
  const saveDraft = async () => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const draft = await mockPropertyService.saveOwnerDraft(
        session?.userId ?? '',
        asDraft(form, step),
        draftId,
      );
      setDraftId(draft.id);
      setNotice('Draft saved for this demo session.');
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };
  const submit = async () => {
    if (step < wizardTitles.length) {
      const issue = validate();
      if (issue) {
        setError(issue);
        return;
      }
      setStep(step + 1);
      setError('');
      return;
    }
    const input = asDraft(form, step);
    const valid = ownerListingSubmitSchema.safeParse(input);
    if (!valid.success) {
      setError(valid.error.issues[0]?.message ?? 'Check the listing details.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await mockPropertyService.submitOwnerListing(
        session?.userId ?? '',
        input,
        draftId,
      );
      rootNavigationRef.resetRoot({
        index: 0,
        routes: [{ name: 'Main', params: { screen: 'Listings' } }],
      });
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };
  const purposeChoices = (
    <View style={screen.choiceRow}>
      <Choice
        label="For sale"
        selected={form.purpose === 'buy'}
        onPress={() => update('purpose', 'buy')}
      />
      <Choice
        label="For rent"
        selected={form.purpose === 'rent'}
        onPress={() => update('purpose', 'rent')}
      />
    </View>
  );
  const typeChoices = (
    <View style={screen.choiceRow}>
      {(
        [
          ['apartment', 'Flat'],
          ['house-villa', 'House'],
          ['plot', 'Plot'],
        ] as const
      ).map(([value, label]) => (
        <Choice
          key={value}
          label={label}
          selected={form.type === value}
          onPress={() => update('type', value)}
        />
      ))}
    </View>
  );
  return (
    <ScreenFrame contentStyle={screen.content}>
      <AppHeader title="Post a property" back />
      <Heading
        title={`Step ${step} of ${wizardTitles.length}: ${wizardTitles[step - 1]}`}
        subtitle="Your draft is sample data for this session."
      />
      <View style={screen.progressTrack}>
        <View
          style={[
            screen.progressFill,
            { width: `${(step / wizardTitles.length) * 100}%` },
          ]}
        />
      </View>
      {step === 1 ? (
        <>
          <Text style={screen.filterLabel}>Purpose</Text>
          {purposeChoices}
          <Text style={screen.filterLabel}>Property type</Text>
          {typeChoices}
        </>
      ) : null}
      {step === 2 ? (
        <>
          <TextField
            label="City"
            placeholder="Enter city"
            value={form.city}
            onChangeText={(value) => update('city', value)}
          />
          <TextField
            label="Locality"
            placeholder="Enter locality"
            value={form.locality}
            onChangeText={(value) => update('locality', value)}
          />
          <Notice
            title="Location privacy"
            message="Only the approximate locality is shown in public sample listings."
          />
        </>
      ) : null}
      {step === 3 ? (
        <>
          <TextField
            label="Listing title"
            placeholder="For example, bright 2 BHK apartment"
            value={form.title}
            onChangeText={(value) => update('title', value)}
          />
          <TextField
            label="Area (sq ft)"
            keyboardType="number-pad"
            value={form.area}
            onChangeText={(value) => update('area', value)}
          />
          <TextField
            label="Bedrooms / BHK (optional)"
            keyboardType="number-pad"
            value={form.bedrooms}
            onChangeText={(value) => update('bedrooms', value)}
          />
        </>
      ) : null}
      {step === 4 ? (
        <>
          <TextField
            label={
              form.purpose === 'rent'
                ? 'Monthly rent (₹)'
                : 'Expected price (₹)'
            }
            keyboardType="number-pad"
            value={form.price}
            onChangeText={(value) => update('price', value)}
          />
          <Text style={screen.muted}>
            Enter the total amount in Indian rupees.
          </Text>
          <Choice
            label="Price is negotiable"
            selected={form.negotiable}
            onPress={() => update('negotiable', !form.negotiable)}
          />
        </>
      ) : null}
      {step === 5 ? (
        <>
          <Text style={screen.filterLabel}>Amenities</Text>
          <View style={screen.choiceRow}>
            {['Parking', 'Balcony', 'Lift', 'Gym'].map((amenity) => (
              <Choice
                key={amenity}
                label={amenity}
                selected={form.amenities.includes(amenity)}
                onPress={() =>
                  update(
                    'amenities',
                    form.amenities.includes(amenity)
                      ? form.amenities.filter((item) => item !== amenity)
                      : [...form.amenities, amenity],
                  )
                }
              />
            ))}
          </View>
          <TextField
            label="Description"
            multiline
            value={form.description}
            onChangeText={(value) => update('description', value)}
            placeholder="Share useful property details."
          />
        </>
      ) : null}
      {step === 6 ? (
        <>
          <Text style={screen.muted}>
            Photos are filenames only in this frontend demo. Nothing is
            uploaded.
          </Text>
          <Button
            title="Add sample photo"
            variant="outline"
            onPress={() =>
              update('photoNames', [
                ...form.photoNames,
                `Sample photo ${form.photoNames.length + 1}.jpg`,
              ])
            }
          />
          <Text style={screen.sectionTitle}>
            {form.photoNames.length
              ? `${form.photoNames.length} photo(s) · first is cover`
              : 'No photos added'}
          </Text>
          {form.photoNames.map((name, index) => (
            <View key={`${name}-${index}`} style={screen.photoRow}>
              <PropertyPhoto style={screen.photoThumb} />
              <Text style={screen.actionCopy}>
                {name}
                {index === 0 ? ' · Cover' : ''}
              </Text>
              <InlineAction
                title="Remove"
                onPress={() =>
                  update(
                    'photoNames',
                    form.photoNames.filter((_, i) => i !== index),
                  )
                }
              />
            </View>
          ))}
        </>
      ) : null}
      {step === 7 ? (
        <>
          <Text style={screen.filterLabel}>Preferred contact</Text>
          <View style={screen.choiceRow}>
            <Choice
              label="GoBroker message"
              selected={form.contactPreference === 'message'}
              onPress={() => update('contactPreference', 'message')}
            />
            <Choice
              label="Email"
              selected={form.contactPreference === 'email'}
              onPress={() => update('contactPreference', 'email')}
            />
          </View>
          <Choice
            label="I agree to receive enquiries through this demo flow"
            selected={form.consent}
            onPress={() => update('consent', !form.consent)}
          />
          <Text style={screen.muted}>
            No private contact data is shown publicly.
          </Text>
        </>
      ) : null}
      {step === 8 ? (
        <Card>
          <PropertyPhoto style={screen.previewImage} />
          <Text style={screen.sectionTitle}>
            {form.title || 'Your listing title'}
          </Text>
          <Text style={screen.muted}>
            {form.locality || 'Locality'}, {form.city || 'City'}
          </Text>
          <Text style={screen.propertyPrice}>
            {form.price ? formatInr(Number(form.price)) : 'Price not entered'}
          </Text>
          <Text style={screen.statusText}>
            Submitting sends this listing to moderation as Pending review.
          </Text>
        </Card>
      ) : null}
      {!!error && (
        <Notice title="Please check this step" message={error} tone="error" />
      )}
      {!!notice && (
        <Notice title="Draft saved" message={notice} tone="success" />
      )}
      <View style={screen.wizardActions}>
        {step > 1 ? (
          <Button
            title="Back"
            variant="outline"
            onPress={() => {
              setStep((value) => value - 1);
              setError('');
            }}
            style={screen.halfButton}
          />
        ) : null}
        <Button
          title="Save draft"
          variant="outline"
          onPress={() => void saveDraft()}
          loading={busy}
          style={screen.halfButton}
        />
        <Button
          title={step < wizardTitles.length ? 'Continue' : 'Submit for review'}
          onPress={() => void submit()}
          loading={busy}
          style={screen.halfButton}
        />
      </View>
    </ScreenFrame>
  );
}

const screen = StyleSheet.create({
  content: { paddingTop: 10, gap: 14 },
  header: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  headerBrand: { color: colors.primary, fontSize: 20, fontWeight: '700' },
  headerTitle: { color: colors.text, fontSize: 17, fontWeight: '700', flex: 1 },
  sampleTag: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  pageTitle: {
    color: colors.text,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '700',
  },
  greeting: { gap: 4 },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  searchLaunch: {
    height: 52,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchLaunchText: { color: colors.muted, fontSize: 14 },
  purposeRow: { flexDirection: 'row', gap: 10 },
  halfButton: { flex: 1 },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 4,
  },
  propertyCard: {
    minHeight: 112,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: 10,
  },
  propertyImage: { width: 92, height: 92, borderRadius: 10 },
  propertyBody: { flex: 1, gap: 4 },
  propertyPrice: { color: colors.text, fontSize: 16, fontWeight: '700' },
  propertyTitle: { color: colors.text, fontSize: 14, fontWeight: '600' },
  propertySub: { color: colors.muted, fontSize: 12 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 3 },
  tag: {
    color: '#344054',
    backgroundColor: '#F2F4F7',
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 4,
    fontSize: 10,
    textTransform: 'capitalize',
  },
  stateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 80,
  },
  stateText: { color: colors.muted, fontSize: 13 },
  emptyCard: { alignItems: 'center', paddingVertical: 24 },
  emptyIcon: { color: colors.primary, fontSize: 30 },
  emptyTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyBody: { color: colors.muted, textAlign: 'center', lineHeight: 19 },
  filterBlock: { gap: 8 },
  filterLabel: { color: colors.text, fontSize: 14, fontWeight: '600' },
  choiceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  choiceSelected: { backgroundColor: '#EFF4FF', borderColor: colors.primary },
  choiceText: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  choiceTextSelected: { color: colors.primary },
  resultBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: '700' },
  linkText: { color: colors.primary, fontSize: 12, fontWeight: '600' },
  pressed: { opacity: 0.78 },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 14 },
  statsRow: { flexDirection: 'row', gap: 10 },
  statValue: { color: colors.text, fontSize: 23, fontWeight: '700' },
  statLabel: { color: colors.muted, fontSize: 11, textAlign: 'center' },
  actionCard: { flexDirection: 'row', alignItems: 'center' },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF4FF',
  },
  actionCopy: { flex: 1, gap: 3 },
  listingRow: { flexDirection: 'row', alignItems: 'center' },
  listingImage: { width: 72, height: 64, borderRadius: 9 },
  listingStatus: {
    color: colors.secondary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  pendingStatus: { color: colors.warning },
  errorText: { color: colors.danger, fontSize: 12 },
  addIcon: {
    height: 44,
    width: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  profileCard: { alignItems: 'center', paddingVertical: 24 },
  profileAvatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#EFF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailImage: { height: 230 },
  detailTitle: {
    color: colors.text,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
  },
  detailPrice: { color: colors.text, fontSize: 22, fontWeight: '700' },
  statusText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  dateText: { color: colors.muted, fontSize: 11 },
  wizardActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 8,
  },
  progressTrack: {
    height: 6,
    borderRadius: 4,
    backgroundColor: '#E4E7EC',
    overflow: 'hidden',
  },
  progressFill: { height: 6, backgroundColor: colors.primary, borderRadius: 4 },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  photoThumb: { width: 48, height: 48, borderRadius: 7 },
  previewImage: { height: 160 },
});
