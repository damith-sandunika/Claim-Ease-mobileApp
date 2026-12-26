import React, { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { claimApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import PageTitleBanner from '../../components/PageTitleBanner';
import { Button, ChipSelector, EmptyState, LoadingView, StatusBadge } from '../../components/UI';
import { COLORS, RADIUS, SHADOW } from '../../theme/tokens';
import { formatDate, formatRs } from '../../utils/constants';

export default function PolicyholderClaimsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [claims, setClaims] = useState([]);
  const [filter, setFilter] = useState('ALL');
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

  if (loading) return <LoadingView text="Loading your claims..." />;

  const active = claims.filter((c) => !['PAID', 'REJECTED'].includes(c.status));
  const closed = claims.filter((c) => ['PAID', 'REJECTED'].includes(c.status));
  const visible = filter === 'ACTIVE' ? active : filter === 'CLOSED' ? closed : claims;

  return (
    <View style={styles.root}>
      <FlatList
        data={visible}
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
          <View>
            <PageTitleBanner
              title="My Claims"
              subtitle="Track real-time assessment, repair quotes, approval & settlement"
              actions={
                <Button
                  title="Report Accident"
                  variant="navy"
                  size="sm"
                  icon={<Ionicons name="add-circle-outline" size={16} color="#ffffff" />}
                  onPress={() => navigation.navigate('ReportAccident')}
                />
              }
            />
            <ChipSelector
              horizontal
              options={[
                { value: 'ALL', label: `All (${claims.length})` },
                { value: 'ACTIVE', label: `In Progress (${active.length})` },
                { value: 'CLOSED', label: `Settled / Closed (${closed.length})` },
              ]}
              value={filter}
              onChange={setFilter}
            />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon={<Ionicons name="car-outline" size={26} color={COLORS.primary} />}
            title="No claims found"
            subtitle="Report a vehicle accident anytime using live GPS & camera photos."
            action={
              <Button
                title="Report Accident"
                variant="navy"
                onPress={() => navigation.navigate('ReportAccident')}
              />
            }
          />
        }
        renderItem={({ item: c }) => (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => navigation.navigate('ClaimDetail', { claimId: c.id })}
            style={[styles.card, SHADOW.card]}
          >
            <View style={styles.topRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{c.claimNumber} • {c.vehicleRegNo}</Text>
                <Text style={styles.sub} numberOfLines={1}>
                  {c.district} • {c.locationAddress || 'Accident Site'}
                </Text>
              </View>
              <StatusBadge status={c.status} />
            </View>
            <View style={styles.footRow}>
              <Text style={styles.meta}>{formatDate(c.accidentDateTime || c.createdAt)}</Text>
              {c.approvedAmount ? (
                <Text style={[styles.meta, { color: COLORS.emerald, fontWeight: '800' }]}>
                  Approved: {formatRs(c.approvedAmount)}
                </Text>
              ) : (
                <Text style={[styles.meta, { color: COLORS.primary, fontWeight: '700' }]}>
                  Track Status →
                </Text>
              )}
            </View>
          </TouchableOpacity>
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
    marginBottom: 11,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  title: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  sub: { fontSize: 11, color: COLORS.textMuted, marginTop: 3 },
  footRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.surface,
  },
  meta: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '600' },
});
