import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  approvalApi,
  assessorApi,
  claimApi,
  estimateApi,
  garageApi,
  paymentApi,
  suspiciousApi,
} from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { resolveFileUrl } from '../../config/env';
import { useAuth } from '../../context/AuthContext';
import ScreenLayout from '../../components/ScreenLayout';
import AiAssistantCard from '../../components/AiAssistantCard';
import { Button, Card, ChipSelector, InfoRow, InputField, LoadingView, StatusBadge } from '../../components/UI';
import { COLORS, RADIUS, SHADOW } from '../../theme/tokens';
import {
  formatDateTime,
  formatRs,
  PAYMENT_METHODS,
  RECIPIENT_TYPES,
  ROLES,
  SUSPICIOUS_CATEGORIES,
} from '../../utils/constants';

const STEPS = [
  { key: 'accident', icon: 'car-outline', title: '1. Accident & Policy', desc: 'Incident report, GPS site, policy coverage & photos' },
  { key: 'assessor', icon: 'person-outline', title: '2. Assessor Inspection', desc: 'Assigned field assessor & site inspection findings' },
  { key: 'estimates', icon: 'construct-outline', title: '3. Garage Estimates', desc: 'Invite approved garages, compare quotes & select winner' },
  { key: 'approval', icon: 'shield-checkmark-outline', title: '4. Approval & Risk', desc: 'Multi-level approval decisions & suspicious claim flags' },
  { key: 'bill', icon: 'receipt-outline', title: '5. Final Repair Bill', desc: 'Completed repair invoice from awarded garage' },
  { key: 'payment', icon: 'card-outline', title: '6. Payment Settlement', desc: 'Record payout reference and close claim' },
  { key: 'audit', icon: 'list-outline', title: '7. Audit Trail', desc: 'Complete chronological log of all actions' },
];

export default function ClaimDetailScreen({ route, navigation }) {
  const { claimId } = route.params;
  const { user } = useAuth();
  const isStaff = [ROLES.CLAIMS_OFFICER, ROLES.CLAIMS_MANAGER, ROLES.ADMIN].includes(user?.role);
  const isManagerOrAdmin = [ROLES.CLAIMS_MANAGER, ROLES.ADMIN].includes(user?.role);

  const [claim, setClaim] = useState(null);
  const [step, setStep] = useState('accident');
  const [assessors, setAssessors] = useState([]);
  const [garages, setGarages] = useState([]);
  const [selectedGarageIds, setSelectedGarageIds] = useState([]);
  const [recommendedAmount, setRecommendedAmount] = useState('');
  const [flagCategory, setFlagCategory] = useState('INCONSISTENT_DAMAGE');
  const [flagReason, setFlagReason] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('BANK_TRANSFER');
  const [payRecipientType, setPayRecipientType] = useState('GARAGE');
  const [payRecipientName, setPayRecipientName] = useState('');
  const [payRef, setPayRef] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const detail = await claimApi.getDetail(claimId);
      setClaim(detail);
      if (detail?.approvedAmount) setPayAmount(String(detail.approvedAmount));
      if (isStaff) {
        const [a, g] = await Promise.all([
          assessorApi.getAll().catch(() => []),
          garageApi.getAll({ approvedOnly: true }).catch(() => []),
        ]);
        setAssessors(a || []);
        setGarages(g || []);
      }
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [claimId, isStaff]);

  useEffect(() => {
    load();
  }, [load]);

  const runAction = async (fn, successMsg) => {
    setBusy(true);
    try {
      await fn();
      Alert.alert('Success', successMsg);
      await load();
    } catch (err) {
      Alert.alert('Action Failed', getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading || !claim) {
    return (
      <ScreenLayout headerTitle="Claim Workspace" onBack={() => navigation.goBack()} scroll={false}>
        <LoadingView text="Loading claim workspace..." />
      </ScreenLayout>
    );
  }

  const activeStepIndex = Math.max(0, STEPS.findIndex((s) => s.key === step));
  const activeStep = STEPS[activeStepIndex] || STEPS[0];
  const pendingApproval = (claim.approvals || []).find((a) => a.decision === 'PENDING');

  return (
    <ScreenLayout
      headerTitle={`${claim.claimNumber} • ${claim.vehicleRegNo}`}
      headerSubtitle={`${claim.policyholderName} • ${claim.district}`}
      onBack={() => navigation.goBack()}
      headerRight={<StatusBadge status={claim.status} />}
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        load();
      }}
      keyboardAvoiding
    >
      {/* Status Banner if Suspicious */}
      {claim.suspiciousStatus === 'FLAGGED' && (
        <View style={styles.alertBanner}>
          <Ionicons name="warning" size={18} color={COLORS.rose} />
          <Text style={styles.alertText}>
            Suspicious Claim Hold Active — Payout & approval blocked until Manager resolves.
          </Text>
        </View>
      )}

      {/* Centered Icon-Only 7-Step Stepper matching Web OfficerClaimReviewPage */}
      <View style={[styles.stepperWrap, SHADOW.card]}>
        <View style={styles.stepperRow}>
          {STEPS.map((s) => {
            const active = s.key === step;
            return (
              <TouchableOpacity
                key={s.key}
                activeOpacity={0.75}
                onPress={() => setStep(s.key)}
                style={[
                  styles.stepBtn,
                  active && { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
                ]}
              >
                <Ionicons
                  name={s.icon}
                  size={17}
                  color={active ? '#ffffff' : COLORS.textSecondary}
                />
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={styles.stepTitle}>{activeStep.title}</Text>
        <Text style={styles.stepDesc}>{activeStep.desc}</Text>
      </View>

      {/* STEP 1: ACCIDENT & POLICY */}
      {step === 'accident' && (
        <>
          <Card title="Accident Information">
            <InfoRow label="Claim Number" value={claim.claimNumber} />
            <InfoRow label="Policy Number" value={claim.policyNumber} />
            <InfoRow label="Vehicle" value={`${claim.vehicleRegNo} (${claim.vehicleMake || ''} ${claim.vehicleModel || ''})`} />
            <InfoRow label="Cover Limit" value={formatRs(claim.policyCoverAmount)} />
            <InfoRow label="Policy Excess" value={formatRs(claim.policyExcessAmount)} />
            <InfoRow label="Accident Time" value={formatDateTime(claim.accidentDateTime)} />
            <InfoRow label="District" value={claim.district} />
            <InfoRow label="Location" value={claim.locationAddress} />
            <InfoRow label="Description" value={claim.description} />
            {claim.rejectionReason && (
              <InfoRow label="Rejection Reason" value={claim.rejectionReason} />
            )}
          </Card>

          {claim.documents?.length > 0 && (
            <Card title={`Uploaded Photos & Documents (${claim.documents.length})`}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {claim.documents.map((d) => (
                  <View key={d.id} style={styles.docThumbWrap}>
                    <Image source={{ uri: resolveFileUrl(d.fileUrl) }} style={styles.docThumb} />
                    <Text style={styles.docCat} numberOfLines={1}>{d.category}</Text>
                  </View>
                ))}
              </ScrollView>
            </Card>
          )}
        </>
      )}

      {/* STEP 2: FIELD OFFICER INSPECTION */}
      {step === 'assessor' && (
        <>
          {isStaff && (claim.documents || []).length > 0 && (
            <AiAssistantCard claimId={claimId} mode="damage" />
          )}
          <Card title="Assigned Field Officer">
            <InfoRow label="Assessor" value={claim.assignedAssessorName || 'Not assigned'} />
            <InfoRow label="District" value={claim.assignedAssessorDistrict || '—'} />
            {isStaff && assessors.length > 0 && !claim.assessorReport && (
              <View style={{ marginTop: 12, gap: 6 }}>
                <Text style={styles.subSection}>Assign / Reassign Field Assessor</Text>
                {assessors.slice(0, 6).map((a) => (
                  <View key={a.id} style={styles.inlineActionRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.boldText}>{a.fullName}</Text>
                      <Text style={styles.smallMuted}>{a.district} • {a.availabilityStatus}</Text>
                    </View>
                    <Button
                      title="Assign"
                      size="sm"
                      variant="navy"
                      loading={busy}
                      onPress={() =>
                        runAction(
                          () => claimApi.assignAssessor(claimId, { assessorId: a.id, reason: 'Assigned from mobile app' }),
                          `Assigned ${a.fullName}`
                        )
                      }
                    />
                  </View>
                ))}
              </View>
            )}
          </Card>

          {claim.assessorReport ? (
            <Card title="Field Inspection Report">
              <InfoRow label="Severity" value={claim.assessorReport.damageSeverity} />
              <InfoRow label="Est. Repair Cost" value={formatRs(claim.assessorReport.estimatedRepairCost)} />
              <InfoRow label="Recommendation" value={claim.assessorReport.recommendation} />
              <InfoRow label="Driver" value={claim.assessorReport.driverName} />
              <InfoRow label="Police Report" value={claim.assessorReport.policeReportNo} />
              <InfoRow label="Damaged Parts" value={claim.assessorReport.damagedParts} />
              <InfoRow label="Findings" value={claim.assessorReport.damageDescription} />
            </Card>
          ) : (
            <Card title="Inspection Pending">
              <Text style={styles.smallMuted}>The assigned field assessor has not submitted the site inspection report yet.</Text>
            </Card>
          )}
        </>
      )}

      {/* STEP 3: GARAGE ESTIMATES */}
      {step === 'estimates' && (
        <>
          {isStaff && (claim.estimates || []).some((e) => e.totalAmount != null) && (
            <AiAssistantCard claimId={claimId} mode="quotes" />
          )}
          <Card title={`Garage Quotes (${claim.estimates?.length || 0})`}>
            {(claim.estimates || []).length === 0 ? (
              <Text style={styles.smallMuted}>No approved garages have been invited yet.</Text>
            ) : (
              claim.estimates.map((est) => (
                <View key={est.id} style={styles.quoteBox}>
                  <View style={styles.quoteTop}>
                    <Text style={styles.boldText}>{est.garageName}</Text>
                    <StatusBadge status={est.status} />
                  </View>
                  <Text style={styles.quoteAmt}>
                    {est.totalAmount != null ? `${formatRs(est.totalAmount)} • ${est.estimatedDays || '—'} days` : 'Awaiting quote'}
                  </Text>
                  {isStaff && est.status === 'SUBMITTED' && (
                    <View style={{ marginTop: 10 }}>
                      <InputField
                        label="Recommended Payout (Rs.)"
                        value={recommendedAmount || String(est.totalAmount)}
                        onChangeText={setRecommendedAmount}
                        keyboardType="numeric"
                      />
                      <Button
                        title="Select & Route for Approval"
                        size="sm"
                        variant="navy"
                        loading={busy}
                        onPress={() =>
                          runAction(
                            () =>
                              estimateApi.select(claimId, est.id, {
                                recommendedAmount: Number(recommendedAmount || est.totalAmount),
                                notes: 'Selected via mobile app',
                              }),
                            'Garage selected and routed for approval!'
                          )
                        }
                      />
                    </View>
                  )}
                </View>
              ))
            )}
          </Card>

          {isStaff && garages.length > 0 && (
            <Card title="Invite Approved Garages">
              {garages.map((g) => {
                const picked = selectedGarageIds.includes(g.id);
                return (
                  <TouchableOpacity
                    key={g.id}
                    onPress={() =>
                      setSelectedGarageIds((prev) =>
                        prev.includes(g.id) ? prev.filter((x) => x !== g.id) : [...prev, g.id]
                      )
                    }
                    style={[styles.garagePick, picked && { borderColor: COLORS.navy, backgroundColor: COLORS.primarySoft }]}
                  >
                    <Ionicons name={picked ? 'checkbox' : 'square-outline'} size={18} color={picked ? COLORS.navy : COLORS.textMuted} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.boldText}>{g.name}</Text>
                      <Text style={styles.smallMuted}>{g.district} • {g.phone}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
              <Button
                title={`Send Estimate Request (${selectedGarageIds.length})`}
                variant="navy"
                disabled={selectedGarageIds.length === 0}
                loading={busy}
                onPress={() =>
                  runAction(
                    () => estimateApi.requestEstimates(claimId, selectedGarageIds),
                    'Estimate requests sent to selected garages!'
                  )
                }
                style={{ marginTop: 10 }}
              />
            </Card>
          )}
        </>
      )}

      {/* STEP 4: APPROVAL & RISK */}
      {step === 'approval' && (
        <>
          {isStaff &&
            ((claim.approvals || []).length > 0 ||
              claim.status === 'PENDING_APPROVAL' ||
              claim.suspiciousStatus === 'FLAGGED') && (
              <AiAssistantCard claimId={claimId} mode="fraud" />
            )}
          <Card title="Approval Status">
            <InfoRow label="Recommended Amount" value={claim.recommendedAmount ? formatRs(claim.recommendedAmount) : '—'} />
            <InfoRow label="Approved Amount" value={claim.approvedAmount ? formatRs(claim.approvedAmount) : '—'} />
            <InfoRow label="Suspicious Status" value={claim.suspiciousStatus || 'NONE'} />
            {claim.suspiciousReason && <InfoRow label="Flag Reason" value={claim.suspiciousReason} />}

            {isManagerOrAdmin && pendingApproval && (
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                <Button
                  title="Approve"
                  variant="success"
                  style={{ flex: 1 }}
                  loading={busy}
                  onPress={() =>
                    runAction(
                      () => approvalApi.decide(claimId, pendingApproval.id, { decision: 'APPROVED', comments: 'Approved via mobile app' }),
                      'Claim approved!'
                    )
                  }
                />
                <Button
                  title="Reject"
                  variant="danger"
                  style={{ flex: 1 }}
                  loading={busy}
                  onPress={() =>
                    runAction(
                      () => approvalApi.decide(claimId, pendingApproval.id, { decision: 'REJECTED', comments: 'Rejected via mobile review' }),
                      'Claim rejected.'
                    )
                  }
                />
              </View>
            )}
          </Card>

          {isStaff && claim.suspiciousStatus !== 'FLAGGED' && (
            <Card title="Flag Suspicious Claim">
              <ChipSelector label="Risk Category" options={SUSPICIOUS_CATEGORIES} value={flagCategory} onChange={setFlagCategory} />
              <InputField label="Investigation Reason" value={flagReason} onChangeText={setFlagReason} multiline numberOfLines={2} placeholder="Describe red flags observed..." />
              <Button
                title="Flag for Manager Investigation"
                variant="warning"
                loading={busy}
                onPress={() => {
                  if (!flagReason.trim()) return Alert.alert('Required', 'Enter a reason before flagging.');
                  runAction(
                    () => suspiciousApi.flag(claimId, { category: flagCategory, reason: flagReason.trim() }),
                    'Claim flagged as suspicious.'
                  );
                }}
              />
            </Card>
          )}

          {isManagerOrAdmin && claim.suspiciousStatus === 'FLAGGED' && (
            <Card title="Resolve Suspicious Hold">
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Button
                  title="Clear Flag"
                  variant="success"
                  style={{ flex: 1 }}
                  loading={busy}
                  onPress={() =>
                    runAction(
                      () => suspiciousApi.resolve(claimId, { resolution: 'CLEARED', notes: 'Verified and cleared via mobile' }),
                      'Suspicious hold cleared!'
                    )
                  }
                />
                <Button
                  title="Confirm Fraud"
                  variant="danger"
                  style={{ flex: 1 }}
                  loading={busy}
                  onPress={() =>
                    runAction(
                      () => suspiciousApi.resolve(claimId, { resolution: 'CONFIRMED_FRAUD', notes: 'Confirmed fraud via investigation' }),
                      'Claim rejected as confirmed fraud.'
                    )
                  }
                />
              </View>
            </Card>
          )}
        </>
      )}

      {/* STEP 5: FINAL REPAIR BILL */}
      {step === 'bill' && (
        <Card title="Final Repair Bill">
          {claim.finalBill ? (
            <>
              <InfoRow label="Garage" value={claim.finalBill.garageName} />
              <InfoRow label="Final Amount" value={formatRs(claim.finalBill.finalAmount)} />
              <InfoRow label="Invoice Ref" value={claim.finalBill.invoiceUrl} />
              <InfoRow label="Variance Notes" value={claim.finalBill.varianceNotes} />
              <InfoRow label="Submitted At" value={formatDateTime(claim.finalBill.submittedAt)} />
            </>
          ) : (
            <Text style={styles.smallMuted}>Waiting for the selected garage to complete repairs and submit the final bill.</Text>
          )}
        </Card>
      )}

      {/* STEP 6: PAYMENT SETTLEMENT */}
      {step === 'payment' && (
        <Card title="Payment Settlement">
          {claim.payment ? (
            <>
              <InfoRow label="Amount Paid" value={formatRs(claim.payment.amount)} />
              <InfoRow label="Method" value={claim.payment.paymentMethod} />
              <InfoRow label="Recipient" value={`${claim.payment.recipientName} (${claim.payment.recipientType})`} />
              <InfoRow label="Reference No" value={claim.payment.referenceNumber} />
              <InfoRow label="Paid At" value={formatDateTime(claim.payment.paidAt)} />
            </>
          ) : isStaff && ['APPROVED', 'FINAL_BILL_SUBMITTED'].includes(claim.status) ? (
            <>
              <InputField label="Payout Amount (Rs.)" value={payAmount} onChangeText={setPayAmount} keyboardType="numeric" />
              <ChipSelector label="Payment Method" options={PAYMENT_METHODS} value={payMethod} onChange={setPayMethod} />
              <ChipSelector label="Recipient Type" options={RECIPIENT_TYPES} value={payRecipientType} onChange={setPayRecipientType} />
              <InputField label="Recipient Name" value={payRecipientName} onChangeText={setPayRecipientName} placeholder="Garage or Policyholder name" />
              <InputField label="Bank / Cheque Reference No" value={payRef} onChangeText={setPayRef} placeholder="TXN-2026-..." />
              <Button
                title="Record Payment & Settle Claim"
                variant="success"
                loading={busy}
                onPress={() => {
                  if (!payAmount || !payRecipientName.trim() || !payRef.trim()) {
                    return Alert.alert('Required', 'Fill in amount, recipient name, and reference number.');
                  }
                  runAction(
                    () =>
                      paymentApi.record(claimId, {
                        amount: Number(payAmount),
                        paymentMethod: payMethod,
                        recipientType: payRecipientType,
                        recipientName: payRecipientName.trim(),
                        referenceNumber: payRef.trim(),
                      }),
                    'Payment recorded & claim settled!'
                  );
                }}
              />
            </>
          ) : (
            <Text style={styles.smallMuted}>Payment can be recorded once the claim is approved / final bill submitted.</Text>
          )}
        </Card>
      )}

      {/* STEP 7: AUDIT TRAIL */}
      {step === 'audit' && (
        <Card title="Audit Trail & Status History">
          {(claim.auditLogs || []).length === 0 ? (
            <Text style={styles.smallMuted}>No audit events recorded yet.</Text>
          ) : (
            claim.auditLogs.map((log, idx) => (
              <View key={log.id || idx} style={styles.auditRow}>
                <View style={styles.auditDot} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.boldText}>{log.action}</Text>
                  <Text style={styles.smallMuted}>
                    {log.performedByName || 'System'} ({log.performedRole || 'SYSTEM'}) • {formatDateTime(log.createdAt)}
                  </Text>
                  {log.newValue ? <Text style={styles.auditVal}>→ {log.newValue}</Text> : null}
                  {log.reason ? <Text style={styles.smallMuted}>{log.reason}</Text> : null}
                </View>
              </View>
            ))
          )}
        </Card>
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.roseBg,
    borderWidth: 1,
    borderColor: COLORS.roseBorder,
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 14,
  },
  alertText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.rose,
    lineHeight: 17,
  },
  stepperWrap: {
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 14,
    alignItems: 'center',
  },
  stepperRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTitle: { fontSize: 13, fontWeight: '800', color: COLORS.navy, marginTop: 10 },
  stepDesc: { fontSize: 11, color: COLORS.textMuted, textAlign: 'center', marginTop: 3, lineHeight: 16 },
  docThumbWrap: { marginRight: 10, width: 96 },
  docThumb: { width: 96, height: 80, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border },
  docCat: { fontSize: 9, fontWeight: '700', color: COLORS.textMuted, marginTop: 4 },
  subSection: { fontSize: 11, fontWeight: '800', color: COLORS.navy, textTransform: 'uppercase', marginBottom: 4 },
  inlineActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surface,
  },
  boldText: { fontSize: 13, fontWeight: '800', color: COLORS.text },
  smallMuted: { fontSize: 11, color: COLORS.textMuted, marginTop: 3, lineHeight: 16 },
  quoteBox: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 13,
    marginBottom: 10,
    backgroundColor: '#fafcff',
  },
  quoteTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  quoteAmt: { fontSize: 13, fontWeight: '800', color: COLORS.navy, marginTop: 6 },
  garagePick: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
  },
  auditRow: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surface,
  },
  auditDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    marginTop: 5,
  },
  auditVal: { fontSize: 11, fontWeight: '700', color: COLORS.navy, marginTop: 3 },
});
