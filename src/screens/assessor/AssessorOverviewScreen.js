import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Image, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { assessorApi, claimApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { resolveFileUrl } from '../../config/env';
import { useAuth } from '../../context/AuthContext';
import ScreenLayout from '../../components/ScreenLayout';
import { Button, Card, EmptyState, LoadingView, StatCard, StatusBadge } from '../../components/UI';
import { COLORS, RADIUS, SHADOW } from '../../theme/tokens';
import { formatDate } from '../../utils/constants';

export default function AssessorOverviewScreen({ navigation }) {
  const { user } = useAuth();
  const [claims, setClaims] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [c, me] = await Promise.all([
        claimApi.list().catch(() => []),
        assessorApi.getMe().catch(() => null),
      ]);
      setClaims(c || []);
      setProfile(me);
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

  if (loading) return <LoadingView text="Loading Field Officer overview..." />;

  const pending = claims.filter((c) => ['REPORTED', 'ASSESSOR_ASSIGNED'].includes(c.status));
  const completed = claims.filter((c) => !['REPORTED', 'ASSESSOR_ASSIGNED'].includes(c.status));
  const total = claims.length;
  const pct = total > 0 ? Math.round((completed.length / total) * 100) : 0;
  const nextCase = pending[0] || null;

  return (
    <ScreenLayout
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        load();
      }}
    >
      {/* Interactive Navy Overview Hero Card */}
      <View style={[styles.heroCard, SHADOW.header]}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroEyebrow}>FIELD OFFICER OVERVIEW</Text>
            <Text style={styles.heroName} numberOfLines={1}>
              {user?.fullName || 'Field Officer'}
            </Text>
            <View style={styles.heroMetaRow}>
              <Ionicons name="location-outline" size={13} color="#93c5fd" />
              <Text style={styles.heroMetaText}>
                {profile?.district || 'Sri Lanka Field Operations'} • {profile?.availabilityStatus || 'ACTIVE'}
              </Text>
            </View>
          </View>
          <View style={styles.rateBadge}>
            <Text style={styles.rateNum}>{pct}%</Text>
            <Text style={styles.rateLabel}>DONE</Text>
          </View>
        </View>

        {/* Completion Progress Bar */}
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${pct}%` }]} />
        </View>
        <Text style={styles.progressHint}>
          {completed.length} of {total} assigned inspections completed
        </Text>
      </View>

      {/* 2x2 Interactive KPI Grid */}
      <View style={styles.kpiGrid}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={{ flex: 1 }}
          onPress={() => navigation.navigate('PendingTab')}
        >
          <StatCard
            label="Pending Visits"
            value={String(pending.length)}
            subtitle="Tap to open →"
            accent={COLORS.amber}
            icon={<Ionicons name="time" size={18} color={COLORS.amber} />}
          />
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.8}
          style={{ flex: 1 }}
          onPress={() => navigation.navigate('CompletedTab')}
        >
          <StatCard
            label="Completed"
            value={String(completed.length)}
            subtitle="View reports →"
            accent={COLORS.emerald}
            icon={<Ionicons name="checkmark-done" size={18} color={COLORS.emerald} />}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.kpiGrid}>
        <StatCard
          label="Total Assigned"
          value={String(total)}
          subtitle="All-time cases"
          accent={COLORS.navy}
          icon={<Ionicons name="clipboard" size={18} color={COLORS.navy} />}
        />
        <StatCard
          label="Today's Queue"
          value={String(pending.length > 0 ? pending.length : 0)}
          subtitle={pending.length > 0 ? 'Action needed' : 'All clear!'}
          accent={COLORS.primary}
          icon={<Ionicons name="flash" size={18} color={COLORS.primary} />}
        />
      </View>

      {/* Next Urgent Inspection Spotlight */}
      <Card
        title="Next Priority Inspection"
        subtitle="Immediate site visit awaiting your field report"
        right={
          pending.length > 0 ? (
            <StatusBadge status="ASSESSOR_ASSIGNED" label={`${pending.length} Pending`} />
          ) : null
        }
      >
        {nextCase ? (
          <View style={styles.spotlightBox}>
            {nextCase.vehicleImageUrl ? (
              <Image
                source={{ uri: resolveFileUrl(nextCase.vehicleImageUrl) }}
                style={{ width: '100%', height: 120, borderRadius: RADIUS.md, marginBottom: 10, backgroundColor: '#e2e8f0' }}
                resizeMode="cover"
              />
            ) : null}
            <View style={styles.spotTop}>
              <View style={styles.vehBadge}>
                <Ionicons name="car-sport" size={15} color={COLORS.navy} />
                <Text style={styles.vehText}>{nextCase.vehicleRegNo}</Text>
              </View>
              <Text style={styles.claimCode}>{nextCase.claimNumber}</Text>
            </View>

            <Text style={styles.spotHolder}>{nextCase.policyholderName}</Text>
            <View style={styles.spotInfoRow}>
              <Ionicons name="location-sharp" size={14} color={COLORS.primary} />
              <Text style={styles.spotAddr} numberOfLines={2}>
                {nextCase.locationAddress || nextCase.district} ({nextCase.district})
              </Text>
            </View>
            <View style={styles.spotInfoRow}>
              <Ionicons name="calendar-outline" size={14} color={COLORS.textMuted} />
              <Text style={styles.spotDate}>
                Reported: {formatDate(nextCase.accidentDateTime || nextCase.createdAt)}
              </Text>
            </View>

            <View style={styles.spotActions}>
              {nextCase.gpsLat && nextCase.gpsLng && (
                <Button
                  title="Navigate"
                  variant="secondary"
                  size="sm"
                  style={{ flex: 0.42 }}
                  icon={<Ionicons name="navigate-outline" size={15} color={COLORS.navy} />}
                  onPress={() =>
                    Linking.openURL(
                      `https://www.google.com/maps/search/?api=1&query=${nextCase.gpsLat},${nextCase.gpsLng}`
                    )
                  }
                />
              )}
              <Button
                title="Start Inspection"
                variant="navy"
                size="sm"
                style={{ flex: 1 }}
                icon={<Ionicons name="create-outline" size={15} color="#ffffff" />}
                onPress={() => navigation.navigate('AssessorCaseDetail', { claimId: nextCase.id })}
              />
            </View>
          </View>
        ) : (
          <EmptyState
            icon={<Ionicons name="checkmark-circle-outline" size={26} color={COLORS.emerald} />}
            title="No pending site visits!"
            subtitle="All assigned accident inspections have been completed."
          />
        )}
      </Card>

      {/* Recent Completed Inspections */}
      {completed.length > 0 && (
        <Card
          title="Recently Completed"
          subtitle="Tap any case to review your submitted report"
          right={
            <Button
              title="See All"
              size="sm"
              variant="secondary"
              onPress={() => navigation.navigate('CompletedTab')}
            />
          }
        >
          {completed.slice(0, 3).map((c) => (
            <TouchableOpacity
              key={c.id}
              activeOpacity={0.75}
              onPress={() => navigation.navigate('AssessorCaseDetail', { claimId: c.id })}
              style={styles.recentRow}
            >
              <View style={styles.recentIcon}>
                <Ionicons name="checkmark-done" size={16} color={COLORS.emerald} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.recentTitle}>{c.claimNumber} • {c.vehicleRegNo}</Text>
                <Text style={styles.recentSub}>{c.policyholderName} • {c.district}</Text>
              </View>
              <StatusBadge status={c.status} />
            </TouchableOpacity>
          ))}
        </Card>
      )}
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
  heroEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: '#93c5fd',
    letterSpacing: 0.8,
  },
  heroName: { fontSize: 18, fontWeight: '800', color: '#ffffff', marginTop: 3 },
  heroMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  heroMetaText: { fontSize: 11, fontWeight: '600', color: '#cbd5e1' },
  rateBadge: {
    width: 58,
    height: 58,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rateNum: { fontSize: 17, fontWeight: '800', color: '#ffffff' },
  rateLabel: { fontSize: 9, fontWeight: '700', color: '#93c5fd', marginTop: 1 },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.18)',
    marginTop: 14,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#34d399',
  },
  progressHint: { fontSize: 11, color: '#cbd5e1', marginTop: 6, fontWeight: '600' },
  kpiGrid: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  spotlightBox: {
    backgroundColor: '#f8fbff',
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    borderRadius: RADIUS.md,
    padding: 13,
  },
  spotTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  vehBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  vehText: { fontSize: 12, fontWeight: '800', color: COLORS.navy },
  claimCode: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  spotHolder: { fontSize: 14, fontWeight: '800', color: COLORS.text, marginBottom: 6 },
  spotInfoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginBottom: 4 },
  spotAddr: { fontSize: 12, color: COLORS.textSecondary, flex: 1, lineHeight: 17 },
  spotDate: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  spotActions: { flexDirection: 'row', gap: 8, marginTop: 12 },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surface,
  },
  recentIcon: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.emeraldBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentTitle: { fontSize: 13, fontWeight: '800', color: COLORS.text },
  recentSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
});
