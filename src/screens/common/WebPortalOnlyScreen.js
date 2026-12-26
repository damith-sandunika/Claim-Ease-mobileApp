import React from 'react';
import { Image, Linking, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { WEB_BASE_URL } from '../../config/env';
import ScreenLayout from '../../components/ScreenLayout';
import { Button, StatusBadge } from '../../components/UI';
import { COLORS, RADIUS, SHADOW } from '../../theme/tokens';
import { ROLE_LABELS } from '../../utils/constants';

const logoImg = require('../../../assets/claimease-logo.png');

export default function WebPortalOnlyScreen() {
  const { user, branding, logout } = useAuth();

  return (
    <ScreenLayout
      headerTitle={branding?.company_name || 'ClaimEase Insurance'}
      headerSubtitle="Back-Office Web Portal Access"
    >
      <View style={[styles.card, SHADOW.header]}>
        <View style={styles.logoWrap}>
          <Image source={logoImg} style={styles.logo} resizeMode="contain" />
        </View>

        <View style={styles.iconBadge}>
          <Ionicons name="desktop-outline" size={26} color={COLORS.navy} />
        </View>

        <Text style={styles.title}>Back-Office Web Portal Only</Text>

        <View style={styles.userPill}>
          <Text style={styles.userName}>{user?.fullName}</Text>
          <StatusBadge status="ACTIVE" label={ROLE_LABELS[user?.role] || user?.role} />
        </View>

        <Text style={styles.desc}>
          For security and governance, the ClaimEase Mobile App is dedicated to on-the-road and external roles (Policyholders, Field Assessors, and Approved Garages).
        </Text>

        <View style={styles.infoBox}>
          <Ionicons name="shield-checkmark" size={18} color={COLORS.primary} style={{ marginTop: 1 }} />
          <Text style={styles.infoText}>
            Please use the ClaimEase Web Portal for multi-quote comparison, financial approvals, A4 document printing, and system administration.
          </Text>
        </View>

        <View style={styles.actions}>
          <Button
            title="Open Web Portal (claim.dsrzone.com)"
            variant="navy"
            size="lg"
            icon={<Ionicons name="globe-outline" size={18} color="#ffffff" />}
            onPress={() => Linking.openURL(WEB_BASE_URL)}
          />
          <Button
            title="Sign Out & Switch Account"
            variant="secondary"
            size="lg"
            icon={<Ionicons name="log-out-outline" size={18} color={COLORS.textSecondary} />}
            onPress={logout}
          />
        </View>
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 22,
    alignItems: 'center',
    marginTop: 10,
  },
  logoWrap: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  logo: { width: 46, height: 46 },
  iconBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.navy,
    textAlign: 'center',
  },
  userPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    marginBottom: 14,
  },
  userName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  desc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 14,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 18,
    width: '100%',
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.navy,
    fontWeight: '600',
    lineHeight: 17,
  },
  actions: {
    width: '100%',
    gap: 10,
  },
});
