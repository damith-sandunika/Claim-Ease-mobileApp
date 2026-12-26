import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { claimApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { resolveFileUrl } from '../../config/env';
import ScreenLayout from '../../components/ScreenLayout';
import PhotoPickerField from '../../components/PhotoPickerField';
import AiAssistantCard from '../../components/AiAssistantCard';
import {
  Button,
  Card,
  InfoRow,
  InputField,
  LoadingView,
  SelectPicker,
  StatusBadge,
} from '../../components/UI';
import { COLORS, RADIUS, SHADOW } from '../../theme/tokens';
import { formatDateTime, formatRs } from '../../utils/constants';

const ACCIDENT_TYPE_OPTIONS = [
  { value: 'COLLISION', label: '1. Head-On / Front Collision' },
  { value: 'REAR_END', label: '2. Rear-End Collision' },
  { value: 'SIDE_IMPACT', label: '3. Side Impact / T-Bone' },
  { value: 'ROLLOVER', label: '4. Vehicle Rollover / Skid' },
  { value: 'FLOOD', label: '5. Flood / Natural Disaster' },
  { value: 'THEFT', label: '6. Theft / Vandalism' },
  { value: 'OTHER', label: '7. Other Incident' },
];

const WEATHER_OPTIONS = [
  { value: 'CLEAR', label: '1. Clear & Dry Road' },
  { value: 'RAINY', label: '2. Rainy / Wet Road' },
  { value: 'SLIPPERY', label: '3. Slippery / Muddy Surface' },
  { value: 'NIGHT_LOW_VISIBILITY', label: '4. Night / Low Visibility' },
];

const LICENSE_STATUS_OPTIONS = [
  { value: 'VALID', label: '1. Valid Driving License' },
  { value: 'EXPIRED', label: '2. Expired License' },
  { value: 'NOT_PRODUCED', label: '3. Not Produced at Site' },
  { value: 'SUSPENDED', label: '4. Suspended / Invalid' },
];

const SEVERITY_OPTIONS = [
  { value: 'MINOR', label: '1. Minor — Cosmetic / Light Scratches' },
  { value: 'MODERATE', label: '2. Moderate — Panel / Parts Replacement' },
  { value: 'SEVERE', label: '3. Severe — Structural / Major Damage' },
  { value: 'TOTAL_LOSS', label: '4. Total Loss — Beyond Economical Repair' },
];

const RECOMMENDATION_OPTIONS = [
  { value: 'PROCEED_WITH_REPAIR', label: '1. Proceed with Approved Garage Repair' },
  { value: 'TOTAL_LOSS', label: '2. Recommend Total Loss Settlement' },
  { value: 'FURTHER_INVESTIGATION', label: '3. Flag for Further Investigation' },
  { value: 'REJECT', label: '4. Recommend Claim Rejection' },
];

const FORM_STEPS = [
  { num: 1, title: 'Vehicle & Site', sub: 'Accident type, road & odometer' },
  { num: 2, title: 'Driver & Docs', sub: 'Driver license & CR verification' },
  { num: 3, title: 'Police & 3rd Party', sub: 'Police CIB, injuries & 3rd party' },
  { num: 4, title: 'Damage & Cost', sub: 'Severity, Rs. estimate & photos' },
];

function ToggleCard({ number, title, subtitle, value, onValueChange, danger = false }) {
  return (
    <View style={[styles.toggleCard, value && danger && styles.toggleCardDanger]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.toggleTitle}>
          {number}. {title}
        </Text>
        {subtitle ? <Text style={styles.toggleSub}>{subtitle}</Text> : null}
      </View>
      <View style={styles.toggleRight}>
        <Text
          style={[
            styles.toggleState,
            { color: value ? (danger ? COLORS.rose : COLORS.emerald) : COLORS.textMuted },
          ]}
        >
          {value ? 'YES' : 'NO'}
        </Text>
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: '#cbd5e1', true: danger ? '#fda4af' : '#86efac' }}
          thumbColor={value ? (danger ? COLORS.rose : COLORS.emerald) : '#f8fafc'}
        />
      </View>
    </View>
  );
}

export default function AssessorCaseDetailScreen({ route, navigation }) {
  const { claimId } = route.params;
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [showSummary, setShowSummary] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [uploadedUris, setUploadedUris] = useState([]);

  const uploadPendingPhotos = async () => {
    const pending = photos.filter((p) => !uploadedUris.includes(p.uri));
    if (pending.length === 0) return;
    const newlyUploaded = [];
    for (const asset of pending) {
      try {
        await claimApi.uploadDocument(claimId, asset, 'ASSESSOR_PHOTO');
        newlyUploaded.push(asset.uri);
      } catch {
        // continue with remaining photos
      }
    }
    if (newlyUploaded.length > 0) {
      setUploadedUris((prev) => [...prev, ...newlyUploaded]);
    }
  };

  const [form, setForm] = useState({
    damageSeverity: 'MODERATE',
    recommendation: 'PROCEED_WITH_REPAIR',
    estimatedRepairCost: '',
    damageDescription: '',
    accidentType: 'COLLISION',
    weatherCondition: 'CLEAR',
    odometerKm: '',
    vehicleDrivable: true,
    driverName: '',
    driverLicenseNo: '',
    driverLicenseStatus: 'VALID',
    driverPhone: '',
    docsVerified: true,
    alcoholSuspected: false,
    policeStation: '',
    policeReportNo: '',
    injuriesReported: false,
    injuryDetails: '',
    thirdPartyInvolved: false,
    thirdPartyDetails: '',
    damagedParts: '',
    notes: '',
  });

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const load = useCallback(async () => {
    try {
      const detail = await claimApi.getDetail(claimId);
      setClaim(detail);
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [claimId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async () => {
    if (!form.estimatedRepairCost || Number(form.estimatedRepairCost) <= 0) {
      Alert.alert('Required Field', 'Please enter a valid Estimated Repair Cost (Rs.) in Step 4.');
      setActiveStep(4);
      return;
    }
    if (!form.damageDescription.trim()) {
      Alert.alert('Required Field', 'Please enter your Damage Inspection Findings in Step 4.');
      setActiveStep(4);
      return;
    }

    setSubmitting(true);
    try {
      await uploadPendingPhotos();
      await claimApi.submitAssessment(claimId, {
        siteVisitTime: new Date().toISOString().slice(0, 19),
        damageSeverity: form.damageSeverity,
        damageDescription: form.damageDescription.trim(),
        estimatedRepairCost: Number(form.estimatedRepairCost),
        recommendation: form.recommendation,
        accidentType: form.accidentType,
        weatherCondition: form.weatherCondition,
        odometerKm: form.odometerKm ? Number(form.odometerKm) : null,
        vehicleDrivable: form.vehicleDrivable,
        driverName: form.driverName.trim() || null,
        driverLicenseNo: form.driverLicenseNo.trim() || null,
        driverLicenseStatus: form.driverLicenseStatus,
        driverPhone: form.driverPhone.trim() || null,
        docsVerified: form.docsVerified,
        alcoholSuspected: form.alcoholSuspected,
        policeStation: form.policeStation.trim() || null,
        policeReportNo: form.policeReportNo.trim() || null,
        injuriesReported: form.injuriesReported,
        injuryDetails: form.injuryDetails.trim() || null,
        thirdPartyInvolved: form.thirdPartyInvolved,
        thirdPartyDetails: form.thirdPartyDetails.trim() || null,
        damagedParts: form.damagedParts.trim() || null,
        notes: form.notes.trim() || null,
      });
      Alert.alert('Assessment Submitted', 'Field inspection report has been sent to the Claims Officer.');
      load();
    } catch (err) {
      Alert.alert('Submission Failed', getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !claim) {
    return (
      <ScreenLayout headerTitle="Site Inspection" onBack={() => navigation.goBack()} scroll={false}>
        <LoadingView text="Loading case details..." />
      </ScreenLayout>
    );
  }

  const alreadySubmitted = Boolean(claim.assessorReport);
  const currentStepMeta = FORM_STEPS.find((s) => s.num === activeStep) || FORM_STEPS[0];

  return (
    <ScreenLayout
      headerTitle={`${claim.claimNumber} • Inspection`}
      headerSubtitle={`${claim.vehicleRegNo} • ${claim.district}`}
      onBack={() => navigation.goBack()}
      headerRight={<StatusBadge status={claim.status} />}
      keyboardAvoiding
    >
      {/* Executive Case Summary Card */}
      <View style={[styles.summaryBox, SHADOW.card]}>
        <View style={styles.summaryHead}>
          <View style={styles.vehPill}>
            <Ionicons name="car-sport" size={14} color={COLORS.navy} />
            <Text style={styles.vehPillText}>{claim.vehicleRegNo}</Text>
          </View>
          <Text style={styles.claimPillText}>{claim.claimNumber}</Text>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => setShowSummary((v) => !v)}
            style={styles.expandChip}
          >
            <Text style={styles.expandChipText}>{showSummary ? 'Hide' : 'Details'}</Text>
            <Ionicons
              name={showSummary ? 'chevron-up' : 'chevron-down'}
              size={14}
              color={COLORS.navy}
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.summaryHolder}>{claim.policyholderName}</Text>

        <View style={styles.summaryMetaRow}>
          <Ionicons name="location-sharp" size={14} color={COLORS.primary} style={{ marginTop: 1 }} />
          <Text style={styles.summaryMetaText} numberOfLines={2}>
            {claim.locationAddress || claim.district} ({claim.district})
          </Text>
        </View>

        <View style={styles.summaryMetaRow}>
          <Ionicons name="time-outline" size={14} color={COLORS.textMuted} style={{ marginTop: 1 }} />
          <Text style={styles.summaryDateText}>
            {formatDateTime(claim.accidentDateTime || claim.createdAt)}
          </Text>
        </View>

        {(claim.policyholderPhone || (claim.gpsLat && claim.gpsLng)) && (
          <View style={styles.summaryActions}>
            {claim.policyholderPhone ? (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => Linking.openURL(`tel:${claim.policyholderPhone}`)}
                style={styles.callPill}
              >
                <Ionicons name="call" size={15} color={COLORS.emerald} />
                <Text style={styles.callPillText}>Call Customer</Text>
              </TouchableOpacity>
            ) : null}
            {claim.gpsLat && claim.gpsLng ? (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() =>
                  Linking.openURL(
                    `https://www.google.com/maps/search/?api=1&query=${claim.gpsLat},${claim.gpsLng}`
                  )
                }
                style={styles.mapPill}
              >
                <Ionicons name="navigate" size={15} color={COLORS.primary} />
                <Text style={styles.mapPillText}>Open Maps</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        )}

        {showSummary && (
          <View style={styles.summaryExtra}>
            <InfoRow
              label="Vehicle Model"
              value={`${claim.vehicleMake || ''} ${claim.vehicleModel || ''}`.trim() || '—'}
            />
            <InfoRow label="Customer Phone" value={claim.policyholderPhone} />
            <InfoRow label="Incident Note" value={claim.description} />
            {claim.documents?.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
                {claim.documents.map((doc) => (
                  <View key={doc.id} style={styles.docThumbWrap}>
                    <Image source={{ uri: resolveFileUrl(doc.fileUrl) }} style={styles.docThumb} />
                    <Text style={styles.docCat} numberOfLines={1}>{doc.category}</Text>
                  </View>
                ))}
              </ScrollView>
            )}
          </View>
        )}
      </View>

      {alreadySubmitted ? (
        <>
          <AiAssistantCard claimId={claimId} mode="damage" />
          <Card title="Submitted Assessment Report" subtitle="Field inspection completed">
            <InfoRow label="1. Accident Type" value={claim.assessorReport.accidentType} />
            <InfoRow label="2. Weather / Road" value={claim.assessorReport.weatherCondition} />
            <InfoRow label="3. Damage Severity" value={claim.assessorReport.damageSeverity} />
            <InfoRow label="4. Est. Repair Cost" value={formatRs(claim.assessorReport.estimatedRepairCost)} />
            <InfoRow label="5. Recommendation" value={claim.assessorReport.recommendation} />
            <InfoRow label="6. Driver Name" value={claim.assessorReport.driverName} />
            <InfoRow label="7. Police Report No" value={claim.assessorReport.policeReportNo} />
            <InfoRow label="8. Damaged Parts" value={claim.assessorReport.damagedParts} />
            <InfoRow label="9. Findings" value={claim.assessorReport.damageDescription} />
            <InfoRow label="10. Assessor Notes" value={claim.assessorReport.notes} />
          </Card>
        </>
      ) : (
        <>
          {/* Always-Visible PDPA-Safe AI Damage Inspector right above the 4-step wizard */}
          <AiAssistantCard
            claimId={claimId}
            mode="damage"
            onBeforeAnalyze={uploadPendingPhotos}
            onApplyDamage={(ai) => {
              setForm((prev) => ({
                ...prev,
                vehicleDrivable: ai.vehicleDrivable ?? prev.vehicleDrivable,
                damageSeverity: ai.damageSeverity || prev.damageSeverity,
                estimatedRepairCost: ai.suggestedEstimateRs ? String(ai.suggestedEstimateRs) : prev.estimatedRepairCost,
                recommendation: ai.recommendation || prev.recommendation,
                damagedParts: ai.damagedParts || prev.damagedParts,
                damageDescription: ai.findingsSummary || prev.damageDescription,
              }));
              setActiveStep(4);
              Alert.alert(
                'AI Auto-Fill Complete',
                'Damage severity, Rs. estimate, damaged parts & findings were filled into Step 4. Please review & submit!'
              );
            }}
          />

          {/* Numbered 4-Step Interactive Wizard Bar */}
          <View style={[styles.stepperCard, SHADOW.card]}>
            <View style={styles.stepCirclesRow}>
              {FORM_STEPS.map((s, idx) => {
                const active = s.num === activeStep;
                const done = s.num < activeStep;
                return (
                  <React.Fragment key={s.num}>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => setActiveStep(s.num)}
                      style={styles.stepItem}
                    >
                      <View
                        style={[
                          styles.stepCircle,
                          active && styles.stepCircleActive,
                          done && styles.stepCircleDone,
                        ]}
                      >
                        {done ? (
                          <Ionicons name="checkmark" size={16} color="#ffffff" />
                        ) : (
                          <Text style={[styles.stepNumText, active && { color: '#ffffff' }]}>
                            {s.num}
                          </Text>
                        )}
                      </View>
                      <Text
                        style={[styles.stepShortLabel, active && { color: COLORS.navy, fontWeight: '800' }]}
                        numberOfLines={1}
                      >
                        {s.title}
                      </Text>
                    </TouchableOpacity>
                    {idx < FORM_STEPS.length - 1 && (
                      <View style={[styles.stepConnector, done && { backgroundColor: COLORS.emerald }]} />
                    )}
                  </React.Fragment>
                );
              })}
            </View>
            <View style={styles.stepBanner}>
              <Text style={styles.stepBannerTitle}>
                Step {currentStepMeta.num} of 4 — {currentStepMeta.title}
              </Text>
              <Text style={styles.stepBannerSub}>{currentStepMeta.sub}</Text>
            </View>
          </View>

          {/* STEP 1: VEHICLE & SITE */}
          {activeStep === 1 && (
            <Card title="1. Vehicle & Site Conditions" subtitle="Select accident category and record site readings">
              <SelectPicker
                label="1.1 Accident Type"
                value={form.accidentType}
                options={ACCIDENT_TYPE_OPTIONS}
                onChange={(v) => set('accidentType', v)}
              />
              <SelectPicker
                label="1.2 Weather & Road Condition"
                value={form.weatherCondition}
                options={WEATHER_OPTIONS}
                onChange={(v) => set('weatherCondition', v)}
              />
              <InputField
                label="1.3 Odometer Reading (km)"
                value={form.odometerKm}
                onChangeText={(v) => set('odometerKm', v)}
                keyboardType="numeric"
                placeholder="e.g., 45200"
              />
              <ToggleCard
                number="1.4"
                title="Is the Vehicle Drivable?"
                subtitle="Turn off if towing is required"
                value={form.vehicleDrivable}
                onValueChange={(v) => set('vehicleDrivable', v)}
              />
            </Card>
          )}

          {/* STEP 2: DRIVER & DOCUMENTS */}
          {activeStep === 2 && (
            <Card title="2. Driver & Document Verification" subtitle="Verify driver license, CR book, and insurance card">
              <InputField
                label="2.1 Driver Full Name"
                value={form.driverName}
                onChangeText={(v) => set('driverName', v)}
                placeholder="Full name of driver at time of accident"
              />
              <InputField
                label="2.2 Driving License Number"
                value={form.driverLicenseNo}
                onChangeText={(v) => set('driverLicenseNo', v)}
                placeholder="e.g., B1234567"
                autoCapitalize="characters"
              />
              <SelectPicker
                label="2.3 Driving License Status"
                value={form.driverLicenseStatus}
                options={LICENSE_STATUS_OPTIONS}
                onChange={(v) => set('driverLicenseStatus', v)}
              />
              <InputField
                label="2.4 Driver Contact Phone"
                value={form.driverPhone}
                onChangeText={(v) => set('driverPhone', v)}
                keyboardType="phone-pad"
                placeholder="0771234567"
              />
              <ToggleCard
                number="2.5"
                title="CR Book & Insurance Card Verified?"
                subtitle="Confirm physical registration & valid insurance card"
                value={form.docsVerified}
                onValueChange={(v) => set('docsVerified', v)}
              />
              <ToggleCard
                number="2.6"
                title="Alcohol / DUI Suspected?"
                subtitle="Flag immediately if driver intoxication is suspected"
                value={form.alcoholSuspected}
                onValueChange={(v) => set('alcoholSuspected', v)}
                danger
              />
            </Card>
          )}

          {/* STEP 3: POLICE & THIRD-PARTY */}
          {activeStep === 3 && (
            <Card title="3. Police, Injuries & Third-Party" subtitle="Record police CIB reference and any third-party involvement">
              <InputField
                label="3.1 Police Station"
                value={form.policeStation}
                onChangeText={(v) => set('policeStation', v)}
                placeholder="e.g., Bambalapitiya Police Station"
              />
              <InputField
                label="3.2 Police Report / CIB Number"
                value={form.policeReportNo}
                onChangeText={(v) => set('policeReportNo', v)}
                placeholder="e.g., CIB-2026-1042"
              />
              <ToggleCard
                number="3.3"
                title="Any Injuries Reported?"
                subtitle="Driver, passengers, or pedestrians injured"
                value={form.injuriesReported}
                onValueChange={(v) => set('injuriesReported', v)}
                danger
              />
              {form.injuriesReported && (
                <InputField
                  label="3.3a Injury Details"
                  value={form.injuryDetails}
                  onChangeText={(v) => set('injuryDetails', v)}
                  multiline
                  numberOfLines={2}
                  placeholder="Describe injuries and hospital admission if any..."
                />
              )}
              <ToggleCard
                number="3.4"
                title="Third-Party Vehicle / Property Involved?"
                subtitle="Damage to another vehicle or roadside property"
                value={form.thirdPartyInvolved}
                onValueChange={(v) => set('thirdPartyInvolved', v)}
              />
              {form.thirdPartyInvolved && (
                <InputField
                  label="3.4a Third-Party Details"
                  value={form.thirdPartyDetails}
                  onChangeText={(v) => set('thirdPartyDetails', v)}
                  multiline
                  numberOfLines={2}
                  placeholder="Vehicle reg no, owner name, damage summary..."
                />
              )}
            </Card>
          )}

          {/* STEP 4: PHOTOS -> DAMAGE & COST */}
          {activeStep === 4 && (
            <>
              <Card
                title="4.1 Capture On-Site Damage Photos"
                subtitle="Take or pick fresh site photos — tap Re-Run AI above anytime to include them"
              >
                <PhotoPickerField
                  photos={photos}
                  onChange={setPhotos}
                  label="On-Site Inspection Photos (JPG, PNG, WEBP • max 10 MB)"
                />
              </Card>

              <Card title="4.2 Damage Assessment & Cost Estimate" subtitle="Review or edit AI-filled severity, repair estimate (Rs.), and findings">
                <SelectPicker
                  label="4.2a Damage Severity"
                  value={form.damageSeverity}
                  options={SEVERITY_OPTIONS}
                  onChange={(v) => set('damageSeverity', v)}
                />
                <InputField
                  label="4.2b Estimated Repair Cost (Rs.) *"
                  value={form.estimatedRepairCost}
                  onChangeText={(v) => set('estimatedRepairCost', v)}
                  keyboardType="numeric"
                  placeholder="e.g., 185000"
                  helper="Your independent field estimate in Sri Lankan Rupees"
                />
                <SelectPicker
                  label="4.2c Assessor Recommendation"
                  value={form.recommendation}
                  options={RECOMMENDATION_OPTIONS}
                  onChange={(v) => set('recommendation', v)}
                />
                <InputField
                  label="4.2d Damaged Parts List"
                  value={form.damagedParts}
                  onChangeText={(v) => set('damagedParts', v)}
                  placeholder="Front bumper, left headlamp, radiator grille..."
                />
                <InputField
                  label="4.2e Detailed Inspection Findings *"
                  value={form.damageDescription}
                  onChangeText={(v) => set('damageDescription', v)}
                  multiline
                  numberOfLines={3}
                  placeholder="Summarize physical inspection findings and damage consistency..."
                />
                <InputField
                  label="4.2f Additional Assessor Notes (Optional)"
                  value={form.notes}
                  onChangeText={(v) => set('notes', v)}
                  multiline
                  numberOfLines={2}
                  placeholder="Any extra observations for the Claims Officer..."
                />
              </Card>
            </>
          )}

          {/* Bottom Step Navigation Controls */}
          <View style={[styles.navBarCard, SHADOW.card]}>
            {activeStep > 1 ? (
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => setActiveStep((s) => Math.max(1, s - 1))}
                style={styles.prevBtn}
              >
                <Ionicons name="arrow-back" size={16} color={COLORS.navy} />
                <Text style={styles.prevBtnText}>Back</Text>
              </TouchableOpacity>
            ) : null}

            {activeStep < 4 ? (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setActiveStep((s) => Math.min(4, s + 1))}
                style={styles.nextBtn}
              >
                <Text style={styles.nextBtnText}>Next Step ({activeStep + 1}/4)</Text>
                <Ionicons name="arrow-forward" size={16} color="#ffffff" />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                activeOpacity={0.85}
                disabled={submitting}
                onPress={handleSubmit}
                style={[styles.submitBtn, submitting && { opacity: 0.65 }]}
              >
                <Ionicons name="checkmark-circle" size={18} color="#ffffff" />
                <Text style={styles.nextBtnText}>
                  {submitting ? 'Submitting...' : 'Submit Report'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </>
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  summaryBox: {
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.navy,
    padding: 14,
    marginBottom: 14,
  },
  summaryHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  vehPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  vehPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.navy,
  },
  claimPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
    flex: 1,
  },
  expandChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  expandChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.navy,
  },
  summaryHolder: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 6,
  },
  summaryMetaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginBottom: 4,
  },
  summaryMetaText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    flex: 1,
    lineHeight: 17,
  },
  summaryDateText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  summaryActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.surface,
  },
  callPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.emeraldBg,
    borderWidth: 1,
    borderColor: COLORS.emeraldBorder,
  },
  callPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.emerald,
  },
  mapPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  mapPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
  },
  summaryExtra: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.surface,
  },
  docThumbWrap: { marginRight: 10, width: 92 },
  docThumb: { width: 92, height: 74, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border },
  docCat: { fontSize: 9, fontWeight: '700', color: COLORS.textMuted, marginTop: 3 },
  stepperCard: {
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 14,
  },
  stepCirclesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepItem: {
    alignItems: 'center',
    width: 68,
  },
  stepCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleActive: {
    backgroundColor: COLORS.navy,
    borderColor: COLORS.navy,
  },
  stepCircleDone: {
    backgroundColor: COLORS.emerald,
    borderColor: COLORS.emerald,
  },
  stepNumText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textSecondary,
  },
  stepShortLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 5,
    textAlign: 'center',
  },
  stepConnector: {
    flex: 1,
    height: 2,
    backgroundColor: COLORS.border,
    marginBottom: 16,
    marginHorizontal: -4,
  },
  stepBanner: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.surface,
    alignItems: 'center',
  },
  stepBannerTitle: { fontSize: 13, fontWeight: '800', color: COLORS.navy },
  stepBannerSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#fafcff',
    marginBottom: 12,
  },
  toggleCardDanger: {
    borderColor: COLORS.roseBorder,
    backgroundColor: COLORS.roseBg,
  },
  toggleTitle: { fontSize: 13, fontWeight: '800', color: COLORS.text },
  toggleSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  toggleRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  toggleState: { fontSize: 11, fontWeight: '800' },
  navBarCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
    marginTop: 2,
    marginBottom: 12,
  },
  prevBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.bg,
  },
  prevBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.navy,
  },
  nextBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.navy,
  },
  submitBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.emerald,
  },
  nextBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
});
