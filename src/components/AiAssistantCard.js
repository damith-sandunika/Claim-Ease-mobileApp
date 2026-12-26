import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { aiApi } from '../api';
import { getErrorMessage } from '../api/axiosInstance';
import { Button } from './UI';
import { COLORS, RADIUS, SHADOW } from '../theme/tokens';
import { formatRs } from '../utils/constants';

export default function AiAssistantCard({
  claimId,
  mode = 'damage',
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
    borderRadius: RADIUS.sm,
  },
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
