import React, { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { estimateApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import ScreenLayout from '../../components/ScreenLayout';
import PageTitleBanner from '../../components/PageTitleBanner';
import { Button, Card, ChipSelector, EmptyState, LoadingView, StatCard, StatusBadge } from '../../components/UI';
import { COLORS, RADIUS } from '../../theme/tokens';
import { formatDate, formatRs } from '../../utils/constants';

export default function GarageDashboardScreen({ navigation }) {
  const [estimates, setEstimates] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await estimateApi.getMyEstimates();
      setEstimates(data || []);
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

  if (loading) return <LoadingView text="Loading garage repair requests..." />;

  const pending = estimates.filter((e) => e.status === 'REQUESTED');
  const awarded = estimates.filter((e) => e.status === 'SELECTED');
  const visible =
    filter === 'REQUESTED' ? pending : filter === 'SELECTED' ? awarded : estimates;

  return (
    <ScreenLayout
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        load();
      }}
    >
      <PageTitleBanner
        title="Approved Garage Portal"
        subtitle="Submit itemized repair quotes and final invoices for awarded jobs"
      />

      <View style={styles.kpiRow}>
        <StatCard
          label="Pending Quotes"
          value={String(pending.length)}
          accent={COLORS.amber}
          icon={<Ionicons name="pricetag-outline" size={18} color={COLORS.amber} />}
        />
        <StatCard
          label="Awarded Jobs"
          value={String(awarded.length)}
          accent={COLORS.emerald}
          icon={<Ionicons name="construct-outline" size={18} color={COLORS.emerald} />}
        />
      </View>

      <ChipSelector
        horizontal
        options={[
          { value: 'ALL', label: `All (${estimates.length})` },
          { value: 'REQUESTED', label: `Pending Quotes (${pending.length})` },
          { value: 'SELECTED', label: `Awarded (${awarded.length})` },
        ]}
        value={filter}
        onChange={setFilter}
      />

      <Card title="Repair Requests">
        {visible.length === 0 ? (
          <EmptyState
            icon={<Ionicons name="build-outline" size={24} color={COLORS.primary} />}
            title="No garage requests found"
            subtitle="Estimate invitations from Claims Officers will appear here."
          />
        ) : (
          visible.map((e) => (
            <View key={e.id} style={styles.itemCard}>
              <View style={styles.rowTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{e.claimNumber} • {e.vehicleRegNo || 'Vehicle'}</Text>
                  <Text style={styles.sub}>Requested: {formatDate(e.requestedAt)}</Text>
                </View>
                <StatusBadge status={e.status} />
              </View>
              {e.totalAmount != null && (
                <Text style={styles.amount}>
                  Quoted: {formatRs(e.totalAmount)} ({e.estimatedDays || '—'} days)
                </Text>
              )}
              <View style={styles.actions}>
                {e.status === 'REQUESTED' || e.status === 'SUBMITTED' ? (
                  <Button
                    title={e.status === 'REQUESTED' ? 'Submit Quote' : 'Update Quote'}
                    size="sm"
                    variant="navy"
                    onPress={() =>
                      navigation.navigate('GarageEstimateForm', {
                        claimId: e.claimId,
                        claimNumber: e.claimNumber,
                        mode: 'ESTIMATE',
                      })
                    }
                  />
                ) : null}
                {e.status === 'SELECTED' && (
                  <Button
                    title="Submit Final Bill"
                    size="sm"
                    variant="success"
                    onPress={() =>
                      navigation.navigate('GarageEstimateForm', {
                        claimId: e.claimId,
                        claimNumber: e.claimNumber,
                        mode: 'FINAL_BILL',
                        quotedAmount: e.totalAmount,
                      })
                    }
                  />
                )}
              </View>
            </View>
          ))
        )}
      </Card>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  kpiRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  itemCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 13,
    marginBottom: 10,
    backgroundColor: '#fafcff',
  },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  title: { fontSize: 13, fontWeight: '800', color: COLORS.text },
  sub: { fontSize: 11, color: COLORS.textMuted, marginTop: 3 },
  amount: { fontSize: 13, fontWeight: '800', color: COLORS.navy, marginTop: 8 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 12 },
});
