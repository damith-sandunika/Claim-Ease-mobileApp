import React, { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { policyApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import ScreenLayout from '../../components/ScreenLayout';
import PageTitleBanner from '../../components/PageTitleBanner';
import { Card, EmptyState, InfoRow, LoadingView, StatusBadge } from '../../components/UI';
import { COLORS, RADIUS } from '../../theme/tokens';
import { formatDate, formatRs } from '../../utils/constants';

export default function PolicyholderVehiclesScreen({ navigation }) {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await policyApi.getMy();
      setPolicies(data || []);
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

  if (loading) return <LoadingView text="Loading your insured vehicles..." />;

  return (
    <ScreenLayout
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        load();
      }}
    >
      <PageTitleBanner
        title="My Insured Vehicles"
        subtitle={`${policies.length} motor insurance policy record(s)`}
      />

      {policies.length === 0 ? (
        <EmptyState
          icon={<Ionicons name="shield-outline" size={26} color={COLORS.primary} />}
          title="No policies linked yet"
          subtitle="Your active vehicle insurance policies will appear here once issued."
        />
      ) : (
        policies.map((p) => (
          <Card
            key={p.id}
            title={`${p.vehicleRegNo} • ${p.policyNumber}`}
            subtitle={`${p.vehicleMake || ''} ${p.vehicleModel || ''} (${p.vehicleYear || ''})`}
            right={<StatusBadge status={p.status} />}
          >
            <InfoRow label="Cover Type" value={p.coverType} />
            <InfoRow label="Insured Value" value={formatRs(p.coverAmount)} />
            <InfoRow label="Policy Excess" value={formatRs(p.excessAmount)} />
            <InfoRow label="Valid From" value={formatDate(p.startDate)} />
            <InfoRow label="Valid Until" value={formatDate(p.endDate)} />
            {p.specialConditions ? (
              <View style={styles.condBox}>
                <Text style={styles.condTitle}>Special Covers / Endorsements</Text>
                <Text style={styles.condText}>{p.specialConditions}</Text>
              </View>
            ) : null}
          </Card>
        ))
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  condBox: {
    marginTop: 10,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    borderRadius: RADIUS.md,
    padding: 10,
  },
  condTitle: { fontSize: 10, fontWeight: '800', color: COLORS.navy, textTransform: 'uppercase' },
  condText: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3, lineHeight: 17 },
});
