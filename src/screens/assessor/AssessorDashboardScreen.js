import React, { useCallback, useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { claimApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import PageTitleBanner from '../../components/PageTitleBanner';
import { Card, ChipSelector, EmptyState, LoadingView, StatCard, StatusBadge } from '../../components/UI';
import { COLORS, RADIUS } from '../../theme/tokens';
import { formatDate } from '../../utils/constants';

export default function AssessorDashboardScreen({ navigation }) {
  const [claims, setClaims] = useState([]);
  const [filter, setFilter] = useState('PENDING');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await claimApi.list();
      setClaims(data || []);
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

  if (loading) return <LoadingView text="Loading assigned inspection cases..." />;

  const pending = claims.filter((c) => ['REPORTED', 'ASSESSOR_ASSIGNED'].includes(c.status));
  const completed = claims.filter((c) => !['REPORTED', 'ASSESSOR_ASSIGNED'].includes(c.status));
  const visible = filter === 'PENDING' ? pending : filter === 'COMPLETED' ? completed : claims;

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
    >
      <PageTitleBanner
        title="Field Assessor Workspace"
        subtitle="Inspect assigned accident sites and submit field assessment reports"
      />

      <View style={styles.kpiRow}>
        <StatCard
          label="Pending Visits"
          value={String(pending.length)}
          accent={COLORS.amber}
          icon={<Ionicons name="time-outline" size={18} color={COLORS.amber} />}
        />
        <StatCard
          label="Completed"
          value={String(completed.length)}
          accent={COLORS.emerald}
          icon={<Ionicons name="checkmark-done-outline" size={18} color={COLORS.emerald} />}
        />
      </View>

      <ChipSelector
        options={[
          { value: 'PENDING', label: `Pending (${pending.length})` },
          { value: 'COMPLETED', label: `Completed (${completed.length})` },
          { value: 'ALL', label: `All (${claims.length})` },
        ]}
        value={filter}
        onChange={setFilter}
      />

      <Card title="Assigned Cases" subtitle="Tap a case to inspect & submit field report">
        {visible.length === 0 ? (
          <EmptyState
            icon={<Ionicons name="clipboard-outline" size={24} color={COLORS.primary} />}
            title="No cases in this view"
            subtitle="New accident inspections assigned to you will appear here."
          />
        ) : (
          visible.map((c) => (
            <TouchableOpacity
              key={c.id}
              activeOpacity={0.75}
              onPress={() => navigation.navigate('AssessorCaseDetail', { claimId: c.id })}
              style={styles.caseCard}
            >
              <View style={styles.rowTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.caseTitle}>{c.claimNumber} • {c.vehicleRegNo}</Text>
                  <Text style={styles.caseSub}>{c.policyholderName} • {c.district}</Text>
                  <Text style={styles.caseAddr} numberOfLines={1}>{c.locationAddress}</Text>
                </View>
                <StatusBadge status={c.status} />
              </View>
              <View style={styles.rowFooter}>
                <Text style={styles.metaText}>{formatDate(c.accidentDateTime || c.createdAt)}</Text>
                <Text style={[styles.metaText, { color: COLORS.primary, fontWeight: '800' }]}>
                  {['REPORTED', 'ASSESSOR_ASSIGNED'].includes(c.status) ? 'Start Inspection →' : 'View Report →'}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 14, paddingBottom: 30 },
  kpiRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  caseCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 8,
    backgroundColor: '#fafcff',
  },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  caseTitle: { fontSize: 13, fontWeight: '800', color: COLORS.text },
  caseSub: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary, marginTop: 2 },
  caseAddr: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  rowFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 7,
    borderTopWidth: 1,
    borderTopColor: COLORS.surface,
  },
  metaText: { fontSize: 11, color: COLORS.textMuted },
});
