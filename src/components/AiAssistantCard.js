import React, { useState } from 'react';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { aiApi } from '../api';
import { getErrorMessage } from '../api/axiosInstance';
import { resolveFileUrl } from '../config/env';
import { Button } from './UI';
import { COLORS, RADIUS, SHADOW } from '../theme/tokens';
import { formatRs } from '../utils/constants';

export default function AiAssistantCard({
  claimId,
  mode = 'damage',
  photoCount = null,
  onBeforeAnalyze = null,
  onApplyDamage = null,
}) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const meta = {
    damage: {
      title: 'AI Damage Inspector',
      subtitle: 'Before-vs-After photo analysis with DB-grounded Rs. repair range',
      btn: 'Run AI Damage Analysis',
    },
    fraud: {
      title: 'AI Fraud Risk & Manager Brief',
      subtitle: 'Cross-checks timing, story, history & quotes with Zero-PII redaction',
      btn: 'Run AI Fraud & Brief Audit',
    },
    quotes: {
      title: 'AI Quote Fairness Auditor',
      subtitle: 'Compares garage quotes against assessor estimate & market rates',
      btn: 'Run AI Quote Audit',
    },
  }[mode];

  const handleRun = async () => {
    if (mode === 'damage' && photoCount !== null && photoCount <= 0) {
      Alert.alert(
        'Upload Photos First',
        'Please capture or upload at least 1 damaged vehicle photo above (Front, Rear, Left, or Right) before running AI Visual Inspection.'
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
    } catch (err) {
      Alert.alert('AI Analysis Error', getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.wrap, SHADOW.card]}>
      <View style={styles.headRow}>
        <View style={styles.iconBox}>
          <Ionicons name="sparkles" size={18} color={COLORS.indigo} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.titleLine}>
            <Text style={styles.title}>{meta.title}</Text>
            <View style={styles.pdpaPill}>
              <Ionicons name="shield-checkmark" size={11} color={COLORS.emerald} />
              <Text style={styles.pdpaText}>PDPA Zero-PII</Text>
            </View>
          </View>
          <Text style={styles.sub}>{meta.subtitle}</Text>
        </View>
      </View>

      <Button
        title={result ? 'Re-Run PDPA-Safe AI' : meta.btn}
        variant="navy"
        size="sm"
        loading={loading}
        onPress={handleRun}
        icon={<Ionicons name="sparkles-outline" size={15} color="#ffffff" />}
        style={{ marginTop: 10 }}
      />

      {result && mode === 'damage' && (
        <View style={styles.resultBox}>
          <View style={styles.badgeRow}>
            <Text style={styles.chipBlue}>Severity: {result.damageSeverity}</Text>
            <Text style={styles.chipGreen}>
              {formatRs(result.estimatedMinRs)} – {formatRs(result.estimatedMaxRs)}
            </Text>
          </View>

          {/* Visual Before vs After Photos with Marked Damage Bounding Boxes */}
          {(Object.keys(result.afterPhotosByAngle || {}).length > 0 ||
            Object.keys(result.beforePhotosByAngle || {}).length > 0) && (
            <View style={{ marginBottom: 10 }}>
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
                      <Text style={styles.angleCompareTitle}>{angle} VIEW</Text>
                      <Text style={styles.angleMarkerCount}>
                        {markers.length > 0 ? `${markers.length} damage zone(s)` : 'Compared'}
                      </Text>
                    </View>
                    <View style={styles.compareRow}>
                      <View style={styles.compareCol}>
                        <Text style={styles.beforeTag}>BEFORE</Text>
                        {beforeUrl ? (
                          <Image
                            source={{ uri: resolveFileUrl(beforeUrl) }}
                            style={styles.compareImg}
                            resizeMode="cover"
                          />
                        ) : (
                          <View style={styles.noPhotoBox}>
                            <Text style={styles.noPhotoTxt}>No baseline</Text>
                          </View>
                        )}
                      </View>
                      <View style={styles.compareCol}>
                        <Text style={styles.afterTag}>AFTER (MARKED)</Text>
                        {afterUrl ? (
                          <View style={styles.markedImgWrap}>
                            <Image
                              source={{ uri: resolveFileUrl(afterUrl) }}
                              style={styles.compareImg}
                              resizeMode="cover"
                            />
                            {markers.map((m, idx) => {
                              const severe = m.severity === 'SEVERE' || m.severity === 'TOTAL_LOSS';
                              return (
                                <View
                                  key={idx}
                                  pointerEvents="none"
                                  style={[
                                    styles.markerBox,
                                    {
                                      left: `${Math.max(2, Math.min(82, m.xPercent ?? 18))}%`,
                                      top: `${Math.max(2, Math.min(78, m.yPercent ?? 22))}%`,
                                      width: `${Math.max(16, Math.min(78, m.wPercent ?? 34))}%`,
                                      height: `${Math.max(16, Math.min(72, m.hPercent ?? 28))}%`,
                                      borderColor: severe ? '#f43f5e' : '#f59e0b',
                                      backgroundColor: severe ? 'rgba(244,63,94,0.22)' : 'rgba(245,158,11,0.22)',
                                    },
                                  ]}
                                >
                                  <View
                                    style={[
                                      styles.markerLabelPill,
                                      { backgroundColor: severe ? '#e11d48' : '#d97706' },
                                    ]}
                                  >
                                    <Text style={styles.markerLabelTxt} numberOfLines={1}>
                                      #{idx + 1} {m.label}
                                    </Text>
                                  </View>
                                </View>
                              );
                            })}
                          </View>
                        ) : (
                          <View style={styles.noPhotoBox}>
                            <Text style={styles.noPhotoTxt}>No photo</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          {result.damageMarkers?.length > 0 && (
            <View style={styles.markerBreakdown}>
              <Text style={styles.markerBreakdownTitle}>Marked Damage Parts (Sri Lanka 2026 Rates)</Text>
              {result.damageMarkers.map((m, idx) => (
                <View key={idx} style={styles.markerLine}>
                  <Text style={styles.markerLinePart} numberOfLines={1}>
                    #{idx + 1} [{m.angle}] {m.label}
                  </Text>
                  {m.estimatedPartCostRs != null && (
                    <Text style={styles.markerLineCost}>{formatRs(m.estimatedPartCostRs)}</Text>
                  )}
                </View>
              ))}
            </View>
          )}

          <Text style={styles.bodyLine}>
            <Text style={styles.bold}>Parts: </Text>
            {result.damagedParts}
          </Text>
          <Text style={styles.bodyLine}>
            <Text style={styles.bold}>Findings: </Text>
            {result.findingsSummary}
          </Text>
          <Text style={styles.smallNote}>
            Before/After ({result.baselinePhotosCount} baseline vs {result.accidentPhotosCount} accident):{' '}
            {result.preExistingDamageNotes}
          </Text>
          <Text style={styles.smallNote}>Grounding: {result.groundingSource}</Text>

          {onApplyDamage && (
            <Button
              title="Auto-Fill Step 4 Form"
              variant="success"
              size="sm"
              style={{ marginTop: 10 }}
              icon={<Ionicons name="checkmark-done-outline" size={15} color="#ffffff" />}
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
          Sri Lanka PDPA-2022 Protected • Redacted: {(result.redactedPiiFields || []).join(', ')}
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
  resultBox: {
    marginTop: 12,
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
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
  visualSectionTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.navy,
    letterSpacing: 0.4,
    marginBottom: 6,
  },
  angleCompareCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    padding: 8,
    marginBottom: 8,
  },
  angleCompareHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  angleCompareTitle: { fontSize: 10, fontWeight: '900', color: COLORS.primary },
  angleMarkerCount: { fontSize: 10, fontWeight: '700', color: COLORS.rose },
  compareRow: { flexDirection: 'row', gap: 8 },
  compareCol: { flex: 1 },
  beforeTag: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.emerald,
    marginBottom: 3,
  },
  afterTag: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.rose,
    marginBottom: 3,
  },
  markedImgWrap: {
    position: 'relative',
    width: '100%',
    height: 115,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    backgroundColor: '#0f172a',
  },
  compareImg: {
    width: '100%',
    height: 115,
    borderRadius: RADIUS.sm,
    backgroundColor: '#e2e8f0',
  },
  noPhotoBox: {
    width: '100%',
    height: 115,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  noPhotoTxt: { fontSize: 10, color: COLORS.textMuted },
  markerBox: {
    position: 'absolute',
    borderWidth: 2,
    borderRadius: 4,
  },
  markerLabelPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderBottomRightRadius: 4,
  },
  markerLabelTxt: { color: '#ffffff', fontSize: 8, fontWeight: '900' },
  markerBreakdown: {
    backgroundColor: '#fff1f2',
    borderWidth: 1,
    borderColor: '#fecdd3',
    borderRadius: RADIUS.sm,
    padding: 8,
    marginBottom: 8,
  },
  markerBreakdownTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#9f1239',
    marginBottom: 4,
  },
  markerLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 2,
  },
  markerLinePart: { flex: 1, fontSize: 11, fontWeight: '600', color: COLORS.text },
  markerLineCost: { fontSize: 11, fontWeight: '800', color: COLORS.navy },
  chipGreen: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.emerald,
    backgroundColor: COLORS.emeraldBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
    alignSelf: 'flex-start',
  },
  chipRose: {
    color: COLORS.rose,
    backgroundColor: COLORS.roseBg,
  },
  chipNeutral: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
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
