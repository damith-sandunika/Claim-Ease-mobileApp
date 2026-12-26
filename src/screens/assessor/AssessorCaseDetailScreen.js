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
import * as ImagePicker from 'expo-image-picker';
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
  { num: 4, title: 'Photos & AI Cost', sub: '4-angle photos, AI damage mark & estimate' },
];

const PHOTO_ANGLES = [
  { key: 'FRONT', label: 'Front View' },
  { key: 'REAR', label: 'Rear View' },
  { key: 'LEFT', label: 'Left Side' },
  { key: 'RIGHT', label: 'Right Side' },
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
  const [anglePhotos, setAnglePhotos] = useState({});
  const [uploadedUris, setUploadedUris] = useState([]);
  const [damagedItems, setDamagedItems] = useState([]);
  const [manualPart, setManualPart] = useState({
    partName: '',
    angle: 'FRONT',
    severity: 'MODERATE',
    costRs: '',
  });

  const syncDamagedItemsToForm = (nextItems) => {
    setDamagedItems(nextItems);
    const formatted = nextItems
      .map((item, idx) => {
        const costTxt = item.costRs && Number(item.costRs) > 0 ? ` - Rs. ${Number(item.costRs).toLocaleString('en-LK')}` : '';
        return `${idx + 1}. [${item.angle}] ${item.partName} (${item.severity})${costTxt}`;
      })
      .join(' | ');
    const totalCost = nextItems.reduce((sum, item) => sum + (Number(item.costRs) || 0), 0);
    setForm((prev) => ({
      ...prev,
      damagedParts: formatted,
      estimatedRepairCost: totalCost > 0 ? String(totalCost) : prev.estimatedRepairCost,
    }));
  };

  const handleAddManualPart = () => {
    if (!manualPart.partName.trim()) {
      Alert.alert('Part Name Required', 'Please enter the damaged part name (e.g. Radiator Support, Boot Lock).');
      return;
    }
    const next = [
      ...damagedItems,
      {
        id: `manual_${Date.now()}`,
        partName: manualPart.partName.trim(),
        angle: manualPart.angle,
        severity: manualPart.severity,
        costRs: manualPart.costRs.replace(/[^0-9]/g, ''),
        source: 'MANUAL',
      },
    ];
    syncDamagedItemsToForm(next);
    setManualPart({ partName: '', angle: manualPart.angle, severity: 'MODERATE', costRs: '' });
  };

  const handleRemoveDamagedItem = (id) => {
    syncDamagedItemsToForm(damagedItems.filter((x) => x.id !== id));
  };

  const handleUpdateDamagedItemCost = (id, costText) => {
    const clean = costText.replace(/[^0-9]/g, '');
    syncDamagedItemsToForm(damagedItems.map((x) => (x.id === id ? { ...x, costRs: clean } : x)));
  };

  const pickAnglePhoto = async (angleKey, fromCamera) => {
    try {
      const perm = fromCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission Required', 'Please grant camera/photo access to capture inspection photos.');
        return;
      }
      const res = fromCamera
        ? await ImagePicker.launchCameraAsync({ quality: 0.75 })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 0.75,
          });
      if (res.canceled || !res.assets?.[0]) return;
      const picked = res.assets[0];
      const tagged = {
        ...picked,
        fileName: `${angleKey}_onsite_${Date.now()}.jpg`,
      };
      setAnglePhotos((prev) => ({ ...prev, [angleKey]: tagged }));
    } catch (err) {
      Alert.alert('Photo Error', getErrorMessage(err));
    }
  };

  const uploadPendingPhotos = async () => {
    const allSelected = [...Object.values(anglePhotos).filter(Boolean), ...photos];
    const pending = allSelected.filter((p) => !uploadedUris.includes(p.uri));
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
      await load();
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

  // Extract cleanly from nested ClaimDetailResponse (policy + policyholder)
  const policy = claim.policy || {};
  const holder = claim.policyholder || {};
  const vehRegNo = policy.vehicleRegNo || claim.vehicleRegNo || 'Unknown Plate';
  const vehTitle = [policy.vehicleMake, policy.vehicleModel, policy.vehicleYear]
    .filter(Boolean)
    .join(' ');
  const vehColor = policy.vehicleColor || '';
  const holderName = holder.fullName || claim.policyholderName || 'Policyholder';
  const holderPhone = holder.phone || claim.policyholderPhone || '';
  const holderAvatar = holder.profileImageUrl || null;
  const accidentLat = claim.accidentLat ?? claim.gpsLat;
  const accidentLng = claim.accidentLng ?? claim.gpsLng;
  const accidentTime = claim.accidentDate || claim.accidentDateTime || claim.createdAt;
  const baselineByAngle = policy.baselinePhotosByAngle || {};
  const baselineUrls = policy.vehiclePhotoUrls || [];
  const primaryVehiclePhoto =
    baselineByAngle.FRONT ||
    baselineUrls[0] ||
    claim.vehicleImageUrl ||
    claim.documents?.find((d) => d.fileUrl)?.fileUrl ||
    null;

  return (
    <ScreenLayout
      headerTitle={`${claim.claimNumber} • Inspection`}
      headerSubtitle={`${vehRegNo} • ${claim.district}`}
      onBack={() => navigation.goBack()}
      headerRight={<StatusBadge status={claim.status} />}
      keyboardAvoiding
    >
      {/* Executive Vehicle Identity & Case Summary Card */}
      <View style={[styles.summaryBox, SHADOW.card]}>
        {/* Full-Width Vehicle Photo Hero Banner for Instant Field Identification */}
        <View style={styles.vehHeroWrap}>
          {primaryVehiclePhoto ? (
            <Image
              source={{ uri: resolveFileUrl(primaryVehiclePhoto) }}
              style={styles.vehHeroImg}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.vehHeroPlaceholder}>
              <Ionicons name="car-sport-outline" size={38} color="#94a3b8" />
              <Text style={styles.vehHeroPlaceholderTxt}>No Policy Vehicle Photo Yet</Text>
            </View>
          )}
          <View style={styles.vehHeroTopOverlay}>
            <View style={styles.vehPlateBadge}>
              <Ionicons name="car-sport" size={13} color="#ffffff" />
              <Text style={styles.vehPlateText}>{vehRegNo}</Text>
            </View>
            <View style={styles.claimTagOverlay}>
              <Text style={styles.claimTagOverlayTxt}>{claim.claimNumber}</Text>
            </View>
          </View>
          {(vehTitle || vehColor) ? (
            <View style={styles.vehHeroBottomOverlay}>
              <Text style={styles.vehHeroModelTxt} numberOfLines={1}>
                {vehTitle || policy.vehicleType || 'Insured Vehicle'}
                {vehColor ? ` • ${vehColor}` : ''}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Policy Original Baseline Angles Strip (if > 1 photo) */}
        {Object.keys(baselineByAngle).length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 12 }}
            contentContainerStyle={{ gap: 8 }}
          >
            {['FRONT', 'REAR', 'LEFT', 'RIGHT'].map((ang) => {
              const url = baselineByAngle[ang];
              if (!url) return null;
              return (
                <View key={ang} style={styles.baselineMiniCard}>
                  <Image
                    source={{ uri: resolveFileUrl(url) }}
                    style={styles.baselineMiniImg}
                    resizeMode="cover"
                  />
                  <Text style={styles.baselineMiniTag}>{ang}</Text>
                </View>
              );
            })}
          </ScrollView>
        )}

        {/* Policyholder Profile + Expand Details */}
        <View style={styles.holderRow}>
          {holderAvatar ? (
            <Image source={{ uri: resolveFileUrl(holderAvatar) }} style={styles.holderAvatar} />
          ) : (
            <View style={styles.holderAvatarFallback}>
              <Text style={styles.holderAvatarInitial}>
                {(holderName || 'P').charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={styles.summaryHolder} numberOfLines={1}>{holderName}</Text>
            <Text style={styles.holderSub} numberOfLines={1}>
              {policy.policyNumber ? `${policy.policyNumber} • ` : ''}{holderPhone || 'No phone'}
            </Text>
          </View>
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

        <View style={styles.summaryMetaRow}>
          <Ionicons name="location-sharp" size={14} color={COLORS.primary} style={{ marginTop: 1 }} />
          <Text style={styles.summaryMetaText} numberOfLines={2}>
            {claim.locationAddress || claim.district} ({claim.district})
          </Text>
        </View>

        <View style={styles.summaryMetaRow}>
          <Ionicons name="time-outline" size={14} color={COLORS.textMuted} style={{ marginTop: 1 }} />
          <Text style={styles.summaryDateText}>
            {formatDateTime(accidentTime)}
          </Text>
        </View>

        {(holderPhone || (accidentLat && accidentLng)) && (
          <View style={styles.summaryActions}>
            {holderPhone ? (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => Linking.openURL(`tel:${holderPhone}`)}
                style={styles.callPill}
              >
                <Ionicons name="call" size={15} color={COLORS.emerald} />
                <Text style={styles.callPillText}>Call Customer</Text>
              </TouchableOpacity>
            ) : null}
            {accidentLat && accidentLng ? (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() =>
                  Linking.openURL(
                    `https://www.google.com/maps/search/?api=1&query=${accidentLat},${accidentLng}`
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
            <InfoRow label="Vehicle Model" value={vehTitle || '—'} />
            <InfoRow label="Vehicle Color" value={vehColor || '—'} />
            <InfoRow label="Cover Type" value={policy.coverType || '—'} />
            <InfoRow label="Customer Phone" value={holderPhone || '—'} />
            <InfoRow label="Incident Note" value={claim.description} />
            {claim.documents?.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
                {claim.documents.map((doc) => (
                  <View key={doc.id} style={styles.docThumbWrap}>
                    <Image source={{ uri: resolveFileUrl(doc.fileUrl) }} style={styles.docThumb} />
                    <Text style={styles.docCat} numberOfLines={1}>
                      {doc.documentCategory || doc.category || 'PHOTO'}
                    </Text>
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

          {/* STEP 4: MULTI-ANGLE PHOTOS -> AI BEFORE-VS-AFTER MARKED INSPECTION -> DAMAGE & COST */}
          {activeStep === 4 && (
            <>
              <Card
                title="4.1 Capture Damaged Vehicle Photos (4 Angles)"
                subtitle="Step 1: Upload Front, Rear, Left & Right damaged photos first — AI will compare these against original policy photos and mark exact damaged zones"
              >
                <View style={styles.angleGrid}>
                  {PHOTO_ANGLES.map(({ key, label }) => {
                    const localPhoto = anglePhotos[key];
                    const existingDoc = (claim.documents || []).find(
                      (d) => (d.fileName || '').toUpperCase().includes(key)
                    );
                    const previewUri = localPhoto?.uri || (existingDoc ? resolveFileUrl(existingDoc.fileUrl) : null);
                    return (
                      <View key={key} style={styles.angleSlot}>
                        <Text style={styles.angleSlotLabel}>{label}</Text>
                        {previewUri ? (
                          <Image source={{ uri: previewUri }} style={styles.angleThumb} resizeMode="cover" />
                        ) : (
                          <View style={styles.angleEmpty}>
                            <Ionicons name="camera-outline" size={20} color={COLORS.textSubtle} />
                            <Text style={styles.angleEmptyTxt}>{key}</Text>
                          </View>
                        )}
                        <View style={styles.angleBtnRow}>
                          <TouchableOpacity
                            style={styles.angleMiniBtn}
                            onPress={() => pickAnglePhoto(key, true)}
                          >
                            <Ionicons name="camera" size={13} color={COLORS.navy} />
                            <Text style={styles.angleMiniBtnTxt}>Cam</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.angleMiniBtn}
                            onPress={() => pickAnglePhoto(key, false)}
                          >
                            <Ionicons name="images" size={13} color={COLORS.primary} />
                            <Text style={styles.angleMiniBtnTxt}>Gallery</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    );
                  })}
                </View>

                <PhotoPickerField
                  photos={photos}
                  onChange={setPhotos}
                  label="Extra Close-Up Damage Photos (Optional)"
                />

                {/* Prominent "Inspect with AI" directly inside Step 4.1 right after photo upload */}
                <AiAssistantCard
                  claimId={claimId}
                  mode="damage"
                  embedded
                  photoCount={
                    Object.keys(anglePhotos).length +
                    photos.length +
                    (claim.documents?.length || 0)
                  }
                  onBeforeAnalyze={uploadPendingPhotos}
                  onApplyDamage={(ai) => {
                    const aiRows =
                      Array.isArray(ai.damageMarkers) && ai.damageMarkers.length > 0
                        ? ai.damageMarkers.map((m, idx) => ({
                            id: `ai_${Date.now()}_${idx}`,
                            partName: m.label || 'Damaged Part',
                            angle: (m.angle || 'FRONT').toUpperCase(),
                            severity: m.severity || ai.damageSeverity || 'MODERATE',
                            costRs: m.estimatedPartCostRs != null ? String(Math.round(Number(m.estimatedPartCostRs))) : '',
                            source: 'AI',
                          }))
                        : (ai.damagedParts || '')
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean)
                            .map((name, idx) => ({
                              id: `ai_${Date.now()}_${idx}`,
                              partName: name,
                              angle: 'FRONT',
                              severity: ai.damageSeverity || 'MODERATE',
                              costRs: '',
                              source: 'AI',
                            }));

                    const manualRows = damagedItems.filter((x) => x.source === 'MANUAL');
                    const mergedRows = [...aiRows, ...manualRows];
                    const formatted = mergedRows
                      .map((item, idx) => {
                        const costTxt =
                          item.costRs && Number(item.costRs) > 0
                            ? ` - Rs. ${Number(item.costRs).toLocaleString('en-LK')}`
                            : '';
                        return `${idx + 1}. [${item.angle}] ${item.partName} (${item.severity})${costTxt}`;
                      })
                      .join(' | ');
                    const sumCost = mergedRows.reduce((s, r) => s + (Number(r.costRs) || 0), 0);

                    setDamagedItems(mergedRows);
                    setForm((prev) => ({
                      ...prev,
                      vehicleDrivable: ai.vehicleDrivable ?? prev.vehicleDrivable,
                      damageSeverity: ai.damageSeverity || prev.damageSeverity,
                      estimatedRepairCost:
                        sumCost > 0
                          ? String(sumCost)
                          : ai.suggestedEstimateRs
                          ? String(ai.suggestedEstimateRs)
                          : prev.estimatedRepairCost,
                      recommendation: ai.recommendation || prev.recommendation,
                      damagedParts: formatted || ai.damagedParts || prev.damagedParts,
                      damageDescription: ai.findingsSummary || prev.damageDescription,
                    }));
                    Alert.alert(
                      'AI Auto-Fill Complete',
                      `${aiRows.length} damaged part(s) added individually below! You can edit costs, remove items, or manually add any missed parts.`
                    );
                  }}
                />
              </Card>

              <Card
                title="4.2 Itemized Damaged Parts (AI + Manual)"
                subtitle="Each damaged part is listed separately — add any hidden or missed damage manually"
              >
                {damagedItems.length === 0 ? (
                  <View style={styles.emptyPartsBox}>
                    <Ionicons name="construct-outline" size={20} color={COLORS.textSubtle} />
                    <Text style={styles.emptyPartsTxt}>
                      No parts listed yet. Tap "Auto-Fill Step 4" above after AI Inspection, or add damaged parts manually below.
                    </Text>
                  </View>
                ) : (
                  <View style={{ marginBottom: 12 }}>
                    {damagedItems.map((item, idx) => (
                      <View key={item.id} style={styles.partRowCard}>
                        <View style={styles.partRowTop}>
                          <View style={styles.partNumCircle}>
                            <Text style={styles.partNumTxt}>{idx + 1}</Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.partNameTxt}>{item.partName}</Text>
                            <View style={styles.partBadgeLine}>
                              <Text style={styles.partAngleChip}>{item.angle}</Text>
                              <Text style={styles.partSevChip}>{item.severity}</Text>
                              <Text
                                style={[
                                  styles.partSrcChip,
                                  item.source === 'MANUAL' && styles.partSrcManual,
                                ]}
                              >
                                {item.source === 'MANUAL' ? 'MANUAL' : 'AI'}
                              </Text>
                            </View>
                          </View>
                          <TouchableOpacity
                            onPress={() => handleRemoveDamagedItem(item.id)}
                            style={styles.partDelBtn}
                          >
                            <Ionicons name="trash-outline" size={16} color={COLORS.rose} />
                          </TouchableOpacity>
                        </View>
                        <View style={styles.partCostRow}>
                          <Text style={styles.partCostLabel}>Est. Part Cost (Rs.):</Text>
                          <InputField
                            value={item.costRs}
                            onChangeText={(v) => handleUpdateDamagedItemCost(item.id, v)}
                            keyboardType="numeric"
                            placeholder="0"
                            style={{ marginBottom: 0, flex: 1 }}
                          />
                        </View>
                      </View>
                    ))}
                  </View>
                )}

                {/* Manual Add Missed Damage Part Box */}
                <View style={styles.manualAddBox}>
                  <Text style={styles.manualAddTitle}>+ Add Missed / Manual Damage Part</Text>
                  <InputField
                    label="Damaged Part Name"
                    value={manualPart.partName}
                    onChangeText={(v) => setManualPart((p) => ({ ...p, partName: v }))}
                    placeholder="e.g., Boot Lock, Radiator Mount, Wiring Harness"
                  />
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <View style={{ flex: 1 }}>
                      <SelectPicker
                        label="Angle"
                        value={manualPart.angle}
                        options={[
                          { value: 'FRONT', label: 'FRONT' },
                          { value: 'REAR', label: 'REAR' },
                          { value: 'LEFT', label: 'LEFT' },
                          { value: 'RIGHT', label: 'RIGHT' },
                          { value: 'INTERNAL', label: 'INTERNAL / UNDERBODY' },
                        ]}
                        onChange={(v) => setManualPart((p) => ({ ...p, angle: v }))}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <SelectPicker
                        label="Severity"
                        value={manualPart.severity}
                        options={[
                          { value: 'MINOR', label: 'MINOR' },
                          { value: 'MODERATE', label: 'MODERATE' },
                          { value: 'SEVERE', label: 'SEVERE' },
                          { value: 'TOTAL_LOSS', label: 'TOTAL LOSS' },
                        ]}
                        onChange={(v) => setManualPart((p) => ({ ...p, severity: v }))}
                      />
                    </View>
                  </View>
                  <InputField
                    label="Estimated Cost for This Part (Rs.)"
                    value={manualPart.costRs}
                    onChangeText={(v) => setManualPart((p) => ({ ...p, costRs: v }))}
                    keyboardType="numeric"
                    placeholder="e.g., 35000"
                  />
                  <Button
                    title="Add Damaged Part"
                    variant="secondary"
                    size="sm"
                    icon={<Ionicons name="add-circle-outline" size={16} color={COLORS.navy} />}
                    onPress={handleAddManualPart}
                  />
                </View>
              </Card>

              <Card title="4.3 Overall Damage Valuation & Findings" subtitle="Review overall severity, total Rs. estimate (auto-summed from parts), and report notes">
                <SelectPicker
                  label="4.3a Overall Damage Severity"
                  value={form.damageSeverity}
                  options={SEVERITY_OPTIONS}
                  onChange={(v) => set('damageSeverity', v)}
                />
                <InputField
                  label="4.3b Total Estimated Repair Cost (Rs.) *"
                  value={form.estimatedRepairCost}
                  onChangeText={(v) => set('estimatedRepairCost', v)}
                  keyboardType="numeric"
                  placeholder="e.g., 185000"
                  helper="Auto-summed from itemized parts above (editable)"
                />
                <SelectPicker
                  label="4.3c Field Officer Recommendation"
                  value={form.recommendation}
                  options={RECOMMENDATION_OPTIONS}
                  onChange={(v) => set('recommendation', v)}
                />
                <InputField
                  label="4.3d Detailed Inspection Findings *"
                  value={form.damageDescription}
                  onChangeText={(v) => set('damageDescription', v)}
                  multiline
                  numberOfLines={3}
                  placeholder="Summarize physical inspection findings and damage consistency..."
                />
                <InputField
                  label="4.3e Additional Field Officer Notes (Optional)"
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
  },
  vehHeroWrap: {
    width: '100%',
    height: 175,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    backgroundColor: '#0f172a',
    marginBottom: 12,
    position: 'relative',
  },
  vehHeroImg: {
    width: '100%',
    height: '100%',
  },
  vehHeroPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
    gap: 6,
  },
  vehHeroPlaceholderTxt: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748b',
  },
  vehHeroTopOverlay: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  vehPlateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  vehPlateText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  claimTagOverlay: {
    backgroundColor: 'rgba(37, 99, 235, 0.92)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  claimTagOverlayTxt: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
  },
  vehHeroBottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  vehHeroModelTxt: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  baselineMiniCard: {
    width: 78,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#ffffff',
  },
  baselineMiniImg: {
    width: 78,
    height: 52,
    backgroundColor: '#e2e8f0',
  },
  baselineMiniTag: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.navy,
    textAlign: 'center',
    paddingVertical: 3,
    backgroundColor: COLORS.surface,
  },
  holderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  holderAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.primaryBorder,
    backgroundColor: '#e2e8f0',
  },
  holderAvatarFallback: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  holderAvatarInitial: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.navy,
  },
  holderSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  angleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  angleSlot: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 8,
  },
  angleSlotLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.navy,
    marginBottom: 6,
  },
  angleThumb: {
    width: '100%',
    height: 82,
    borderRadius: RADIUS.sm,
    backgroundColor: '#e2e8f0',
  },
  angleEmpty: {
    width: '100%',
    height: 82,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.borderStrong,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  angleEmptyTxt: { fontSize: 10, fontWeight: '700', color: COLORS.textSubtle },
  angleBtnRow: { flexDirection: 'row', gap: 6, marginTop: 6 },
  angleMiniBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  angleMiniBtnTxt: { fontSize: 10, fontWeight: '700', color: COLORS.navy },
  emptyPartsBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.surface,
    marginBottom: 12,
    gap: 6,
  },
  emptyPartsTxt: {
    fontSize: 11,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 16,
  },
  partRowCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: '#ffffff',
    padding: 10,
    marginBottom: 8,
  },
  partRowTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 8,
  },
  partNumCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  partNumTxt: { color: '#ffffff', fontSize: 11, fontWeight: '900' },
  partNameTxt: { fontSize: 13, fontWeight: '800', color: COLORS.text },
  partBadgeLine: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 4 },
  partAngleChip: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  partSevChip: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.rose,
    backgroundColor: '#ffe4e6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  partSrcChip: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.indigo,
    backgroundColor: COLORS.indigoBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  partSrcManual: {
    color: COLORS.emerald,
    backgroundColor: COLORS.emeraldBg,
  },
  partDelBtn: {
    padding: 6,
    borderRadius: RADIUS.sm,
    backgroundColor: '#fff1f2',
  },
  partCostRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  partCostLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted },
  manualAddBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 12,
  },
  manualAddTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.navy,
    marginBottom: 8,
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
