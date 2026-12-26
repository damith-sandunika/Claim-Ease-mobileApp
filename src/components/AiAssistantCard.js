import React, { useState } from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { aiApi } from '../api';
import { getErrorMessage } from '../api/axiosInstance';
import { resolveFileUrl } from '../config/env';
import { Button } from './UI';
import { COLORS, RADIUS, SHADOW } from '../theme/tokens';
import { formatRs } from '../utils/constants';

/**
 * Exact-aspect-ratio photo viewer so AI percentage bounding boxes
 * align 1:1 with the real damaged pixels (no resizeMode="cover" cropping drift).
 */
function MarkedDamageImage({ uri, markers = [], selectedIdx = null, onSelectMarker = null }) {
  const [aspect, setAspect] = useState(4 / 3);

  return (
    <View style={[styles.exactImgContainer, { aspectRatio: aspect }]}>
      <Image
        source={{ uri }}
        style={styles.exactImg}
        resizeMode="contain"
        onLoad={(e) => {
          const w = e?.nativeEvent?.source?.width;
          const h = e?.nativeEvent?.source?.height;
          if (w && h && h > 0) {
            setAspect(Math.max(0.65, Math.min(2.2, w / h)));
          }
        }}
      />
      {markers.map((m, idx) => {
        const severe = m.severity === 'SEVERE' || m.severity === 'TOTAL_LOSS';
        const isSelected = selectedIdx === idx;
        const left = Math.max(1, Math.min(84, Number(m.xPercent ?? 18)));
        const top = Math.max(1, Math.min(82, Number(m.yPercent ?? 22)));
        const width = Math.max(12, Math.min(98 - left, Number(m.wPercent ?? 28)));
        const height = Math.max(12, Math.min(98 - top, Number(m.hPercent ?? 24)));
        const strokeColor = severe ? '#ef4444' : '#f59e0b';
        const fillColor = isSelected
          ? severe
            ? 'rgba(239,68,68,0.34)'
            : 'rgba(245,158,11,0.34)'
          : severe
          ? 'rgba(239,68,68,0.18)'
          : 'rgba(245,158,11,0.18)';

        return (
          <TouchableOpacity
            key={idx}
            activeOpacity={0.85}
            onPress={() => onSelectMarker && onSelectMarker(idx)}
            style={[
              styles.markerBox,
              {
                left: `${left}%`,
                top: `${top}%`,
                width: `${width}%`,
                height: `${height}%`,
                borderColor: strokeColor,
                borderWidth: isSelected ? 3 : 2,
                backgroundColor: fillColor,
              },
            ]}
          >
            <View
              style={[
                styles.markerNumPin,
                { backgroundColor: severe ? '#dc2626' : '#d97706' },
              ]}
            >
              <Text style={styles.markerNumTxt}>{idx + 1}</Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function AiAssistantCard({
  claimId,
  mode = 'damage',
  photoCount = null,
  embedded = false,
  onBeforeAnalyze = null,
  onApplyDamage = null,
}) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [selectedMarkerKey, setSelectedMarkerKey] = useState(null);

  const meta = {
    damage: {
      title: 'AI Before-vs-After Visual Inspector',
      subtitle:
        'Compares Policy Original (Before) vs Uploaded Accident (After) photos and marks exact damaged areas',
      btn: 'Inspect with AI',
    },
    fraud: {
      title: 'AI Fraud Risk & Manager Brief',
      subtitle: 'Cross-checks timing, story, history & quotes with Zero-PII redaction',
      btn: 'Run AI Fraud & Brief Audit',
    },
    quotes: {
      title: 'AI Quote Fairness Auditor',
      subtitle: 'Compares garage quotes against Field Officer estimate & market rates',
      btn: 'Run AI Quote Audit',
    },
  }[mode];

  const needsPhotos = mode === 'damage' && photoCount !== null && photoCount <= 0;

  const handleRun = async () => {
    if (needsPhotos) {
      Alert.alert(
        'Upload Damaged Photo First',
        'Please capture or upload at least 1 damaged vehicle photo above (Front, Rear, Left, or Right) before tapping Inspect with AI.'
      );
      return;
    }
    setLoading(true);
    try {
      if (onBeforeAnalyze) {
        await onBeforeAnalyze();
      }
      const data =
        mode === 'damage'
          ? await aiApi.analyzeDamage(claimId)
          : mode === 'fraud'
          ? await aiApi.auditFraud(claimId)
          : await aiApi.auditQuotes(claimId);
      setResult(data);
      setSelectedMarkerKey(null);
    } catch (err) {
      Alert.alert('AI Inspection Error', getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.wrap, !embedded && SHADOW.card, embedded && styles.wrapEmbedded]}>
      <View style={styles.headRow}>
        <View style={styles.iconBox}>
          <Ionicons name="sparkles" size={18} color={COLORS.indigo} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.titleLine}>
            <Text style={styles.title}>{meta.title}</Text>
            <View style={styles.pdpaPill}>
              <Ionicons name="shield-checkmark" size={10} color={COLORS.emerald} />
              <Text style={styles.pdpaText}>PDPA Safe</Text>
            </View>
          </View>
          <Text style={styles.sub}>{meta.subtitle}</Text>
        </View>
      </View>

      {needsPhotos && (
        <View style={styles.photoHintBox}>
          <Ionicons name="camera-outline" size={14} color={COLORS.amber} />
          <Text style={styles.photoHintTxt}>
            Upload at least 1 damaged photo above to unlock AI Visual Inspection
          </Text>
        </View>
      )}

      <Button
        title={result ? 'Re-Inspect with AI' : meta.btn}
        variant={needsPhotos ? 'secondary' : 'navy'}
        size="md"
        loading={loading}
        onPress={handleRun}
        icon={<Ionicons name="scan-outline" size={16} color={needsPhotos ? COLORS.navy : '#ffffff'} />}
        style={{ marginTop: 10 }}
      />

      {result && mode === 'damage' && (
        <View style={styles.resultBox}>
          {/* Top Verdict Pills */}
          <View style={styles.badgeRow}>
            <Text
              style={[
                styles.chipBlue,
                (result.damageSeverity === 'SEVERE' || result.damageSeverity === 'TOTAL_LOSS') &&
                  styles.chipRose,
              ]}
            >
              Severity: {result.damageSeverity}
            </Text>
            <Text style={styles.chipGreen}>
              {formatRs(result.estimatedMinRs)} – {formatRs(result.estimatedMaxRs)}
            </Text>
            <Text style={styles.chipNeutral}>
              {result.mode === 'LIVE_OPENAI' ? 'OpenAI Vision' : result.mode === 'LIVE_GEMINI' ? 'Gemini Vision' : 'Local Engine'}
            </Text>
          </View>

          {/* High-Resolution Before vs After Visual Comparison with Exact Bounding Boxes */}
          {(Object.keys(result.afterPhotosByAngle || {}).length > 0 ||
            Object.keys(result.beforePhotosByAngle || {}).length > 0) && (
            <View style={{ marginBottom: 12 }}>
              <Text style={styles.visualSectionTitle}>
                BEFORE (ORIGINAL) VS AFTER (AI MARKED DAMAGE)
              </Text>
              {Array.from(
                new Set([
                  ...Object.keys(result.afterPhotosByAngle || {}),
                  ...Object.keys(result.beforePhotosByAngle || {}),
                ])
              ).map((angle) => {
                const beforeUrl = result.beforePhotosByAngle?.[angle];
                const afterUrl = result.afterPhotosByAngle?.[angle];
                const markers = (result.damageMarkers || []).filter(
                  (m) => (m.angle || '').toUpperCase() === angle.toUpperCase()
                );
                return (
                  <View key={angle} style={styles.angleCompareCard}>
                    <View style={styles.angleCompareHead}>
                      <View style={styles.anglePill}>
                        <Ionicons name="eye-outline" size={12} color="#ffffff" />
                        <Text style={styles.anglePillTxt}>{angle} VIEW</Text>
                      </View>
                      <Text style={styles.angleMarkerCount}>
                        {markers.length > 0
                          ? `${markers.length} Damaged Zone${markers.length > 1 ? 's' : ''} Marked`
                          : 'Compared'}
                      </Text>
                    </View>

                    {/* Original BEFORE Photo */}
                    <View style={{ marginBottom: 10 }}>
                      <View style={styles.photoBannerTagBefore}>
                        <Ionicons name="checkmark-circle" size={12} color={COLORS.emerald} />
                        <Text style={styles.beforeTag}>BEFORE ACCIDENT (POLICY ORIGINAL)</Text>
                      </View>
                      {beforeUrl ? (
                        <Image
                          source={{ uri: resolveFileUrl(beforeUrl) }}
                          style={styles.beforeFullImg}
                          resizeMode="contain"
                        />
                      ) : (
                        <View style={styles.noPhotoBox}>
                          <Ionicons name="image-outline" size={18} color={COLORS.textSubtle} />
                          <Text style={styles.noPhotoTxt}>No policy original photo for {angle} view</Text>
                        </View>
                      )}
                    </View>

                    {/* Damaged AFTER Photo with Exact Pixel-Aligned Bounding Boxes */}
                    <View>
                      <View style={styles.photoBannerTagAfter}>
                        <Ionicons name="alert-circle" size={12} color={COLORS.rose} />
                        <Text style={styles.afterTag}>AFTER ACCIDENT (AI MARKED DAMAGE ZONES)</Text>
                      </View>
                      {afterUrl ? (
                        <MarkedDamageImage
                          uri={resolveFileUrl(afterUrl)}
                          markers={markers}
                          selectedIdx={
                            selectedMarkerKey?.startsWith(`${angle}-`)
                              ? Number(selectedMarkerKey.split('-')[1])
                              : null
                          }
                          onSelectMarker={(idx) => setSelectedMarkerKey(`${angle}-${idx}`)}
                        />
                      ) : (
                        <View style={styles.noPhotoBox}>
                          <Text style={styles.noPhotoTxt}>No accident photo for {angle}</Text>
                        </View>
                      )}
                    </View>

                    {/* Numbered Damage Legend for this Angle */}
                    {markers.length > 0 && (
                      <View style={styles.angleLegendBox}>
                        {markers.map((m, idx) => {
                          const severe = m.severity === 'SEVERE' || m.severity === 'TOTAL_LOSS';
                          const isSel = selectedMarkerKey === `${angle}-${idx}`;
                          return (
                            <TouchableOpacity
                              key={idx}
                              activeOpacity={0.8}
                              onPress={() => setSelectedMarkerKey(`${angle}-${idx}`)}
                              style={[styles.legendRow, isSel && styles.legendRowSelected]}
                            >
                              <View
                                style={[
                                  styles.legendNumBadge,
                                  { backgroundColor: severe ? '#dc2626' : '#d97706' },
                                ]}
                              >
                                <Text style={styles.legendNumTxt}>{idx + 1}</Text>
                              </View>
                              <View style={{ flex: 1 }}>
                                <Text style={styles.legendPart}>{m.label}</Text>
                                <Text style={styles.legendSev}>{m.severity}</Text>
                              </View>
                              {m.estimatedPartCostRs != null && (
                                <Text style={styles.legendCost}>{formatRs(m.estimatedPartCostRs)}</Text>
                              )}
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}

          <Text style={styles.bodyLine}>
            <Text style={styles.bold}>Detected Damaged Parts: </Text>
            {result.damagedParts}
          </Text>
          <Text style={styles.bodyLine}>
            <Text style={styles.bold}>AI Findings: </Text>
            {result.findingsSummary}
          </Text>
          <Text style={styles.smallNote}>
            Before/After Check ({result.baselinePhotosCount} baseline vs {result.accidentPhotosCount} accident):{' '}
            {result.preExistingDamageNotes}
          </Text>
          <Text style={styles.smallNote}>Price Grounding: {result.groundingSource}</Text>

          {onApplyDamage && (
            <Button
              title="Auto-Fill Step 4 Assessment Form"
              variant="success"
              size="md"
              style={{ marginTop: 12 }}
              icon={<Ionicons name="checkmark-done-outline" size={16} color="#ffffff" />}
              onPress={() => onApplyDamage(result)}
            />
          )}
        </View>
      )}

      {result && mode === 'fraud' && (
        <View style={styles.resultBox}>
          <View style={styles.badgeRow}>
            <Text
              style={[
                styles.chipBlue,
                result.riskLevel === 'HIGH' && styles.chipRose,
                result.riskLevel === 'LOW' && styles.chipGreen,
              ]}
            >
              Risk: {result.riskScore}/100 ({result.riskLevel})
            </Text>
            <Text style={styles.chipNeutral}>{result.recommendedAction}</Text>
          </View>
          <Text style={styles.bodyLine}>
            <Text style={styles.bold}>Manager Brief: </Text>
            {result.managerBrief}
          </Text>
          <Text style={styles.bodyLine}>
            <Text style={styles.bold}>Formal Summary: </Text>
            {result.formalEnglishSummary}
          </Text>
          {(result.redFlags || []).map((f, idx) => (
            <Text key={idx} style={styles.flagLine}>• {f}</Text>
          ))}
        </View>
      )}

      {result && mode === 'quotes' && (
        <View style={styles.resultBox}>
          {result.recommendedGarageName && (
            <Text style={styles.chipGreen}>
              Best Fair Quote: {result.recommendedGarageName}
              {result.recommendedPayoutRs != null ? ` • Net ${formatRs(result.recommendedPayoutRs)}` : ''}
            </Text>
          )}
          <Text style={[styles.bodyLine, { marginTop: 6 }]}>{result.fairnessSummary}</Text>
          {(result.flaggedLineItems || []).map((f, idx) => (
            <Text key={idx} style={styles.flagLine}>• {f}</Text>
          ))}
        </View>
      )}

      {result && (
        <Text style={styles.pdpaFooter}>
          Sri Lanka PDPA-2022 Protected • Model: {result.modelUsed} • Redacted:{' '}
          {(result.redactedPiiFields || []).join(', ')}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: '#f5f7ff',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.indigoBorder,
    padding: 14,
    marginBottom: 14,
  },
  wrapEmbedded: {
    marginTop: 12,
    marginBottom: 0,
    backgroundColor: '#f8faff',
  },
  headRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.indigoBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleLine: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  title: { fontSize: 13, fontWeight: '800', color: COLORS.text },
  pdpaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.emeraldBg,
    borderWidth: 1,
    borderColor: COLORS.emeraldBorder,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  pdpaText: { fontSize: 9, fontWeight: '800', color: COLORS.emerald, textTransform: 'uppercase' },
  sub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2, lineHeight: 15 },
  photoHintBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.amberBg,
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  photoHintTxt: { flex: 1, fontSize: 11, fontWeight: '700', color: '#92400e' },
  resultBox: {
    marginTop: 12,
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  chipBlue: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.indigo,
    backgroundColor: COLORS.indigoBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
  chipGreen: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.emerald,
    backgroundColor: COLORS.emeraldBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
  chipRose: {
    color: '#be123c',
    backgroundColor: '#ffe4e6',
  },
  chipNeutral: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
  visualSectionTitle: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.navy,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  angleCompareCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: '#f8fafc',
    padding: 10,
    marginBottom: 10,
  },
  angleCompareHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  anglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.navy,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  anglePillTxt: { fontSize: 10, fontWeight: '900', color: '#ffffff' },
  angleMarkerCount: { fontSize: 11, fontWeight: '800', color: '#e11d48' },
  photoBannerTagBefore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  photoBannerTagAfter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  beforeTag: { fontSize: 10, fontWeight: '800', color: COLORS.emerald },
  afterTag: { fontSize: 10, fontWeight: '800', color: '#e11d48' },
  beforeFullImg: {
    width: '100%',
    height: 170,
    borderRadius: RADIUS.sm,
    backgroundColor: '#0f172a',
  },
  exactImgContainer: {
    position: 'relative',
    width: '100%',
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    backgroundColor: '#0f172a',
    borderWidth: 1.5,
    borderColor: '#fda4af',
  },
  exactImg: {
    width: '100%',
    height: '100%',
  },
  noPhotoBox: {
    width: '100%',
    height: 96,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    gap: 4,
  },
  noPhotoTxt: { fontSize: 11, color: COLORS.textMuted },
  markerBox: {
    position: 'absolute',
    borderRadius: 5,
  },
  markerNumPin: {
    position: 'absolute',
    top: -10,
    left: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#ffffff',
  },
  markerNumTxt: { color: '#ffffff', fontSize: 10, fontWeight: '900' },
  angleLegendBox: {
    marginTop: 8,
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: '#fecdd3',
    overflow: 'hidden',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#fff1f2',
  },
  legendRowSelected: {
    backgroundColor: '#fff1f2',
  },
  legendNumBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendNumTxt: { color: '#ffffff', fontSize: 11, fontWeight: '900' },
  legendPart: { fontSize: 12, fontWeight: '800', color: COLORS.text },
  legendSev: { fontSize: 10, fontWeight: '700', color: COLORS.textMuted },
  legendCost: { fontSize: 12, fontWeight: '900', color: COLORS.navy },
  bodyLine: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 17, marginBottom: 5 },
  bold: { fontWeight: '800', color: COLORS.text },
  smallNote: { fontSize: 11, color: COLORS.textMuted, lineHeight: 16, marginTop: 3 },
  flagLine: { fontSize: 11, color: COLORS.textSecondary, lineHeight: 16, marginTop: 3 },
  pdpaFooter: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 10,
    lineHeight: 14,
  },
});
