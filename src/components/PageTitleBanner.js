import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOW } from '../theme/tokens';

// Exact 1:1 mobile replica of Claim-Ease-Frondend PageTitleBanner with signature diagonal blue diamond ribbons
export default function PageTitleBanner({ title, subtitle, badges = null, actions = null, onBack = null }) {
  return (
    <View style={styles.outer}>
      <View style={[styles.banner, SHADOW.card]}>
        {/* Signature diagonal blue diamond ribbons */}
        <View style={styles.ribbonLayer} pointerEvents="none">
          <View style={styles.ribbonSm} />
          <View style={styles.ribbonMd} />
          <View style={styles.ribbonLg} />
        </View>

        <View style={styles.leftRow}>
          {onBack && (
            <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.75}>
              <Ionicons name="arrow-back" size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>
          )}
          <View style={{ flex: 1 }}>
            <View style={styles.titleRow}>
              <Text style={styles.title} numberOfLines={1}>{title}</Text>
              {badges}
            </View>
            {subtitle ? (
              <Text style={styles.subtitle} numberOfLines={2}>{subtitle}</Text>
            ) : null}
          </View>
        </View>

        {actions ? <View style={styles.actionsRow}>{actions}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    marginBottom: 12,
  },
  banner: {
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  ribbonLayer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  ribbonSm: {
    position: 'absolute',
    right: 68,
    top: -12,
    width: 58,
    height: 58,
    borderRadius: 10,
    backgroundColor: 'rgba(219, 234, 254, 0.55)',
    transform: [{ rotate: '45deg' }],
  },
  ribbonMd: {
    position: 'absolute',
    right: 26,
    top: -18,
    width: 82,
    height: 82,
    borderRadius: 12,
    backgroundColor: 'rgba(191, 219, 254, 0.45)',
    transform: [{ rotate: '45deg' }],
  },
  ribbonLg: {
    position: 'absolute',
    right: -28,
    top: -26,
    width: 104,
    height: 104,
    borderRadius: 14,
    backgroundColor: 'rgba(147, 197, 253, 0.35)',
    transform: [{ rotate: '45deg' }],
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    zIndex: 2,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textMuted,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
    zIndex: 2,
  },
});
