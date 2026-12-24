import React, { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { notificationApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import PageTitleBanner from '../../components/PageTitleBanner';
import { Button, EmptyState, LoadingView } from '../../components/UI';
import { COLORS, RADIUS, SHADOW } from '../../theme/tokens';
import { formatDateTime } from '../../utils/constants';

export default function NotificationsScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await notificationApi.list();
      setItems(data || []);
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const markAllRead = async () => {
    try {
      await notificationApi.markAllRead();
      load();
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    }
  };

  const handleOpen = async (item) => {
    if (!item.isRead) {
      notificationApi.markRead(item.id).catch(() => {});
      setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, isRead: true } : x)));
    }
    if (item.claimId) {
      navigation.navigate('ClaimDetail', { claimId: item.claimId });
    }
  };

  if (loading) return <LoadingView text="Loading notifications..." />;

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
        ListHeaderComponent={
          <PageTitleBanner
            title="Notifications"
            subtitle="Live claim alerts, assignments, approvals, and payment updates"
            onBack={() => navigation.goBack()}
            actions={
              items.some((i) => !i.isRead) ? (
                <Button title="Mark All Read" size="sm" variant="secondary" onPress={markAllRead} />
              ) : null
            }
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon={<Ionicons name="notifications-off-outline" size={24} color={COLORS.primary} />}
            title="No notifications yet"
            subtitle="You'll receive real-time alerts here as claims progress."
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => handleOpen(item)}
            activeOpacity={0.75}
            style={[
              styles.card,
              SHADOW.card,
              !item.isRead && { borderLeftWidth: 3, borderLeftColor: COLORS.primary, backgroundColor: '#f8fbff' },
            ]}
          >
            <View style={styles.row}>
              <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
              {!item.isRead && <View style={styles.unreadDot} />}
            </View>
            <Text style={styles.msg}>{item.message}</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaText}>{item.claimNumber || 'System'}</Text>
              <Text style={styles.metaText}>{formatDateTime(item.createdAt)}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  list: { padding: 14, paddingBottom: 28 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 13,
    marginBottom: 10,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontSize: 13, fontWeight: '800', color: COLORS.text, flex: 1 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary },
  msg: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4, lineHeight: 18 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  metaText: { fontSize: 10, fontWeight: '700', color: COLORS.textMuted },
});
