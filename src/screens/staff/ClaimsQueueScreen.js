import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { claimApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import PageTitleBanner from '../../components/PageTitleBanner';
import { ChipSelector, EmptyState, LoadingView, StatusBadge } from '../../components/UI';
import { COLORS, RADIUS, SHADOW } from '../../theme/tokens';
import { formatDate, formatRs } from '../../utils/constants';

const FILTER_OPTIONS = [
  { value: 'ALL', label: 'All' },
  { value: 'REPORTED', label: 'Reported' },
  { value: 'ASSESSMENT_SUBMITTED', label: 'Assessed' },
  { value: 'ESTIMATES_SUBMITTED', label: 'Quoted' },
  { value: 'PENDING_APPROVAL', label: 'Approval' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'PAID', label: 'Paid' },
];

export default function ClaimsQueueScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const initialFilter = route?.params?.initialFilter || 'ALL';
  const pageTitle = route?.params?.title || 'All Claims Queue';
  const [claims, setClaims] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialFilter);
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

  if (loading) return <LoadingView text="Loading claims queue..." />;

  const q = search.trim().toLowerCase();
  const filtered = claims.filter((c) => {
    if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
    if (!q) return true;
    return (
      (c.claimNumber || '').toLowerCase().includes(q) ||
      (c.vehicleRegNo || '').toLowerCase().includes(q) ||
      (c.policyholderName || '').toLowerCase().includes(q) ||
      (c.district || '').toLowerCase().includes(q)
    );
  });

  return (
    <View style={styles.root}>
      <FlatList
        data={filtered}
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
              title={pageTitle}
              subtitle={`${filtered.length} of ${claims.length} claim(s)`}
            />
            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={17} color={COLORS.textMuted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search CLM-1, vehicle reg, holder, district..."
                placeholderTextColor={COLORS.textSubtle}
                style={styles.searchInput}
              />
            </View>
            <ChipSelector horizontal options={FILTER_OPTIONS} value={statusFilter} onChange={setStatusFilter} />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon={<Ionicons name="folder-open-outline" size={24} color={COLORS.primary} />}
            title="No matching claims"
            subtitle="Try adjusting your status filter or search query."
          />
        }
        renderItem={({ item: c }) => (
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => navigation.navigate('ClaimDetail', { claimId: c.id })}
            style={[styles.card, SHADOW.card]}
          >
            <View style={styles.rowTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{c.claimNumber} • {c.vehicleRegNo}</Text>
                <Text style={styles.sub}>{c.policyholderName} • {c.district}</Text>
              </View>
              <StatusBadge status={c.status} />
            </View>
            <View style={styles.rowFoot}>
              <Text style={styles.meta}>{formatDate(c.accidentDateTime || c.createdAt)}</Text>
              {c.approvedAmount ? (
                <Text style={[styles.meta, { color: COLORS.emerald, fontWeight: '800' }]}>
                  {formatRs(c.approvedAmount)}
                </Text>
              ) : (
                <Text style={[styles.meta, { color: COLORS.primary, fontWeight: '700' }]}>Open →</Text>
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
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.md,
    paddingHorizontal: 13,
    marginBottom: 12,
  },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 13, color: COLORS.text },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 13,
    marginBottom: 10,
  },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  title: { fontSize: 13, fontWeight: '800', color: COLORS.text },
  sub: { fontSize: 11, color: COLORS.textMuted, marginTop: 3 },
  rowFoot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.surface,
  },
  meta: { fontSize: 11, color: COLORS.textMuted },
});
