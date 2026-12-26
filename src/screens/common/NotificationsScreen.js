import React, { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Image, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { notificationApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { resolveFileUrl } from '../../config/env';
import { StackHeader } from '../../components/ScreenLayout';
import { Button, EmptyState, LoadingView } from '../../components/UI';
import { COLORS, RADIUS, SHADOW } from '../../theme/tokens';
import { formatDateTime } from '../../utils/constants';

export default function NotificationsScreen({ navigation }) {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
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
      if (user?.role === 'ASSESSOR') {
        navigation.navigate('AssessorCaseDetail', { claimId: item.claimId });
      } else {
        navigation.navigate('ClaimDetail', { claimId: item.claimId });
      }
    }
  };

  return (
    <View style={styles.container}>
      <StackHeader
        title="Notifications"
        subtitle="Live claim alerts, assignments & approvals"
        onBack={() => navigation.goBack()}
        right={
          items.some((i) => !i.isRead) ? (
            <Button title="Mark Read" size="sm" variant="secondary" onPress={markAllRead} />
          ) : null
        }
      />
      {loading ? (
        <LoadingView text="Loading notifications..." />
      ) : (
        <FlatList
          data={items}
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
              <View style={styles.cardBodyRow}>
                {item.vehicleImageUrl ? (
                  <Image
                    source={{ uri: resolveFileUrl(item.vehicleImageUrl) }}
                    style={styles.vehThumb}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.vehThumbPlaceholder}>
                    <Ionicons name="car-sport-outline" size={22} color={COLORS.primary} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <View style={styles.row}>
                    <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                    {!item.isRead && <View style={styles.unreadDot} />}
                  </View>
                  <Text style={styles.msg}>{item.message}</Text>
                  <View style={styles.metaRow}>
                    <Text style={styles.metaText}>{item.claimNumber || 'System'}</Text>
                    <Text style={styles.metaText}>{formatDateTime(item.createdAt)}</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  list: { paddingHorizontal: 16, paddingTop: 14 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 10,
  },
  cardBodyRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 11 },
  vehThumb: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.md,
    backgroundColor: '#e2e8f0',
    borderWidth: 1.5,
    borderColor: COLORS.primaryBorder,
  },
  vehThumbPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontSize: 13, fontWeight: '800', color: COLORS.text, flex: 1 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary },
  msg: { fontSize: 12, color: COLORS.textSecondary, marginTop: 5, lineHeight: 18 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  metaText: { fontSize: 10, fontWeight: '700', color: COLORS.textMuted },
});
