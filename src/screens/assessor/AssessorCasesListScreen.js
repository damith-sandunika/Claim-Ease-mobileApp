import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Linking,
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
import { resolveFileUrl } from '../../config/env';
import PageTitleBanner from '../../components/PageTitleBanner';
import { Button, EmptyState, LoadingView, StatusBadge } from '../../components/UI';
import { COLORS, RADIUS, SHADOW } from '../../theme/tokens';
import { formatDate, formatRs } from '../../utils/constants';

export default function AssessorCasesListScreen({ navigation, route }) {
  const mode = route?.params?.mode || 'PENDING'; // 'PENDING' | 'COMPLETED'
  const isPending = mode === 'PENDING';
  const insets = useSafeAreaInsets();

  const [claims, setClaims] = useState([]);
  const [search, setSearch] = useState('');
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

  if (loading) {
    return <LoadingView text={isPending ? 'Loading pending visits...' : 'Loading completed cases...'} />;
  }

  const q = search.trim().toLowerCase();
  const list = claims.filter((c) => {
    const pendingMatch = ['REPORTED', 'ASSESSOR_ASSIGNED'].includes(c.status);
    if (isPending ? !pendingMatch : pendingMatch) return false;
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
          <View>
            <PageTitleBanner
              title={isPending ? 'Pending Inspections' : 'Completed Cases'}
              subtitle={
                isPending
                  ? `${list.length} accident site visit(s) awaiting your assessment report`
                  : `${list.length} submitted field inspection report(s)`
              }
            />
            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={17} color={COLORS.textMuted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search claim #, vehicle reg, holder, district..."
                placeholderTextColor={COLORS.textSubtle}
                style={styles.searchInput}
              />
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon={
              <Ionicons
                name={isPending ? 'checkmark-done-circle-outline' : 'clipboard-outline'}
                size={26}
                color={isPending ? COLORS.emerald : COLORS.primary}
              />
            }
            title={isPending ? 'No pending cases!' : 'No completed cases yet'}
            subtitle={
              isPending
                ? 'You have inspected every assigned accident case.'
                : 'Your submitted site inspection reports will appear here.'
            }
          />
        }
        renderItem={({ item: c }) => (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => navigation.navigate('AssessorCaseDetail', { claimId: c.id })}
            style={[styles.card, SHADOW.card]}
          >
            <View style={{ position: 'relative', marginBottom: 10 }}>
              {c.vehicleImageUrl ? (
                <Image
                  source={{ uri: resolveFileUrl(c.vehicleImageUrl) }}
                  style={{ width: '100%', height: 135, borderRadius: RADIUS.md, backgroundColor: '#e2e8f0' }}
                  resizeMode="cover"
                />
              ) : (
                <View style={{ width: '100%', height: 96, borderRadius: RADIUS.md, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                  <Ionicons name="car-sport-outline" size={26} color={COLORS.textSubtle} />
                  <Text style={{ fontSize: 10, fontWeight: '700', color: COLORS.textMuted }}>No Vehicle Baseline Photo</Text>
                </View>
              )}
              <View style={{ position: 'absolute', top: 8, left: 8, backgroundColor: 'rgba(15,23,42,0.85)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Ionicons name="car-sport" size={12} color="#ffffff" />
                <Text style={{ color: '#ffffff', fontSize: 11, fontWeight: '800' }}>{c.vehicleRegNo}</Text>
              </View>
              <View style={{ position: 'absolute', top: 8, right: 8 }}>
                <StatusBadge status={c.status} />
              </View>
            </View>

            <Text style={styles.claimTitle}>{c.claimNumber} • {c.policyholderName}</Text>

            <View style={styles.metaLine}>
              <Ionicons name="location-outline" size={14} color={COLORS.primary} />
              <Text style={styles.metaText} numberOfLines={2}>
                {c.locationAddress || c.district} ({c.district})
              </Text>
            </View>

            <View style={styles.metaLine}>
              <Ionicons name="calendar-outline" size={14} color={COLORS.textMuted} />
              <Text style={styles.metaMuted}>
                {formatDate(c.accidentDateTime || c.createdAt)}
                {c.approvedAmount ? `  •  Approved: ${formatRs(c.approvedAmount)}` : ''}
              </Text>
            </View>

            <View style={styles.actionBar}>
              {isPending && c.gpsLat && c.gpsLng && (
                <Button
                  title="Maps"
                  size="sm"
                  variant="secondary"
                  icon={<Ionicons name="navigate-outline" size={14} color={COLORS.navy} />}
                  onPress={() =>
                    Linking.openURL(
                      `https://www.google.com/maps/search/?api=1&query=${c.gpsLat},${c.gpsLng}`
                    )
                  }
                />
              )}
              <Button
                title={isPending ? 'Start Inspection' : 'View Report'}
                size="sm"
                variant={isPending ? 'navy' : 'secondary'}
                style={{ flex: 1 }}
                icon={
                  <Ionicons
                    name={isPending ? 'create-outline' : 'document-text-outline'}
                    size={14}
                    color={isPending ? '#ffffff' : COLORS.navy}
                  />
                }
                onPress={() => navigation.navigate('AssessorCaseDetail', { claimId: c.id })}
              />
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
    marginBottom: 14,
  },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 13, color: COLORS.text },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 12,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  vehChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  vehChipText: { fontSize: 12, fontWeight: '800', color: COLORS.navy },
  claimTitle: { fontSize: 14, fontWeight: '800', color: COLORS.text, marginBottom: 6 },
  metaLine: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginBottom: 4 },
  metaText: { fontSize: 12, color: COLORS.textSecondary, flex: 1, lineHeight: 17 },
  metaMuted: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  actionBar: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.surface,
  },
});
