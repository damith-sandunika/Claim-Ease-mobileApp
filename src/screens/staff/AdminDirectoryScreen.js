import React, { useCallback, useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { adminApi, garageApi, policyApi, reportApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import PageTitleBanner from '../../components/PageTitleBanner';
import { Card, ChipSelector, InfoRow, LoadingView, StatusBadge } from '../../components/UI';
import { COLORS, RADIUS } from '../../theme/tokens';
import { formatDate, formatDateTime, formatRs } from '../../utils/constants';

const SECTIONS = [
  { value: 'POLICIES', label: 'Policies' },
  { value: 'HOLDERS', label: 'Policyholders' },
  { value: 'STAFF', label: 'Staff' },
  { value: 'GARAGES', label: 'Garages' },
  { value: 'LOGS', label: 'SMS/Email Logs' },
  { value: 'ANALYTICS', label: 'Analytics' },
];

export default function AdminDirectoryScreen() {
  const [section, setSection] = useState('POLICIES');
  const [data, setData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      if (section === 'POLICIES') {
        setData((await policyApi.getAll()) || []);
      } else if (section === 'HOLDERS') {
        setData((await adminApi.listPolicyholders()) || []);
      } else if (section === 'STAFF') {
        setData((await adminApi.listStaff()) || []);
      } else if (section === 'GARAGES') {
        setData((await garageApi.getAll()) || []);
      } else if (section === 'LOGS') {
        setData((await adminApi.getNotificationLogs()) || []);
      } else if (section === 'ANALYTICS') {
        setSummary(await reportApi.summary());
      }
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [section]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
    >
      <PageTitleBanner
        title="Management Directory"
        subtitle="Policies, Policyholders, Staff, Garages, Notification Logs & Analytics"
      />

      <ChipSelector options={SECTIONS} value={section} onChange={setSection} />

      {loading ? (
        <LoadingView text={`Loading ${section.toLowerCase()}...`} />
      ) : section === 'ANALYTICS' && summary ? (
        <Card title="Claims & Payout Analytics">
          <InfoRow label="Total Claims" value={String(summary.totalClaims ?? 0)} />
          <InfoRow label="Open / Active" value={String(summary.activeClaims ?? 0)} />
          <InfoRow label="Approved" value={String(summary.approvedClaims ?? 0)} />
          <InfoRow label="Paid & Settled" value={String(summary.paidClaims ?? 0)} />
          <InfoRow label="Rejected" value={String(summary.rejectedClaims ?? 0)} />
          <InfoRow label="Flagged Suspicious" value={String(summary.suspiciousClaims ?? 0)} />
          <InfoRow label="Total Payout" value={formatRs(summary.totalPaidAmount)} />
          <InfoRow label="Average Claim Cost" value={formatRs(summary.averageClaimAmount)} />
        </Card>
      ) : (
        <Card title={`${SECTIONS.find((s) => s.value === section)?.label} (${data.length})`}>
          {data.length === 0 ? (
            <Text style={styles.empty}>No records found.</Text>
          ) : (
            data.slice(0, 40).map((item, idx) => (
              <View key={item.id || idx} style={styles.rowBox}>
                {section === 'POLICIES' && (
                  <>
                    <View style={styles.rowTop}>
                      <Text style={styles.bold}>{item.policyNumber} • {item.vehicleRegNo}</Text>
                      <StatusBadge status={item.status} />
                    </View>
                    <Text style={styles.muted}>{item.policyholderName} • {item.coverType} • {formatRs(item.coverAmount)}</Text>
                    <Text style={styles.muted}>Valid till {formatDate(item.endDate)}</Text>
                  </>
                )}
                {section === 'HOLDERS' && (
                  <>
                    <View style={styles.rowTop}>
                      <Text style={styles.bold}>{item.fullName}</Text>
                      <StatusBadge status={item.isActive ? 'ACTIVE' : 'SUSPENDED'} />
                    </View>
                    <Text style={styles.muted}>{item.phone} • {item.email}</Text>
                    <Text style={styles.muted}>NIC: {item.nicNumber || '—'} • Policies: {item.policyCount ?? 0} • Claims: {item.claimCount ?? 0}</Text>
                  </>
                )}
                {section === 'STAFF' && (
                  <>
                    <View style={styles.rowTop}>
                      <Text style={styles.bold}>{item.fullName}</Text>
                      <StatusBadge status={item.isActive ? 'ACTIVE' : 'SUSPENDED'} label={item.role} />
                    </View>
                    <Text style={styles.muted}>{item.employeeCode || 'Staff'} • {item.email}</Text>
                    <Text style={styles.muted}>{item.phone} • {item.branch || item.district || 'Head Office'}</Text>
                  </>
                )}
                {section === 'GARAGES' && (
                  <>
                    <View style={styles.rowTop}>
                      <Text style={styles.bold}>{item.name}</Text>
                      <StatusBadge status={item.isApproved ? 'APPROVED' : 'PENDING'} />
                    </View>
                    <Text style={styles.muted}>{item.district} • {item.phone}</Text>
                    <Text style={styles.muted}>{item.address}</Text>
                  </>
                )}
                {section === 'LOGS' && (
                  <>
                    <View style={styles.rowTop}>
                      <Text style={styles.bold}>{item.channel} • {item.eventCode}</Text>
                      <StatusBadge status={item.status} />
                    </View>
                    <Text style={styles.muted}>{item.recipientName} ({item.recipientTarget})</Text>
                    <Text style={styles.muted} numberOfLines={2}>{item.message}</Text>
                    <Text style={styles.muted}>{formatDateTime(item.createdAt)}</Text>
                  </>
                )}
              </View>
            ))
          )}
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 14, paddingBottom: 32 },
  rowBox: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 11,
    marginBottom: 8,
    backgroundColor: '#fafcff',
  },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  bold: { fontSize: 13, fontWeight: '800', color: COLORS.text, flex: 1 },
  muted: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  empty: { textAlign: 'center', fontSize: 12, color: COLORS.textMuted, paddingVertical: 14 },
});
