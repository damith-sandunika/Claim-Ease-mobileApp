import React from 'react';
import { Image, Platform, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { resolveFileUrl } from '../config/env';
import { COLORS, RADIUS, SHADOW } from '../theme/tokens';
import { ROLE_LABELS } from '../utils/constants';

const logoImg = require('../../assets/claimease-logo.png');

export default function AppHeader({ onNotificationsPress, unreadCount = 0 }) {
  const insets = useSafeAreaInsets();
  const { user, branding } = useAuth();
  const topPad = Math.max(insets.top, Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0);

  return (
    <View style={styles.outerWrap}>
      <View style={[styles.header, SHADOW.header, { paddingTop: topPad + 12 }]}>
        {/* Subtle decorative diagonal ribbons inside Navy Header */}
        <View style={styles.decorLayer} pointerEvents="none">
          <View style={styles.decorCircleLg} />
          <View style={styles.decorDiamond} />
        </View>

        <View style={styles.brandRow}>
          <View style={styles.logoWrap}>
            <Image source={logoImg} style={styles.logo} resizeMode="contain" />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.brandName} numberOfLines={1}>
              {branding?.company_name || 'ClaimEase Insurance'}
            </Text>
            <View style={styles.metaRow}>
              <View style={styles.rolePill}>
                <View style={styles.onlineDot} />
                <Text style={styles.rolePillText} numberOfLines={1}>
                  {ROLE_LABELS[user?.role] || user?.role}
                </Text>
              </View>
              <Text style={styles.userName} numberOfLines={1}>
                {user?.fullName}
              </Text>
            </View>
          </View>

          {user?.profileImageUrl ? (
            <Image
              source={{ uri: resolveFileUrl(user.profileImageUrl) }}
              style={styles.headerAvatar}
            />
          ) : null}

          {onNotificationsPress && (
            <TouchableOpacity onPress={onNotificationsPress} style={styles.bellBtn} activeOpacity={0.75}>
              <Ionicons name="notifications-outline" size={21} color="#ffffff" />
              {unreadCount > 0 && (
                <View style={styles.badgeDot}>
                  <Text style={styles.badgeNum}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Refined bottom maroon brand accent strip */}
        <View style={styles.maroonStrip} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrap: {
    backgroundColor: COLORS.bg,
  },
  header: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 16,
    paddingBottom: 15,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  decorLayer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  decorCircleLg: {
    position: 'absolute',
    right: -34,
    top: -36,
    width: 136,
    height: 136,
    borderRadius: 68,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  decorDiamond: {
    position: 'absolute',
    right: 60,
    bottom: -30,
    width: 68,
    height: 68,
    borderRadius: 12,
    backgroundColor: 'rgba(59,130,246,0.12)',
    transform: [{ rotate: '45deg' }],
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    zIndex: 2,
  },
  logoWrap: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.lg,
    backgroundColor: '#ffffff',
    padding: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  logo: {
    width: 32,
    height: 32,
  },
  headerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.45)',
    backgroundColor: '#1e3a8a',
  },
  brandName: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 4,
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#34d399',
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
    width: 42,
    height: 42,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badgeDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: COLORS.maroon,
    borderWidth: 1.5,
    borderColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeNum: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
  },
  maroonStrip: {
    position: 'absolute',
    bottom: 0,
    left: 24,
    right: 24,
    height: 3,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    backgroundColor: COLORS.maroon,
  },
});
