import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { useAuth } from '../context/AuthContext';
import { notificationApi } from '../api';
import { COLORS } from '../theme/tokens';
import { ROLES } from '../utils/constants';
import AppHeader from '../components/AppHeader';
import { LoadingView } from '../components/UI';

import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import NotificationsScreen from '../screens/common/NotificationsScreen';
import ProfileScreen from '../screens/common/ProfileScreen';
import ClaimDetailScreen from '../screens/common/ClaimDetailScreen';

import PolicyholderDashboardScreen from '../screens/policyholder/PolicyholderDashboardScreen';
import ReportAccidentScreen from '../screens/policyholder/ReportAccidentScreen';
import AssessorDashboardScreen from '../screens/assessor/AssessorDashboardScreen';
import AssessorCaseDetailScreen from '../screens/assessor/AssessorCaseDetailScreen';
import GarageDashboardScreen from '../screens/garage/GarageDashboardScreen';
import GarageEstimateFormScreen from '../screens/garage/GarageEstimateFormScreen';
import SystemDashboardScreen from '../screens/staff/SystemDashboardScreen';
import ClaimsQueueScreen from '../screens/staff/ClaimsQueueScreen';
import PendingApprovalsScreen from '../screens/staff/PendingApprovalsScreen';
import AdminDirectoryScreen from '../screens/staff/AdminDirectoryScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function RoleTabs({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const fetchUnread = () => {
      notificationApi.unreadCount().then((c) => setUnread(c || 0)).catch(() => {});
    };
    fetchUnread();
    const unsub = navigation.addListener('focus', fetchUnread);
    return unsub;
  }, [navigation]);

  const role = user?.role;
  const bottomInset = Math.max(insets.bottom, 8);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <AppHeader
        unreadCount={unread}
        onNotificationsPress={() => {
          setUnread(0);
          navigation.navigate('Notifications');
        }}
      />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: COLORS.navy,
          tabBarInactiveTintColor: COLORS.textMuted,
          tabBarStyle: {
            backgroundColor: '#ffffff',
            borderTopWidth: 1,
            borderTopColor: COLORS.border,
            height: 58 + bottomInset,
            paddingBottom: bottomInset,
            paddingTop: 7,
          },
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '700',
            marginTop: 2,
          },
          tabBarIcon: ({ color, size, focused }) => {
            const icons = {
              HomeTab: focused ? 'grid' : 'grid-outline',
              ReportTab: focused ? 'add-circle' : 'add-circle-outline',
              CasesTab: focused ? 'clipboard' : 'clipboard-outline',
              GarageTab: focused ? 'build' : 'build-outline',
              ClaimsTab: focused ? 'document-text' : 'document-text-outline',
              ApprovalsTab: focused ? 'checkmark-done-circle' : 'checkmark-done-circle-outline',
              ManageTab: focused ? 'layers' : 'layers-outline',
              ProfileTab: focused ? 'person-circle' : 'person-circle-outline',
            };
            return <Ionicons name={icons[route.name] || 'ellipse-outline'} size={size} color={color} />;
          },
        })}
      >
        {role === ROLES.POLICYHOLDER && (
          <>
            <Tab.Screen name="HomeTab" component={PolicyholderDashboardScreen} options={{ title: 'Dashboard' }} />
            <Tab.Screen name="ReportTab" component={ReportAccidentScreen} options={{ title: 'Report' }} />
          </>
        )}

        {role === ROLES.ASSESSOR && (
          <Tab.Screen name="CasesTab" component={AssessorDashboardScreen} options={{ title: 'My Cases' }} />
        )}

        {role === ROLES.GARAGE && (
          <Tab.Screen name="GarageTab" component={GarageDashboardScreen} options={{ title: 'Requests' }} />
        )}

        {[ROLES.CLAIMS_OFFICER, ROLES.CLAIMS_MANAGER, ROLES.ADMIN].includes(role) && (
          <>
            <Tab.Screen name="HomeTab" component={SystemDashboardScreen} options={{ title: 'Dashboard' }} />
            <Tab.Screen name="ClaimsTab" component={ClaimsQueueScreen} options={{ title: 'Claims' }} />
          </>
        )}

        {[ROLES.CLAIMS_MANAGER, ROLES.ADMIN].includes(role) && (
          <>
            <Tab.Screen name="ApprovalsTab" component={PendingApprovalsScreen} options={{ title: 'Approvals' }} />
            <Tab.Screen name="ManageTab" component={AdminDirectoryScreen} options={{ title: 'Manage' }} />
          </>
        )}

        <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: 'Profile' }} />
      </Tab.Navigator>
    </View>
  );
}

export default function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingView text="Connecting to ClaimEase..." />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        {!user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={RoleTabs} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
            <Stack.Screen name="ClaimDetail" component={ClaimDetailScreen} />
            <Stack.Screen name="ReportAccident" component={ReportAccidentScreen} />
            <Stack.Screen name="AssessorCaseDetail" component={AssessorCaseDetailScreen} />
            <Stack.Screen name="GarageEstimateForm" component={GarageEstimateFormScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
