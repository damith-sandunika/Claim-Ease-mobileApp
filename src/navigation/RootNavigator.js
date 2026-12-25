import React, { useEffect, useRef, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppState, StyleSheet, View } from 'react-native';

import { useAuth } from '../context/AuthContext';
import { notificationApi } from '../api';
import {
  setupPushNotifications,
  showLocalPushBanner,
  subscribeNotificationTap,
} from '../services/pushNotifications';
import { COLORS, RADIUS } from '../theme/tokens';
import { ROLES } from '../utils/constants';
import AppHeader from '../components/AppHeader';
import { LoadingView } from '../components/UI';

import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import NotificationsScreen from '../screens/common/NotificationsScreen';
import ProfileScreen from '../screens/common/ProfileScreen';
import ClaimDetailScreen from '../screens/common/ClaimDetailScreen';

import PolicyholderDashboardScreen from '../screens/policyholder/PolicyholderDashboardScreen';
import PolicyholderVehiclesScreen from '../screens/policyholder/PolicyholderVehiclesScreen';
import PolicyholderClaimsScreen from '../screens/policyholder/PolicyholderClaimsScreen';
import ReportAccidentScreen from '../screens/policyholder/ReportAccidentScreen';

import AssessorOverviewScreen from '../screens/assessor/AssessorOverviewScreen';
import AssessorCasesListScreen from '../screens/assessor/AssessorCasesListScreen';
import AssessorCaseDetailScreen from '../screens/assessor/AssessorCaseDetailScreen';

import GarageOverviewScreen from '../screens/garage/GarageOverviewScreen';
import GarageRequestsListScreen from '../screens/garage/GarageRequestsListScreen';
import GarageEstimateFormScreen from '../screens/garage/GarageEstimateFormScreen';

import SystemDashboardScreen from '../screens/staff/SystemDashboardScreen';
import ClaimsQueueScreen from '../screens/staff/ClaimsQueueScreen';
import PendingApprovalsScreen from '../screens/staff/PendingApprovalsScreen';
import AdminDirectoryScreen from '../screens/staff/AdminDirectoryScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  OverviewTab: ['grid', 'grid-outline'],
  HomeTab: ['grid', 'grid-outline'],
  VehiclesTab: ['car-sport', 'car-sport-outline'],
  MyClaimsTab: ['document-text', 'document-text-outline'],
  PendingTab: ['time', 'time-outline'],
  CompletedTab: ['checkmark-done-circle', 'checkmark-done-circle-outline'],
  GaragePendingTab: ['pricetag', 'pricetag-outline'],
  GarageAwardedTab: ['construct', 'construct-outline'],
  OfficerPendingTab: ['time', 'time-outline'],
  ClaimsTab: ['document-text', 'document-text-outline'],
  ApprovalsTab: ['checkmark-done-circle', 'checkmark-done-circle-outline'],
  ManageTab: ['layers', 'layers-outline'],
  ProfileTab: ['person-circle', 'person-circle-outline'],
};

function RoleTabs({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);
  const seenIdsRef = useRef(new Set());
  const initializedRef = useRef(false);

  useEffect(() => {
    let active = true;
    setupPushNotifications().catch(() => {});

    const unsubTap = subscribeNotificationTap((claimId) => {
      if (claimId) {
        navigation.navigate('ClaimDetail', { claimId });
      } else {
        navigation.navigate('Notifications');
      }
    });

    const syncNotifications = async () => {
      try {
        const list = await notificationApi.list();
        if (!active || !Array.isArray(list)) return;

        const unreadList = list.filter((n) => !n.isRead);
        setUnread(unreadList.length);

        if (!initializedRef.current) {
          list.forEach((n) => seenIdsRef.current.add(n.id));
          initializedRef.current = true;
          return;
        }

        const fresh = unreadList.filter((n) => !seenIdsRef.current.has(n.id));
        for (const item of fresh.slice(0, 3)) {
          seenIdsRef.current.add(item.id);
          await showLocalPushBanner({
            title: item.title || 'ClaimEase Alert',
            body: item.message || 'You have a new claim update.',
            claimId: item.claimId || null,
          });
        }
        list.forEach((n) => seenIdsRef.current.add(n.id));
      } catch {
        // ignore transient network errors during background poll
      }
    };

    syncNotifications();
    const interval = setInterval(syncNotifications, 15000);
    const unsubFocus = navigation.addListener('focus', syncNotifications);
    const appStateSub = AppState.addEventListener('change', (state) => {
      if (state === 'active') syncNotifications();
    });

    return () => {
      active = false;
      clearInterval(interval);
      unsubTap();
      unsubFocus();
      appStateSub.remove();
    };
  }, [navigation]);

  const role = user?.role;
  const bottomInset = Math.max(insets.bottom, 10);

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
          tabBarShowLabel: false,
          tabBarActiveTintColor: COLORS.navy,
          tabBarInactiveTintColor: COLORS.textSubtle,
          tabBarStyle: {
            backgroundColor: '#ffffff',
            borderTopWidth: 1,
            borderTopColor: '#eef2f6',
            height: 54 + bottomInset,
            paddingBottom: bottomInset,
            paddingTop: 6,
            elevation: 6,
            shadowColor: '#0f172a',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.05,
            shadowRadius: 6,
          },
          tabBarIcon: ({ color, focused }) => {
            const pair = TAB_ICONS[route.name] || ['ellipse', 'ellipse-outline'];
            return (
              <View style={styles.iconWrap}>
                <View style={[styles.iconCircle, focused && styles.iconCircleActive]}>
                  <Ionicons
                    name={focused ? pair[0] : pair[1]}
                    size={focused ? 23 : 22}
                    color={color}
                  />
                </View>
                <View style={[styles.activeBar, focused && styles.activeBarVisible]} />
              </View>
            );
          },
        })}
      >
        {/* POLICYHOLDER — 4 Interactive Tabs */}
        {role === ROLES.POLICYHOLDER && (
          <>
            <Tab.Screen name="HomeTab" component={PolicyholderDashboardScreen} options={{ title: 'Overview' }} />
            <Tab.Screen name="VehiclesTab" component={PolicyholderVehiclesScreen} options={{ title: 'Vehicles' }} />
            <Tab.Screen name="MyClaimsTab" component={PolicyholderClaimsScreen} options={{ title: 'My Claims' }} />
          </>
        )}

        {/* FIELD ASSESSOR — 4 Interactive Tabs: Overview, Pending, Completed, Profile */}
        {role === ROLES.ASSESSOR && (
          <>
            <Tab.Screen name="OverviewTab" component={AssessorOverviewScreen} options={{ title: 'Overview' }} />
            <Tab.Screen
              name="PendingTab"
              component={AssessorCasesListScreen}
              initialParams={{ mode: 'PENDING' }}
              options={{ title: 'Pending' }}
            />
            <Tab.Screen
              name="CompletedTab"
              component={AssessorCasesListScreen}
              initialParams={{ mode: 'COMPLETED' }}
              options={{ title: 'Completed' }}
            />
          </>
        )}

        {/* APPROVED GARAGE — 4 Interactive Tabs: Overview, Pending, Awarded, Profile */}
        {role === ROLES.GARAGE && (
          <>
            <Tab.Screen name="OverviewTab" component={GarageOverviewScreen} options={{ title: 'Overview' }} />
            <Tab.Screen
              name="GaragePendingTab"
              component={GarageRequestsListScreen}
              initialParams={{ mode: 'PENDING' }}
              options={{ title: 'Pending' }}
            />
            <Tab.Screen
              name="GarageAwardedTab"
              component={GarageRequestsListScreen}
              initialParams={{ mode: 'AWARDED' }}
              options={{ title: 'Awarded' }}
            />
          </>
        )}

        {/* CLAIMS OFFICER — 4 Interactive Tabs: Overview, Pending, All Claims, Profile */}
        {role === ROLES.CLAIMS_OFFICER && (
          <>
            <Tab.Screen name="HomeTab" component={SystemDashboardScreen} options={{ title: 'Overview' }} />
            <Tab.Screen
              name="OfficerPendingTab"
              component={ClaimsQueueScreen}
              initialParams={{ initialFilter: 'ASSESSMENT_SUBMITTED', title: 'Pending Review' }}
              options={{ title: 'Pending' }}
            />
            <Tab.Screen name="ClaimsTab" component={ClaimsQueueScreen} options={{ title: 'All Claims' }} />
          </>
        )}

        {/* CLAIMS MANAGER & ADMIN — 5 Interactive Tabs */}
        {[ROLES.CLAIMS_MANAGER, ROLES.ADMIN].includes(role) && (
          <>
            <Tab.Screen name="HomeTab" component={SystemDashboardScreen} options={{ title: 'Overview' }} />
            <Tab.Screen name="ClaimsTab" component={ClaimsQueueScreen} options={{ title: 'Claims' }} />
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
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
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

const styles = StyleSheet.create({
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 42,
    height: 34,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleActive: {
    backgroundColor: 'rgba(3, 43, 86, 0.08)',
  },
  activeBar: {
    width: 18,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: 'transparent',
    marginTop: 3,
  },
  activeBarVisible: {
    backgroundColor: COLORS.navy,
  },
});
