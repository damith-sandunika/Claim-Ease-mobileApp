import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SHADOW } from '../theme/tokens';

// Exact 1:1 mobile replica of Claim-Ease-Frondend PageTitleBanner with signature diagonal blue diamond ribbons
export default function PageTitleBanner({ title, subtitle, badges = null, actions = null }) {
  return (
    <View style={styles.outer}>
      <View style={[styles.banner, SHADOW.card]}>
        {/* Signature diagonal blue diamond ribbons */}
        <View style={styles.ribbonLayer} pointerEvents="none">
          <View style={styles.ribbonSm} />
          <View style={styles.ribbonMd} />
          <View style={styles.ribbonLg} />
        </View>

        <View style={styles.contentWrap}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={2}>{title}</Text>
            {badges}
          </View>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={2}>{subtitle}</Text>
          ) : null}
        </View>

        {actions ? <View style={styles.actionsRow}>{actions}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    marginBottom: 14,
  },
  banner: {
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 15,
    paddingVertical: 14,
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
    width: 60,
    height: 60,
    borderRadius: 10,
    backgroundColor: 'rgba(219, 234, 254, 0.55)',
    transform: [{ rotate: '45deg' }],
  },
  ribbonMd: {
    position: 'absolute',
    right: 26,
    top: -18,
    width: 84,
    height: 84,
    borderRadius: 12,
    backgroundColor: 'rgba(191, 219, 254, 0.45)',
    transform: [{ rotate: '45deg' }],
  },
  ribbonLg: {
    position: 'absolute',
    right: -28,
    top: -26,
    width: 108,
    height: 108,
    borderRadius: 14,
    backgroundColor: 'rgba(147, 197, 253, 0.35)',
    transform: [{ rotate: '45deg' }],
  },
  contentWrap: {
    zIndex: 2,
  },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textMuted,
    marginTop: 4,
    lineHeight: 17,
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
    zIndex: 2,
  },
});
