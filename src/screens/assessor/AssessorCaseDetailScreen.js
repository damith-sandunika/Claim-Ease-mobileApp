import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { claimApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import { resolveFileUrl } from '../../config/env';
import PageTitleBanner from '../../components/PageTitleBanner';
import PhotoPickerField from '../../components/PhotoPickerField';
import { Button, Card, ChipSelector, InfoRow, InputField, LoadingView, StatusBadge } from '../../components/UI';
import { COLORS, RADIUS } from '../../theme/tokens';
import {
  ASSESSMENT_RECOMMENDATIONS,
  DAMAGE_SEVERITIES,
  formatDateTime,
  formatRs,
} from '../../utils/constants';

export default function AssessorCaseDetailScreen({ route, navigation }) {
  const { claimId } = route.params;
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [photos, setPhotos] = useState([]);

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
    if (!form.damageDescription.trim() || !form.estimatedRepairCost) {
      Alert.alert('Required Fields', 'Please enter Damage Description and Estimated Repair Cost (Rs.).');
      return;
    }
    setSubmitting(true);
    try {
      if (photos.length > 0) {
        for (const asset of photos) {
          await claimApi.uploadDocument(claimId, asset, 'ASSESSOR_PHOTO').catch(() => {});
        }
      }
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
      Alert.alert('Assessment Submitted', 'Field inspection report submitted to Claims Officer.');
      load();
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !claim) return <LoadingView text="Loading case details..." />;

  const alreadySubmitted = Boolean(claim.assessorReport);

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <PageTitleBanner
        title={`${claim.claimNumber} • Inspection`}
        subtitle={`${claim.vehicleRegNo} • ${claim.district}`}
        badges={<StatusBadge status={claim.status} />}
        onBack={() => navigation.goBack()}
        actions={
          claim.gpsLat && claim.gpsLng ? (
            <Button
              title="Open GPS in Maps"
              size="sm"
              variant="secondary"
              icon={<Ionicons name="navigate-outline" size={14} color={COLORS.primary} />}
              onPress={() =>
                Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${claim.gpsLat},${claim.gpsLng}`)
              }
            />
          ) : null
        }
      />

      <Card title="Accident & Policy Summary">
        <InfoRow label="Policyholder" value={claim.policyholderName} />
        <InfoRow label="Phone" value={claim.policyholderPhone} />
        <InfoRow label="Vehicle" value={`${claim.vehicleRegNo} (${claim.vehicleMake || ''} ${claim.vehicleModel || ''})`} />
        <InfoRow label="Location" value={claim.locationAddress} />
        <InfoRow label="Accident Time" value={formatDateTime(claim.accidentDateTime)} />
        <InfoRow label="Incident Note" value={claim.description} />
      </Card>

      {claim.documents?.length > 0 && (
        <Card title={`Uploaded Photos (${claim.documents.length})`}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {claim.documents.map((doc) => {
              const uri = resolveFileUrl(doc.fileUrl);
              return (
                <View key={doc.id} style={styles.docThumbWrap}>
                  <Image source={{ uri }} style={styles.docThumb} />
                  <Text style={styles.docCat} numberOfLines={1}>{doc.category}</Text>
                </View>
              );
            })}
          </ScrollView>
        </Card>
      )}

      {alreadySubmitted ? (
        <Card title="Submitted Assessment Report" subtitle="Inspection completed">
          <InfoRow label="Severity" value={claim.assessorReport.damageSeverity} />
          <InfoRow label="Est. Repair Cost" value={formatRs(claim.assessorReport.estimatedRepairCost)} />
          <InfoRow label="Recommendation" value={claim.assessorReport.recommendation} />
          <InfoRow label="Driver" value={claim.assessorReport.driverName} />
          <InfoRow label="Police Report" value={claim.assessorReport.policeReportNo} />
          <InfoRow label="Damage Summary" value={claim.assessorReport.damageDescription} />
          <InfoRow label="Assessor Notes" value={claim.assessorReport.notes} />
        </Card>
      ) : (
        <>
          <Card title="1. Vehicle & Site Conditions">
            <ChipSelector
              label="Accident Type"
              options={['COLLISION', 'REAR_END', 'SIDE_IMPACT', 'ROLLOVER', 'FLOOD', 'THEFT', 'OTHER']}
              value={form.accidentType}
              onChange={(v) => set('accidentType', v)}
            />
            <ChipSelector
              label="Weather / Road"
              options={['CLEAR', 'RAINY', 'SLIPPERY', 'NIGHT_LOW_VISIBILITY']}
              value={form.weatherCondition}
              onChange={(v) => set('weatherCondition', v)}
            />
            <InputField label="Odometer Reading (km)" value={form.odometerKm} onChangeText={(v) => set('odometerKm', v)} keyboardType="numeric" placeholder="45200" />
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Vehicle Drivable?</Text>
              <Switch value={form.vehicleDrivable} onValueChange={(v) => set('vehicleDrivable', v)} />
            </View>
          </Card>

          <Card title="2. Driver & Document Verification">
            <InputField label="Driver Full Name" value={form.driverName} onChangeText={(v) => set('driverName', v)} placeholder="Name of driver at time of accident" />
            <InputField label="Driving License No" value={form.driverLicenseNo} onChangeText={(v) => set('driverLicenseNo', v)} placeholder="B1234567" />
            <ChipSelector
              label="License Status"
              options={['VALID', 'EXPIRED', 'NOT_PRODUCED', 'SUSPENDED']}
              value={form.driverLicenseStatus}
              onChange={(v) => set('driverLicenseStatus', v)}
            />
            <InputField label="Driver Phone" value={form.driverPhone} onChangeText={(v) => set('driverPhone', v)} keyboardType="phone-pad" placeholder="+9477..." />
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>CR Book & Insurance Card Verified?</Text>
              <Switch value={form.docsVerified} onValueChange={(v) => set('docsVerified', v)} />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Alcohol / DUI Suspected?</Text>
              <Switch value={form.alcoholSuspected} onValueChange={(v) => set('alcoholSuspected', v)} />
            </View>
          </Card>

          <Card title="3. Police, Injuries & Third-Party">
            <InputField label="Police Station" value={form.policeStation} onChangeText={(v) => set('policeStation', v)} placeholder="e.g., Bambalapitiya Police" />
            <InputField label="Police Report / CIB No" value={form.policeReportNo} onChangeText={(v) => set('policeReportNo', v)} placeholder="CIB-2026-..." />
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Injuries Reported?</Text>
              <Switch value={form.injuriesReported} onValueChange={(v) => set('injuriesReported', v)} />
            </View>
            {form.injuriesReported && (
              <InputField label="Injury Details" value={form.injuryDetails} onChangeText={(v) => set('injuryDetails', v)} multiline numberOfLines={2} />
            )}
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Third-Party Vehicle / Property Involved?</Text>
              <Switch value={form.thirdPartyInvolved} onValueChange={(v) => set('thirdPartyInvolved', v)} />
            </View>
            {form.thirdPartyInvolved && (
              <InputField label="Third-Party Details" value={form.thirdPartyDetails} onChangeText={(v) => set('thirdPartyDetails', v)} multiline numberOfLines={2} />
            )}
          </Card>

          <Card title="4. Damage Assessment & Recommendation">
            <ChipSelector
              label="Damage Severity"
              options={DAMAGE_SEVERITIES}
              value={form.damageSeverity}
              onChange={(v) => set('damageSeverity', v)}
            />
            <InputField
              label="Estimated Repair Cost (Rs.)"
              value={form.estimatedRepairCost}
              onChangeText={(v) => set('estimatedRepairCost', v)}
              keyboardType="numeric"
              placeholder="185000"
            />
            <InputField
              label="Damaged Parts List"
              value={form.damagedParts}
              onChangeText={(v) => set('damagedParts', v)}
              placeholder="Front bumper, left headlamp, radiator grille..."
            />
            <InputField
              label="Damage Description *"
              value={form.damageDescription}
              onChangeText={(v) => set('damageDescription', v)}
              multiline
              numberOfLines={3}
              placeholder="Detailed findings from physical vehicle inspection..."
            />
            <ChipSelector
              label="Recommendation"
              options={ASSESSMENT_RECOMMENDATIONS}
              value={form.recommendation}
              onChange={(v) => set('recommendation', v)}
            />
            <InputField
              label="Additional Assessor Notes"
              value={form.notes}
              onChangeText={(v) => set('notes', v)}
              multiline
              numberOfLines={2}
            />

            <PhotoPickerField
              photos={photos}
              onChange={setPhotos}
              label="On-Site Inspection Photos (Optional)"
            />

            <Button
              title="Submit Field Assessment Report"
              variant="navy"
              size="lg"
              loading={submitting}
              onPress={handleSubmit}
              icon={<Ionicons name="checkmark-circle-outline" size={18} color="#ffffff" />}
            />
          </Card>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 14, paddingBottom: 34 },
  docThumbWrap: { marginRight: 10, width: 92 },
  docThumb: { width: 92, height: 76, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border },
  docCat: { fontSize: 9, fontWeight: '700', color: COLORS.textMuted, marginTop: 3 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    marginBottom: 6,
  },
  switchLabel: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
});
