import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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
  const padV = size === 'sm' ? 8 : size === 'lg' ? 14 : 11;
  const padH = size === 'sm' ? 12 : size === 'lg' ? 18 : 15;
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
          <Text
            numberOfLines={1}
            style={[styles.buttonText, { color: textMap[variant] || '#fff', fontSize }]}
          >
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
    <View style={[styles.badge, { backgroundColor: cfg.bg, borderColor: cfg.border }]}>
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
  rightElement = null,
  style,
  ...props
}) {
  return (
    <View style={[styles.fieldWrap, style]}>
      {label && <Text style={styles.fieldLabel}>{label}</Text>}
      <View
        style={[
          styles.inputBox,
          multiline && { alignItems: 'flex-start', minHeight: Math.max(82, numberOfLines * 26) },
          error && { borderColor: COLORS.rose, backgroundColor: '#fff5f5' },
        ]}
      >
        <TextInput
          placeholderTextColor={COLORS.textSubtle}
          multiline={multiline}
          numberOfLines={numberOfLines}
          textAlignVertical={multiline ? 'top' : 'center'}
          style={[styles.inputInner, multiline && { paddingTop: 10, paddingBottom: 10 }]}
          {...props}
        />
        {rightElement ? <View style={styles.inputRight}>{rightElement}</View> : null}
      </View>
      {helper && !error && <Text style={styles.fieldHelper}>{helper}</Text>}
      {error && <Text style={styles.fieldError}>{error}</Text>}
    </View>
  );
}

export function SelectPicker({ label, value, options, onChange, placeholder = 'Select...', helper }) {
  const [open, setOpen] = useState(false);
  const selectedObj = options.find((o) => (typeof o === 'string' ? o : o.value) === value);
  const displayLabel = selectedObj
    ? typeof selectedObj === 'string'
      ? selectedObj
      : selectedObj.label
    : placeholder;

  return (
    <View style={styles.fieldWrap}>
      {label && <Text style={styles.fieldLabel}>{label}</Text>}
      <TouchableOpacity
        activeOpacity={0.75}
        onPress={() => setOpen(true)}
        style={styles.selectTrigger}
      >
        <Text style={[styles.selectText, !selectedObj && { color: COLORS.textSubtle }]} numberOfLines={1}>
          {displayLabel}
        </Text>
        <Ionicons name="chevron-down" size={18} color={COLORS.textMuted} />
      </TouchableOpacity>
      {helper && <Text style={styles.fieldHelper}>{helper}</Text>}

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setOpen(false)}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalSheet} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHead}>
              <Text style={styles.modalTitle}>{label || 'Select Option'}</Text>
              <TouchableOpacity onPress={() => setOpen(false)} style={styles.modalClose}>
                <Ionicons name="close" size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={options}
              keyExtractor={(item, idx) => (typeof item === 'string' ? item : String(item.value ?? idx))}
              renderItem={({ item }) => {
                const itemVal = typeof item === 'string' ? item : item.value;
                const itemLabel = typeof item === 'string' ? item : item.label;
                const active = itemVal === value;
                return (
                  <TouchableOpacity
                    onPress={() => {
                      onChange(itemVal);
                      setOpen(false);
                    }}
                    style={[styles.modalRow, active && { backgroundColor: COLORS.primarySoft }]}
                  >
                    <Text style={[styles.modalRowText, active && { color: COLORS.navy, fontWeight: '800' }]}>
                      {itemLabel}
                    </Text>
                    {active && <Ionicons name="checkmark" size={18} color={COLORS.navy} />}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

export function ChipSelector({ label, options, value, onChange, helper, horizontal = false }) {
  const chips = options.map((opt) => {
    const optVal = typeof opt === 'string' ? opt : opt.value;
    const optLabel = typeof opt === 'string' ? opt.replace(/_/g, ' ') : opt.label;
    const active = value === optVal;
    return (
      <TouchableOpacity
        key={optVal}
        activeOpacity={0.75}
        onPress={() => onChange(optVal)}
        style={[
          styles.chip,
          active && { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
        ]}
      >
        <Text style={[styles.chipText, active && { color: '#ffffff' }]}>{optLabel}</Text>
      </TouchableOpacity>
    );
  });

  return (
    <View style={styles.fieldWrap}>
      {label && <Text style={styles.fieldLabel}>{label}</Text>}
      {horizontal ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRowHorizontal}
        >
          {chips}
        </ScrollView>
      ) : (
        <View style={styles.chipRow}>{chips}</View>
      )}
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
        {icon ? <View style={[styles.statIconWrap, { backgroundColor: `${accent}16` }]}>{icon}</View> : null}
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
      <ActivityIndicator size="large" color={COLORS.navy} />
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
    marginBottom: 14,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surface,
    gap: 10,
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
    padding: 15,
  },
  button: {
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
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
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.md,
    backgroundColor: '#ffffff',
  },
  inputInner: {
    flex: 1,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.text,
  },
  inputRight: {
    paddingRight: 10,
  },
  selectTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.md,
    backgroundColor: '#ffffff',
    paddingHorizontal: 13,
    paddingVertical: 12,
    gap: 8,
  },
  selectText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '68%',
    paddingBottom: 24,
  },
  modalHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  modalClose: {
    padding: 4,
  },
  modalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surface,
  },
  modalRowText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  fieldHelper: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 5,
    lineHeight: 15,
  },
  fieldError: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.rose,
    marginTop: 5,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  chipRowHorizontal: {
    flexDirection: 'row',
    gap: 7,
    paddingRight: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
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
  },
  statAccentBar: {
    height: 3,
    width: '100%',
  },
  statInner: {
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: COLORS.textMuted,
    letterSpacing: 0.4,
  },
  statValue: {
    fontSize: 20,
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
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surface,
    gap: 12,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    flex: 0.42,
  },
  infoValue: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
    flex: 0.58,
    textAlign: 'right',
    lineHeight: 17,
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
    paddingHorizontal: 22,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyIcon: {
    width: 50,
    height: 50,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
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
    marginTop: 5,
    lineHeight: 18,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: COLORS.bg,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
});
