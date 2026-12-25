import React from 'react';
import { Alert, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { WEB_BASE_URL } from '../../config/env';
import { setupPushNotifications, showLocalPushBanner } from '../../services/pushNotifications';
import ScreenLayout from '../../components/ScreenLayout';
import { Button, Card } from '../../components/UI';
import { COLORS, RADIUS, SHADOW } from '../../theme/tokens';
import { ROLE_LABELS } from '../../utils/constants';

function ProfileRow({ icon, iconBg, iconColor, label, value, onPress = null }) {
  const Container = onPress ? TouchableOpacity : View;
  return (
    <Container
      onPress={onPress}
      activeOpacity={0.7}
      style={styles.rowItem}
    >
      <View style={[styles.rowIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue} numberOfLines={2}>{value || 'Not provided'}</Text>
      </View>
      {onPress && <Ionicons name="chevron-forward" size={16} color={COLORS.textSubtle} />}
    </Container>
  );
}

export default function ProfileScreen() {
  const { user, branding, logout } = useAuth();

  const initials = (user?.fullName || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0])
    .join('')
    .toUpperCase();

  const confirmLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out of ClaimEase?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <ScreenLayout>
      {/* Premium Brand Navy Profile Hero */}
      <View style={[styles.heroCard, SHADOW.header]}>
        <View style={styles.decorCircle} pointerEvents="none" />
        <View style={styles.avatarRing}>
          <View style={styles.avatarInner}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.statusDot} />
        </View>

        <Text style={styles.heroName}>{user?.fullName}</Text>
        <Text style={styles.heroEmail}>{user?.email}</Text>

        <View style={styles.roleBadge}>
          <Ionicons name="shield-checkmark" size={13} color="#93c5fd" />
          <Text style={styles.roleBadgeText}>{ROLE_LABELS[user?.role] || user?.role}</Text>
        </View>

        {/* Quick Contact Action Pills */}
        <View style={styles.quickPillRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.quickPill}
            onPress={() => Linking.openURL(`tel:${branding?.support_hotline || '+94112000000'}`)}
          >
            <Ionicons name="call" size={16} color="#ffffff" />
            <Text style={styles.quickPillText}>24/7 Hotline</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.quickPill}
            onPress={() => Linking.openURL(WEB_BASE_URL)}
          >
            <Ionicons name="globe-outline" size={16} color="#ffffff" />
            <Text style={styles.quickPillText}>Web Portal</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Account & Identity Card */}
      <Card title="Account Information" subtitle="Your verified ClaimEase profile details">
        <ProfileRow
          icon="call-outline"
          iconBg={COLORS.primarySoft}
          iconColor={COLORS.primary}
          label="Mobile Number"
          value={user?.phone}
        />
        <ProfileRow
          icon="card-outline"
          iconBg={COLORS.indigoBg}
          iconColor={COLORS.indigo}
          label="NIC / Registration"
          value={user?.nicNumber}
        />
        <ProfileRow
          icon="location-outline"
          iconBg={COLORS.emeraldBg}
          iconColor={COLORS.emerald}
          label="Address"
          value={user?.address}
        />
        <ProfileRow
          icon="briefcase-outline"
          iconBg={COLORS.amberBg}
          iconColor={COLORS.amber}
          label="Assigned Role"
          value={ROLE_LABELS[user?.role] || user?.role}
        />
      </Card>

      {/* Support & System Card */}
      <Card title="Support & Help Center" subtitle={branding?.company_name || 'ClaimEase Insurance'}>
        <ProfileRow
          icon="headset-outline"
          iconBg={COLORS.roseBg}
          iconColor={COLORS.rose}
          label="24/7 Accident Hotline"
          value={branding?.support_hotline || '+94 11 200 0000'}
          onPress={() => Linking.openURL(`tel:${branding?.support_hotline || '+94112000000'}`)}
        />
        <ProfileRow
          icon="mail-outline"
          iconBg={COLORS.cyanBg}
          iconColor={COLORS.cyan}
          label="Support Email"
          value={branding?.support_email || 'support@claimease.lk'}
          onPress={() => Linking.openURL(`mailto:${branding?.support_email || 'support@claimease.lk'}`)}
        />
        <ProfileRow
          icon="notifications-outline"
          iconBg={COLORS.violetBg}
          iconColor={COLORS.violet}
          label="Push Notifications"
          value="Tap to test native phone alert"
          onPress={async () => {
            const res = await setupPushNotifications();
            if (!res.granted) {
              Alert.alert('Permission Needed', 'Please enable Notifications for ClaimEase in your phone settings.');
              return;
            }
            await showLocalPushBanner({
              title: 'ClaimEase Live Alerts Active',
              body: 'You will receive real-time claim assignments, approvals & payout alerts here!',
            });
          }}
        />
        <ProfileRow
          icon="globe-outline"
          iconBg={COLORS.primarySoft}
          iconColor={COLORS.navy}
          label="ClaimEase Web Portal"
          value="claim.dsrzone.com"
          onPress={() => Linking.openURL(WEB_BASE_URL)}
        />
      </Card>

      {/* Sign Out Button & Footer */}
      <Button
        title="Sign Out of ClaimEase"
        variant="danger"
        size="lg"
        icon={<Ionicons name="log-out-outline" size={18} color="#ffffff" />}
        onPress={confirmLogout}
        style={{ marginTop: 2 }}
      />

      <Text style={styles.versionText}>
        ClaimEase Mobile • v1.0.0 • Connected to Live Cloud
      </Text>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: COLORS.navy,
    borderRadius: RADIUS.xl,
    padding: 20,
    alignItems: 'center',
    marginBottom: 14,
    overflow: 'hidden',
    position: 'relative',
    borderBottomWidth: 3,
    borderBottomColor: COLORS.maroon,
  },
  decorCircle: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  avatarRing: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 2.5,
    borderColor: 'rgba(147, 197, 253, 0.5)',
    padding: 4,
    position: 'relative',
    marginBottom: 12,
  },
  avatarInner: {
    flex: 1,
    borderRadius: 34,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.navy,
  },
  statusDot: {
    position: 'absolute',
    right: 3,
    bottom: 3,
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: '#10b981',
    borderWidth: 2.5,
    borderColor: COLORS.navy,
  },
  heroName: {
    fontSize: 19,
    fontWeight: '800',
    color: '#ffffff',
    textAlign: 'center',
  },
  heroEmail: {
    fontSize: 12,
    color: '#cbd5e1',
    marginTop: 3,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginTop: 10,
  },
  roleBadgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  quickPillRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
    width: '100%',
  },
  quickPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    borderRadius: RADIUS.md,
    paddingVertical: 10,
  },
  quickPillText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surface,
  },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  rowValue: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 2,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 11,
    color: COLORS.textSubtle,
    fontWeight: '600',
    marginTop: 16,
  },
});
