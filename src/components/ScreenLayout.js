import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../theme/tokens';

/**
 * Unified SafeArea wrapper for ALL pushed Stack screens (ClaimDetail, ReportAccident,
 * AssessorCaseDetail, GarageEstimateForm, Notifications, etc.).
 * Guarantees a crisp Brand Navy header under the status bar with zero notch/clock overlap,
 * consistent 16px margins, keyboard avoidance, and bottom safe-area inset padding.
 */
export function StackHeader({ title, subtitle, onBack, right = null }) {
  const insets = useSafeAreaInsets();
  const topPad = Math.max(insets.top, Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0);

  return (
    <View style={[styles.stackHeader, { paddingTop: topPad + 10 }]}>
      <View style={styles.stackRow}>
        {onBack && (
          <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.75}>
            <Ionicons name="arrow-back" size={20} color="#ffffff" />
          </TouchableOpacity>
        )}
        <View style={{ flex: 1 }}>
          <Text style={styles.stackTitle} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.stackSub} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {right}
      </View>
    </View>
  );
}

export default function ScreenLayout({
  children,
  headerTitle = null,
  headerSubtitle = null,
  onBack = null,
  headerRight = null,
  scroll = true,
  refreshing = false,
  onRefresh = null,
  keyboardAvoiding = false,
  contentStyle = null,
}) {
  const insets = useSafeAreaInsets();

  const inner = scroll ? (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: Math.max(insets.bottom, 16) + 20 },
        contentStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.navy]}
            tintColor={COLORS.navy}
          />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, contentStyle]}>{children}</View>
  );

  const body = keyboardAvoiding ? (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {inner}
    </KeyboardAvoidingView>
  ) : (
    inner
  );

  return (
    <View style={styles.root}>
      {headerTitle && (
        <StackHeader
          title={headerTitle}
          subtitle={headerSubtitle}
          onBack={onBack}
          right={headerRight}
        />
      )}
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  stackHeader: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 16,
    paddingBottom: 15,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    borderBottomWidth: 3,
    borderBottomColor: COLORS.maroon,
  },
  stackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stackTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  stackSub: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
});
