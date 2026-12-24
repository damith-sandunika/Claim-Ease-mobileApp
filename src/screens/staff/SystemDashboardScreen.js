import React, { useCallback, useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { approvalApi, claimApi, garageApi, policyApi, suspiciousApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import PageTitleBanner from '../../components/PageTitleBanner';
import { Button, Card, LoadingView, StatCard, StatusBadge } from '../../components/UI';
import { COLORS, RADIUS } from '../../theme/tokens';
import { formatDate, formatRs, ROLES } from '../../utils/constants';

export default function SystemDashboardScreen({ navigation }) {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    claims: [],
    policiesCount: 0,
    garagesCount: 0,
    pendingApprovals: 0,
    suspiciousCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [claims, policies, garages, approvals, suspicious] = await Promise.all([
        claimApi.list().catch(() => []),
        policyApi.getAll().catch(() => []),
        garageApi.getAll().catch(() => []),
        approvalApi.getPending().catch(() => []),
        suspiciousApi.getFlagged().catch(() => []),
      ]);
      setStats({
        claims: claims || [],
        policiesCount: (policies || []).length,
        garagesCount: (garages || []).filter((g) => g.isApproved).length,
        pendingApprovals: (approvals || []).length,
        suspiciousCount: (suspicious || []).length,
      });
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
    const unsub = navigation.addListener('focus', load);
    return unsub;
  }, [load, navigation]);

  if (loading) return <LoadingView text="Loading system overview..." />;

  const activeClaims = stats.claims.filter((c) => !['PAID', 'REJECTED'].includes(c.status));
  const settledTotal = stats.claims
    .filter((c) => c.status === 'PAID')
    .reduce((sum, c) => sum + (Number(c.approvedAmount) || 0), 0);

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
    >
      <PageTitleBanner
        title="System Dashboard"
        subtitle={`Welcome back, ${user?.fullName} — Live operational overview`}
      />

      <View style={styles.grid}>
        <StatCard
          label="Total Claims"
          value={String(stats.claims.length)}
          subtitle={`${activeClaims.length} active`}
          accent={COLORS.navy}
          icon={<Ionicons name="document-text-outline" size={18} color={COLORS.navy} />}
        />
        <StatCard
          label="Pending Approvals"
          value={String(stats.pendingApprovals)}
          subtitle="Requires decision"
          accent={COLORS.amber}
          icon={<Ionicons name="checkmark-circle-outline" size={18} color={COLORS.amber} />}
        />
      </View>

      <View style={styles.grid}>
        <StatCard
          label="Policies"
          value={String(stats.policiesCount)}
          subtitle={`${stats.garagesCount} garages`}
          accent={COLORS.primary}
          icon={<Ionicons name="shield-checkmark-outline" size={18} color={COLORS.primary} />}
        />
        <StatCard
          label="Suspicious Holds"
          value={String(stats.suspiciousCount)}
          subtitle={settledTotal > 0 ? `Paid: ${formatRs(settledTotal)}` : 'Fraud watch'}
          accent={COLORS.rose}
          icon={<Ionicons name="warning-outline" size={18} color={COLORS.rose} />}
        />
      </View>

      <Card
        title="Recent Claims"
        subtitle="Tap any claim to open the 7-step review workspace"
        right={
          <Button
            title="View All"
            size="sm"
            variant="secondary"
            onPress={() => navigation.navigate('ClaimsTab')}
          />
        }
      >
        {stats.claims.slice(0, 8).map((c) => (
          <TouchableOpacity
            key={c.id}
            activeOpacity={0.75}
            onPress={() => navigation.navigate('ClaimDetail', { claimId: c.id })}
            style={styles.rowCard}
          >
            <View style={styles.rowTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{c.claimNumber} • {c.vehicleRegNo}</Text>
                <Text style={styles.rowSub}>{c.policyholderName} • {c.district}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <StatusBadge status={c.status} />
                {c.suspiciousStatus === 'FLAGGED' && <StatusBadge status="FLAGGED" />}
              </View>
            </View>
            <View style={styles.rowFoot}>
              <Text style={styles.metaText}>{formatDate(c.createdAt)}</Text>
              <Text style={[styles.metaText, { color: COLORS.primary, fontWeight: '700' }]}>
                Review →
              </Text>
            </View>
          </TouchableOpacity>
        ))}
        {stats.claims.length === 0 && (
          <Text style={styles.empty}>No claims recorded in the system yet.</Text>
        )}
      </Card>

      {(user?.role === ROLES.ADMIN || user?.role === ROLES.CLAIMS_MANAGER) && (
        <Card title="Quick Management Shortcuts">
          <View style={styles.quickRow}>
            <Button
              title="Approvals"
              variant="navy"
              size="sm"
              style={{ flex: 1 }}
              onPress={() => navigation.navigate('ApprovalsTab')}
            />
            <Button
              title="Directory & Logs"
              variant="secondary"
              size="sm"
              style={{ flex: 1 }}
              onPress={() => navigation.navigate('ManageTab')}
            />
          </View>
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 14, paddingBottom: 30 },
  grid: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  rowCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 11,
    marginBottom: 8,
    backgroundColor: '#fafcff',
  },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  rowTitle: { fontSize: 13, fontWeight: '800', color: COLORS.text },
  rowSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  rowFoot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 7,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.surface,
  },
  metaText: { fontSize: 11, color: COLORS.textMuted },
  empty: { textAlign: 'center', fontSize: 12, color: COLORS.textMuted, paddingVertical: 14 },
  quickRow: { flexDirection: 'row', gap: 10 },
});
