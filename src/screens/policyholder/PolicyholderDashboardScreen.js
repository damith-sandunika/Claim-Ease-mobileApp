import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { claimApi, policyApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import PageTitleBanner from '../../components/PageTitleBanner';
import { Button, Card, EmptyState, LoadingView, StatCard, StatusBadge } from '../../components/UI';
import { COLORS, RADIUS } from '../../theme/tokens';
import { formatDate, formatRs } from '../../utils/constants';

export default function PolicyholderDashboardScreen({ navigation }) {
  const [policies, setPolicies] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [p, c] = await Promise.all([policyApi.getMy(), claimApi.list()]);
      setPolicies(p || []);
      setClaims(c || []);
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

  if (loading) return <LoadingView text="Loading your policies & claims..." />;

  const activePolicies = policies.filter((p) => p.status === 'ACTIVE');
  const openClaims = claims.filter((c) => !['PAID', 'REJECTED'].includes(c.status));

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
    >
      <PageTitleBanner
        title="My Insurance Dashboard"
        subtitle="Track your insured vehicles, active policies, and accident claims"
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

      <View style={styles.kpiRow}>
        <StatCard
          label="Active Policies"
          value={String(activePolicies.length)}
          accent={COLORS.navy}
          icon={<Ionicons name="shield-checkmark-outline" size={18} color={COLORS.navy} />}
        />
        <StatCard
          label="Active Claims"
          value={String(openClaims.length)}
          accent={COLORS.primary}
          icon={<Ionicons name="document-text-outline" size={18} color={COLORS.primary} />}
        />
      </View>

      <Card title="My Insured Vehicles" subtitle={`${policies.length} policy record(s)`}>
        {policies.length === 0 ? (
          <Text style={styles.emptyInline}>No policies linked to your account yet.</Text>
        ) : (
          policies.map((p) => (
            <View key={p.id} style={styles.itemCard}>
              <View style={styles.itemTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{p.vehicleRegNo} • {p.policyNumber}</Text>
                  <Text style={styles.itemSub}>
                    {p.vehicleMake} {p.vehicleModel} ({p.vehicleYear}) • {p.coverType}
                  </Text>
                </View>
                <StatusBadge status={p.status} />
              </View>
              <View style={styles.itemFooter}>
                <Text style={styles.metaText}>Cover: {formatRs(p.coverAmount)}</Text>
                <Text style={styles.metaText}>Valid till {formatDate(p.endDate)}</Text>
              </View>
            </View>
          ))
        )}
      </Card>

      <Card title="My Accident Claims" subtitle="Tap any claim to view status & timeline">
        {claims.length === 0 ? (
          <EmptyState
            icon={<Ionicons name="car-outline" size={24} color={COLORS.primary} />}
            title="No claims submitted"
            subtitle="Report an accident anytime with live GPS & camera photos."
            action={
              <Button
                title="Report New Accident"
                variant="navy"
                onPress={() => navigation.navigate('ReportAccident')}
              />
            }
          />
        ) : (
          claims.map((c) => (
            <TouchableOpacity
              key={c.id}
              activeOpacity={0.75}
              onPress={() => navigation.navigate('ClaimDetail', { claimId: c.id })}
              style={styles.itemCard}
            >
              <View style={styles.itemTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{c.claimNumber} • {c.vehicleRegNo}</Text>
                  <Text style={styles.itemSub} numberOfLines={1}>
                    {c.district} • {c.locationAddress || 'Accident Location'}
                  </Text>
                </View>
                <StatusBadge status={c.status} />
              </View>
              <View style={styles.itemFooter}>
                <Text style={styles.metaText}>{formatDate(c.accidentDateTime || c.createdAt)}</Text>
                {c.approvedAmount ? (
                  <Text style={[styles.metaText, { color: COLORS.emerald, fontWeight: '800' }]}>
                    Approved: {formatRs(c.approvedAmount)}
                  </Text>
                ) : (
                  <Text style={[styles.metaText, { color: COLORS.primary }]}>View Details →</Text>
                )}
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
  itemCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 8,
    backgroundColor: '#fafcff',
  },
  itemTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  itemTitle: { fontSize: 13, fontWeight: '800', color: COLORS.text },
  itemSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 7,
    borderTopWidth: 1,
    borderTopColor: COLORS.surface,
  },
  metaText: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },
  emptyInline: { fontSize: 12, color: COLORS.textMuted, textAlign: 'center', paddingVertical: 14 },
});
