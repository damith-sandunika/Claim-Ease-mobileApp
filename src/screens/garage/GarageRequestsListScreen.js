import React, { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { estimateApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import PageTitleBanner from '../../components/PageTitleBanner';
import { Button, EmptyState, LoadingView, StatusBadge } from '../../components/UI';
import { COLORS, RADIUS, SHADOW } from '../../theme/tokens';
import { formatDate, formatRs } from '../../utils/constants';

export default function GarageRequestsListScreen({ navigation, route }) {
  const mode = route?.params?.mode || 'PENDING'; // 'PENDING' | 'AWARDED'
  const isPending = mode === 'PENDING';
  const insets = useSafeAreaInsets();

  const [estimates, setEstimates] = useState([]);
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

  if (loading) return <LoadingView text="Loading repair jobs..." />;

  const list = estimates.filter((e) =>
    isPending ? ['REQUESTED', 'SUBMITTED'].includes(e.status) : e.status === 'SELECTED'
  );

  return (
    <View style={styles.root}>
      <FlatList
        data={list}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={[styles.list, { paddingBottom: Math.max(insets.bottom, 16) + 20 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
            colors={[COLORS.navy]}
          />
        }
        ListHeaderComponent={
          <PageTitleBanner
            title={isPending ? 'Pending Quotes' : 'Awarded Repair Jobs'}
            subtitle={
              isPending
                ? `${list.length} quote request(s) awaiting submission or review`
                : `${list.length} awarded job(s) ready for repair & final billing`
            }
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon={<Ionicons name={isPending ? 'pricetag-outline' : 'construct-outline'} size={26} color={COLORS.primary} />}
            title={isPending ? 'No pending quotes' : 'No awarded jobs yet'}
            subtitle={
              isPending
                ? 'New repair estimate invitations from Claims Officers will show up here.'
                : 'When your estimate is selected, the job will appear here for final billing.'
            }
          />
        }
        renderItem={({ item: e }) => (
          <View style={[styles.card, SHADOW.card]}>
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
              {isPending ? (
                <Button
                  title={e.status === 'REQUESTED' ? 'Submit Quote' : 'Update Quote'}
                  size="sm"
                  variant="navy"
                  style={{ flex: 1 }}
                  onPress={() =>
                    navigation.navigate('GarageEstimateForm', {
                      claimId: e.claimId,
                      claimNumber: e.claimNumber,
                      mode: 'ESTIMATE',
                    })
                  }
                />
              ) : (
                <Button
                  title="Submit Final Repair Bill"
                  size="sm"
                  variant="success"
                  style={{ flex: 1 }}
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
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  list: { paddingHorizontal: 16, paddingTop: 14 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 12,
  },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  title: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  sub: { fontSize: 11, color: COLORS.textMuted, marginTop: 3 },
  amount: { fontSize: 14, fontWeight: '800', color: COLORS.navy, marginTop: 8 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 12 },
});
