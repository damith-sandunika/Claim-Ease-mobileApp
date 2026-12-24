import React, { useCallback, useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { approvalApi, suspiciousApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import PageTitleBanner from '../../components/PageTitleBanner';
import { Button, Card, ChipSelector, EmptyState, LoadingView, StatusBadge } from '../../components/UI';
import { COLORS, RADIUS } from '../../theme/tokens';
import { formatDate, formatRs } from '../../utils/constants';

export default function PendingApprovalsScreen({ navigation }) {
  const [tab, setTab] = useState('APPROVALS');
  const [approvals, setApprovals] = useState([]);
  const [flagged, setFlagged] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    try {
      const [a, f] = await Promise.all([
        approvalApi.getPending().catch(() => []),
        suspiciousApi.getFlagged().catch(() => []),
      ]);
      setApprovals(a || []);
      setFlagged(f || []);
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

  const handleDecision = async (item, decision) => {
    setBusyId(item.id);
    try {
      await approvalApi.decide(item.claimId, item.id, {
        decision,
        comments: `${decision} via ClaimEase Mobile`,
      });
      Alert.alert('Decision Recorded', `Claim ${item.claimNumber} marked ${decision}.`);
      load();
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <LoadingView text="Loading approval queue..." />;

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
    >
      <PageTitleBanner
        title="Approvals & Fraud Watch"
        subtitle="Review multi-level payout approvals and flagged suspicious claims"
      />

      <ChipSelector
        options={[
          { value: 'APPROVALS', label: `Pending Approvals (${approvals.length})` },
          { value: 'SUSPICIOUS', label: `Suspicious Holds (${flagged.length})` },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'APPROVALS' ? (
        approvals.length === 0 ? (
          <EmptyState
            icon={<Ionicons name="checkmark-done-circle-outline" size={26} color={COLORS.emerald} />}
            title="All caught up!"
            subtitle="No pending approval requests right now."
          />
        ) : (
          approvals.map((item) => (
            <Card key={item.id}>
              <View style={styles.rowTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{item.claimNumber} • {item.vehicleRegNo || ''}</Text>
                  <Text style={styles.sub}>Tier Role: {item.requiredRole} • Level {item.levelOrder}</Text>
                </View>
                <StatusBadge status={item.decision} />
              </View>
              {item.recommendedAmount != null && (
                <Text style={styles.amount}>Recommended: {formatRs(item.recommendedAmount)}</Text>
              )}
              <View style={styles.btnRow}>
                <Button
                  title="Inspect"
                  size="sm"
                  variant="secondary"
                  onPress={() => navigation.navigate('ClaimDetail', { claimId: item.claimId })}
                />
                <Button
                  title="Approve"
                  size="sm"
                  variant="success"
                  loading={busyId === item.id}
                  onPress={() => handleDecision(item, 'APPROVED')}
                />
                <Button
                  title="Reject"
                  size="sm"
                  variant="danger"
                  loading={busyId === item.id}
                  onPress={() => handleDecision(item, 'REJECTED')}
                />
              </View>
            </Card>
          ))
        )
      ) : flagged.length === 0 ? (
        <EmptyState
          icon={<Ionicons name="shield-checkmark-outline" size={26} color={COLORS.emerald} />}
          title="No active suspicious holds"
          subtitle="All flagged claims have been resolved."
        />
      ) : (
        flagged.map((c) => (
          <Card key={c.id}>
            <View style={styles.rowTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{c.claimNumber} • {c.vehicleRegNo}</Text>
                <Text style={styles.sub}>{c.policyholderName} • {formatDate(c.createdAt)}</Text>
              </View>
              <StatusBadge status="FLAGGED" />
            </View>
            <Button
              title="Open Investigation Workspace →"
              size="sm"
              variant="navy"
              style={{ marginTop: 10 }}
              onPress={() => navigation.navigate('ClaimDetail', { claimId: c.id })}
            />
          </Card>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 14, paddingBottom: 30 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  title: { fontSize: 13, fontWeight: '800', color: COLORS.text },
  sub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  amount: { fontSize: 14, fontWeight: '800', color: COLORS.navy, marginTop: 8 },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
});
