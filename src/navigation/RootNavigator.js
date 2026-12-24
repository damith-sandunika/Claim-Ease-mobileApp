import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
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
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    notificationApi.unreadCount().then((c) => setUnread(c || 0)).catch(() => {});
  }, []);

  const role = user?.role;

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
            borderTopColor: COLORS.border,
            height: 60,
            paddingBottom: 6,
            paddingTop: 6,
          },
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '700',
          },
          tabBarIcon: ({ color, size }) => {
            const icons = {
              HomeTab: 'grid-outline',
              ReportTab: 'add-circle-outline',
              CasesTab: 'clipboard-outline',
              GarageTab: 'build-outline',
              ClaimsTab: 'document-text-outline',
              ApprovalsTab: 'checkmark-done-outline',
              ManageTab: 'layers-outline',
              ProfileTab: 'person-circle-outline',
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
      <Stack.Navigator screenOptions={{ headerShown: false }}>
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
