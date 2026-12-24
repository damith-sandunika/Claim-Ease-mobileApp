import React from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { WEB_BASE_URL } from '../../config/env';
import PageTitleBanner from '../../components/PageTitleBanner';
import { Button, Card, InfoRow, StatusBadge } from '../../components/UI';
import { COLORS, RADIUS } from '../../theme/tokens';
import { ROLE_LABELS } from '../../utils/constants';

export default function ProfileScreen() {
  const { user, branding, logout } = useAuth();

  const confirmLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out of ClaimEase?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <PageTitleBanner
        title="My Profile & Account"
        subtitle="Account details, role permissions, and portal links"
      />

      <Card>
        <View style={styles.avatarRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(user?.fullName || 'U').slice(0, 2).toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{user?.fullName}</Text>
            <Text style={styles.email}>{user?.email}</Text>
            <View style={{ marginTop: 6 }}>
              <StatusBadge status="ACTIVE" label={ROLE_LABELS[user?.role] || user?.role} />
            </View>
          </View>
        </View>
      </Card>

      <Card title="Contact & Identity">
        <InfoRow label="Phone" value={user?.phone} />
        <InfoRow label="NIC Number" value={user?.nicNumber} />
        <InfoRow label="Address" value={user?.address} />
        <InfoRow label="Role" value={ROLE_LABELS[user?.role] || user?.role} />
      </Card>

      <Card title="ClaimEase Support & Web Portal">
        <InfoRow label="Company" value={branding?.company_name} />
        <InfoRow label="24/7 Hotline" value={branding?.support_hotline} />
        <InfoRow label="Support Email" value={branding?.support_email} />
        <View style={styles.btnStack}>
          <Button
            title="Open Web Portal (claim.dsrzone.com)"
            variant="secondary"
            icon={<Ionicons name="globe-outline" size={16} color={COLORS.textSecondary} />}
            onPress={() => Linking.openURL(WEB_BASE_URL)}
          />
          <Button
            title="Sign Out"
            variant="danger"
            icon={<Ionicons name="log-out-outline" size={16} color="#ffffff" />}
            onPress={confirmLogout}
          />
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 14, paddingBottom: 32 },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#ffffff', fontSize: 20, fontWeight: '800' },
  name: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  email: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  btnStack: { marginTop: 14, gap: 10 },
});
