import React from 'react';
import { Image, Platform, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS } from '../theme/tokens';
import { ROLE_LABELS } from '../utils/constants';

const logoImg = require('../../assets/claimease-logo.png');

export default function AppHeader({ onNotificationsPress, unreadCount = 0 }) {
  const insets = useSafeAreaInsets();
  const { user, branding } = useAuth();
  const topPad = Math.max(insets.top, Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0);

  return (
    <View style={[styles.header, { paddingTop: topPad + 10 }]}>
      <View style={styles.brandRow}>
        <View style={styles.logoWrap}>
          <Image source={logoImg} style={styles.logo} resizeMode="contain" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.brandName} numberOfLines={1}>
            {branding?.company_name || 'ClaimEase Insurance'}
          </Text>
          <View style={styles.roleRow}>
            <View style={styles.rolePill}>
              <Text style={styles.rolePillText} numberOfLines={1}>
                {ROLE_LABELS[user?.role] || user?.role}
              </Text>
            </View>
            <Text style={styles.userName} numberOfLines={1}>
              {user?.fullName}
            </Text>
          </View>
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
    paddingHorizontal: 16,
    paddingBottom: 13,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.maroon,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoWrap: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: '#ffffff',
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 32,
    height: 32,
  },
  brandName: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  rolePill: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  rolePillText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  userName: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  bellBtn: {
    width: 40,
    height: 40,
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
