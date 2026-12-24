import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS, RADIUS, SHADOW, STATUS_COLORS } from '../theme/tokens';

export function Card({ title, subtitle, right, children, style, noPadding = false }) {
  return (
    <View style={[styles.card, SHADOW.card, style]}>
      {(title || right) && (
        <View style={styles.cardHeader}>
          <View style={{ flex: 1 }}>
            {title && <Text style={styles.cardTitle}>{title}</Text>}
            {subtitle && <Text style={styles.cardSubtitle}>{subtitle}</Text>}
          </View>
          {right}
        </View>
      )}
      <View style={noPadding ? null : styles.cardBody}>{children}</View>
    </View>
  );
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon = null,
  style,
}) {
  const bgMap = {
    primary: COLORS.primary,
    navy: COLORS.navy,
    secondary: '#ffffff',
    danger: COLORS.rose,
    success: COLORS.emerald,
    warning: COLORS.amber,
    ghost: 'transparent',
  };
  const textMap = {
    primary: '#ffffff',
    navy: '#ffffff',
    secondary: COLORS.textSecondary,
    danger: '#ffffff',
    success: '#ffffff',
    warning: '#ffffff',
    ghost: COLORS.primary,
  };
  const borderColor = variant === 'secondary' ? COLORS.borderStrong : 'transparent';
  const padV = size === 'sm' ? 7 : size === 'lg' ? 13 : 10;
  const padH = size === 'sm' ? 12 : size === 'lg' ? 18 : 14;
  const fontSize = size === 'sm' ? 12 : size === 'lg' ? 15 : 13;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        {
          backgroundColor: bgMap[variant] || COLORS.primary,
          borderColor,
          borderWidth: variant === 'secondary' ? 1 : 0,
          paddingVertical: padV,
          paddingHorizontal: padH,
          opacity: disabled || loading ? 0.6 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textMap[variant] || '#fff'} />
      ) : (
        <>
          {icon}
          <Text style={[styles.buttonText, { color: textMap[variant] || '#fff', fontSize }]}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

export function StatusBadge({ status, label }) {
  const key = String(status || '').toUpperCase();
  const cfg = STATUS_COLORS[key] || {
    bg: '#f1f5f9',
    text: '#475569',
    border: '#cbd5e1',
    label: key.replace(/_/g, ' ') || 'Unknown',
  };
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: cfg.bg, borderColor: cfg.border },
      ]}
    >
      <Text style={[styles.badgeText, { color: cfg.text }]} numberOfLines={1}>
        {label || cfg.label}
      </Text>
    </View>
  );
}

export function InputField({
  label,
  helper,
  error,
  multiline = false,
  numberOfLines = 1,
  style,
  ...props
}) {
  return (
    <View style={[styles.fieldWrap, style]}>
      {label && <Text style={styles.fieldLabel}>{label}</Text>}
      <TextInput
        placeholderTextColor={COLORS.textSubtle}
        multiline={multiline}
        numberOfLines={numberOfLines}
        textAlignVertical={multiline ? 'top' : 'center'}
        style={[
          styles.input,
          multiline && { minHeight: Math.max(76, numberOfLines * 24), paddingTop: 10 },
          error && { borderColor: COLORS.rose, backgroundColor: '#fff5f5' },
        ]}
        {...props}
      />
      {helper && !error && <Text style={styles.fieldHelper}>{helper}</Text>}
      {error && <Text style={styles.fieldError}>{error}</Text>}
    </View>
  );
}

export function ChipSelector({ label, options, value, onChange, helper }) {
  return (
    <View style={styles.fieldWrap}>
      {label && <Text style={styles.fieldLabel}>{label}</Text>}
      <View style={styles.chipRow}>
        {options.map((opt) => {
          const optVal = typeof opt === 'string' ? opt : opt.value;
          const optLabel = typeof opt === 'string' ? opt.replace(/_/g, ' ') : opt.label;
          const active = value === optVal;
          return (
            <TouchableOpacity
              key={optVal}
              onPress={() => onChange(optVal)}
              style={[
                styles.chip,
                active && { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
              ]}
            >
              <Text style={[styles.chipText, active && { color: '#ffffff' }]}>{optLabel}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {helper && <Text style={styles.fieldHelper}>{helper}</Text>}
    </View>
  );
}

export function StatCard({ label, value, subtitle, accent = COLORS.primary, icon }) {
  return (
    <View style={[styles.statCard, SHADOW.card]}>
      <View style={[styles.statAccentBar, { backgroundColor: accent }]} />
      <View style={styles.statInner}>
        <View style={{ flex: 1 }}>
          <Text style={styles.statLabel} numberOfLines={1}>{label}</Text>
          <Text style={styles.statValue} numberOfLines={1}>{value}</Text>
          {subtitle ? <Text style={styles.statSub} numberOfLines={1}>{subtitle}</Text> : null}
        </View>
        {icon ? <View style={[styles.statIconWrap, { backgroundColor: `${accent}15` }]}>{icon}</View> : null}
      </View>
    </View>
  );
}

export function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || '—'}</Text>
    </View>
  );
}

export function EmptyState({ icon, title, subtitle, action }) {
  return (
    <View style={styles.emptyWrap}>
      {icon && <View style={styles.emptyIcon}>{icon}</View>}
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle && <Text style={styles.emptySub}>{subtitle}</Text>}
      {action && <View style={{ marginTop: 14 }}>{action}</View>}
    </View>
  );
}

export function LoadingView({ text = 'Loading...' }) {
  return (
    <View style={styles.loadingWrap}>
      <ActivityIndicator size="large" color={COLORS.primary} />
      <Text style={styles.loadingText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surface,
    gap: 8,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.2,
  },
  cardSubtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  cardBody: {
    padding: 14,
  },
  button: {
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  buttonText: {
    fontWeight: '700',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  fieldWrap: {
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.md,
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: COLORS.text,
  },
  fieldHelper: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  fieldError: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.rose,
    marginTop: 4,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: '#ffffff',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  statCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    flex: 1,
    minWidth: '46%',
  },
  statAccentBar: {
    height: 3,
    width: '100%',
  },
  statInner: {
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: COLORS.textMuted,
    letterSpacing: 0.4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 3,
  },
  statSub: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  statIconWrap: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surface,
    gap: 10,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    flex: 0.44,
  },
  infoValue: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
    flex: 0.56,
    textAlign: 'right',
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
    paddingHorizontal: 20,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    backgroundColor: COLORS.bg,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
});
