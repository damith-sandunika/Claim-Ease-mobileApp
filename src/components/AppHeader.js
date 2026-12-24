import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS } from '../theme/tokens';
import { ROLE_LABELS } from '../utils/constants';

const logoImg = require('../../assets/claimease-logo.png');

// Brand Navy Top Header matching ClaimEase Web Sidebar/Topbar Identity
export default function AppHeader({ onNotificationsPress, unreadCount = 0 }) {
  const insets = useSafeAreaInsets();
  const { user, branding } = useAuth();

  return (
    <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) + 6 }]}>
      <View style={styles.brandRow}>
        <View style={styles.logoWrap}>
          <Image source={logoImg} style={styles.logo} resizeMode="contain" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.brandName} numberOfLines={1}>
            {branding?.company_name || 'ClaimEase'}
          </Text>
          <Text style={styles.roleTag} numberOfLines={1}>
            {ROLE_LABELS[user?.role] || user?.role} • {user?.fullName}
          </Text>
        </View>
        {onNotificationsPress && (
          <TouchableOpacity onPress={onNotificationsPress} style={styles.bellBtn} activeOpacity={0.75}>
            <Ionicons name="notifications-outline" size={20} color="#ffffff" />
            {unreadCount > 0 && (
              <View style={styles.badgeDot}>
                <Text style={styles.badgeNum}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 14,
    paddingBottom: 11,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.maroon,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoWrap: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: '#ffffff',
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 30,
    height: 30,
  },
  brandName: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  roleTag: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  bellBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badgeDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.maroon,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeNum: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
  },
});
