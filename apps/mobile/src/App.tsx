import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useAppSession } from './context';
import { colors } from './components/ui';
import { AuthNavigator } from './features/auth/AuthScreens';
import {
  EnquiriesScreen,
  ListingWizardScreen,
  NotificationsScreen,
  PropertyDetailScreen,
  VisitsScreen,
} from './features/workspace/WorkspaceScreens';
import { MainTabs } from './navigation/MainTabs';
import { rootNavigationRef } from './navigation/ref';
import type { RootStackParamList } from './navigation/types';

const Stack = createNativeStackNavigator<RootStackParamList>();

function AppNavigator() {
  const { session, setSession } = useAppSession();
  return (
    <NavigationContainer ref={rootNavigationRef}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="Main">
          {() =>
            session ? (
              <MainTabs session={session} />
            ) : (
              <AuthNavigator onSession={setSession} />
            )
          }
        </Stack.Screen>
        <Stack.Screen name="SignInGate">
          {({ route }) => (
            <AuthNavigator
              onSession={(nextSession) => {
                setSession(nextSession);
                rootNavigationRef.resetRoot({
                  index: 1,
                  routes: [
                    { name: 'Main' },
                    { name: 'PropertyDetail', params: route.params },
                  ],
                });
              }}
            />
          )}
        </Stack.Screen>
        {session && (
          <>
            <Stack.Screen
              name="PropertyDetail"
              component={PropertyDetailScreen}
            />
            <Stack.Screen
              name="ListingWizard"
              component={ListingWizardScreen}
            />
            <Stack.Screen name="Enquiries" component={EnquiriesScreen} />
            <Stack.Screen name="Visits" component={VisitsScreen} />
            <Stack.Screen
              name="Notifications"
              component={NotificationsScreen}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [session, setSession] = useState<
    import('./navigation/types').AppSession | null
  >(null);
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AppProvider value={{ session, setSession }}>
        <AppNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}
