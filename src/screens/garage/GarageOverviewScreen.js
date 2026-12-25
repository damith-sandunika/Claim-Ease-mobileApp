import React, { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { estimateApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import ScreenLayout from '../../components/ScreenLayout';
import { Button, Card, EmptyState, LoadingView, StatCard, StatusBadge } from '../../components/UI';
import { COLORS, RADIUS, SHADOW } from '../../theme/tokens';
import { formatDate, formatRs } from '../../utils/constants';

export default function GarageOverviewScreen({ navigation }) {
  const { user } = useAuth();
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

  if (loading) return <LoadingView text="Loading garage overview..." />;

  const pending = estimates.filter((e) => e.status === 'REQUESTED');
  const submitted = estimates.filter((e) => e.status === 'SUBMITTED');
  const awarded = estimates.filter((e) => e.status === 'SELECTED');
  const awardedValue = awarded.reduce((sum, e) => sum + (Number(e.totalAmount) || 0), 0);
  const nextQuote = pending[0] || null;

  return (
    <ScreenLayout
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        load();
      }}
    >
      <View style={[styles.heroCard, SHADOW.header]}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroEyebrow}>APPROVED GARAGE PORTAL</Text>
            <Text style={styles.heroName} numberOfLines={1}>
              {user?.fullName || 'Partner Garage'}
            </Text>
            <Text style={styles.heroSub}>
              {awardedValue > 0 ? `Awarded Jobs Value: ${formatRs(awardedValue)}` : 'Ready for repair quote requests'}
            </Text>
          </View>
          <View style={styles.iconBox}>
            <Ionicons name="construct" size={26} color="#ffffff" />
          </View>
        </View>
      </View>

      <View style={styles.kpiRow}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={0.8} onPress={() => navigation.navigate('GaragePendingTab')}>
          <StatCard
            label="Pending Quotes"
            value={String(pending.length)}
            subtitle="Tap to quote →"
            accent={COLORS.amber}
            icon={<Ionicons name="pricetag" size={18} color={COLORS.amber} />}
          />
        </TouchableOpacity>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={0.8} onPress={() => navigation.navigate('GarageAwardedTab')}>
          <StatCard
            label="Awarded Jobs"
            value={String(awarded.length)}
            subtitle="Submit bill →"
            accent={COLORS.emerald}
            icon={<Ionicons name="trophy" size={18} color={COLORS.emerald} />}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.kpiRow}>
        <StatCard
          label="Quotes Sent"
          value={String(submitted.length)}
          subtitle="Under officer review"
          accent={COLORS.primary}
          icon={<Ionicons name="send" size={18} color={COLORS.primary} />}
        />
        <StatCard
          label="Total Invites"
          value={String(estimates.length)}
          subtitle="All repair requests"
          accent={COLORS.navy}
          icon={<Ionicons name="layers" size={18} color={COLORS.navy} />}
        />
      </View>

      <Card title="Action Needed — Pending Quote" subtitle="Submit your itemized estimate to compete for repair">
        {nextQuote ? (
          <View style={styles.spotBox}>
            <View style={styles.spotTop}>
              <Text style={styles.spotTitle}>{nextQuote.claimNumber} • {nextQuote.vehicleRegNo || 'Vehicle'}</Text>
              <StatusBadge status={nextQuote.status} />
            </View>
            <Text style={styles.spotSub}>Invited on {formatDate(nextQuote.requestedAt)}</Text>
            <Button
              title="Build & Submit Repair Quote"
              variant="navy"
              size="sm"
              style={{ marginTop: 12 }}
              icon={<Ionicons name="document-text-outline" size={15} color="#ffffff" />}
              onPress={() =>
                navigation.navigate('GarageEstimateForm', {
                  claimId: nextQuote.claimId,
                  claimNumber: nextQuote.claimNumber,
                  mode: 'ESTIMATE',
                })
              }
            />
          </View>
        ) : (
          <EmptyState
            icon={<Ionicons name="checkmark-circle-outline" size={26} color={COLORS.emerald} />}
            title="No pending quote requests"
            subtitle="You've responded to all incoming repair estimate invitations."
          />
        )}
      </Card>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: COLORS.navy,
    borderRadius: RADIUS.lg,
    padding: 16,
    marginBottom: 14,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.maroon,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroEyebrow: { fontSize: 10, fontWeight: '800', color: '#93c5fd', letterSpacing: 0.8 },
  heroName: { fontSize: 18, fontWeight: '800', color: '#ffffff', marginTop: 3 },
  heroSub: { fontSize: 12, color: '#cbd5e1', marginTop: 4, fontWeight: '600' },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  spotBox: {
    backgroundColor: '#f8fbff',
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    borderRadius: RADIUS.md,
    padding: 13,
  },
  spotTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  spotTitle: { fontSize: 14, fontWeight: '800', color: COLORS.text, flex: 1 },
  spotSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
});
