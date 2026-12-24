import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { buyerTabConfig, ownerTabConfig } from './tabConfig';
import { colors } from '../components/ui';
import type { AppSession } from './types';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabs({ session }: { session: AppSession }) {
  const listingRole =
    session.role === 'owner' ||
    session.role === 'broker' ||
    session.role === 'builder';
  const tabs = listingRole ? ownerTabConfig : buyerTabConfig;
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginBottom: 3 },
        tabBarStyle: {
          height: 62,
          paddingTop: 6,
          borderTopColor: colors.divider,
          backgroundColor: colors.surface,
        },
      }}
    >
      {tabs.map(({ name, label, icon: Icon, component }) => (
        <Tab.Screen
          key={name}
          name={name}
          component={component}
          options={{
            tabBarLabel: label,
            tabBarButtonTestID: `tab-${name.toLowerCase()}`,
            tabBarIcon: ({ color, size }) => (
              <Icon color={color} size={size} strokeWidth={2} />
            ),
          }}
        />
      ))}
    </Tab.Navigator>
  );
}
