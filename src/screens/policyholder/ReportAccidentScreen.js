import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { claimApi, policyApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import ScreenLayout from '../../components/ScreenLayout';
import PageTitleBanner from '../../components/PageTitleBanner';
import PhotoPickerField from '../../components/PhotoPickerField';
import { Button, Card, InputField, LoadingView, SelectPicker } from '../../components/UI';
import { COLORS, RADIUS } from '../../theme/tokens';
import { SRI_LANKA_DISTRICTS } from '../../utils/constants';

export default function ReportAccidentScreen({ navigation, route }) {
  const isStack = route?.name === 'ReportAccident';
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [policyId, setPolicyId] = useState('');
  const [district, setDistrict] = useState('Colombo');
  const [locationAddress, setLocationAddress] = useState('');
  const [gpsLat, setGpsLat] = useState(null);
  const [gpsLng, setGpsLng] = useState(null);
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState([]);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    policyApi
      .getMy()
      .then((list) => {
        const active = (list || []).filter((p) => p.status === 'ACTIVE');
        setPolicies(active);
        if (active.length > 0) setPolicyId(String(active[0].id));
      })
      .catch((err) => Alert.alert('Error', getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const captureGps = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Location Permission', 'Please allow GPS access to pin the accident location.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = pos.coords;
      setGpsLat(Number(latitude.toFixed(6)));
      setGpsLng(Number(longitude.toFixed(6)));

      const geo = await Location.reverseGeocodeAsync({ latitude, longitude }).catch(() => []);
      if (geo && geo[0]) {
        const g = geo[0];
        const parts = [g.name, g.street, g.city || g.subregion, g.region].filter(Boolean);
        if (parts.length > 0) setLocationAddress(parts.join(', '));
        const matchedDist = SRI_LANKA_DISTRICTS.find((d) =>
          `${g.city || ''} ${g.subregion || ''} ${g.region || ''}`.toLowerCase().includes(d.toLowerCase())
        );
        if (matchedDist) setDistrict(matchedDist);
      }
    } catch {
      Alert.alert('GPS Error', 'Could not fetch GPS coordinates. You can enter the address manually.');
    } finally {
      setLocating(false);
    }
  };

  const handleSubmit = async () => {
    if (!policyId) {
      Alert.alert('Select Policy', 'You need an active insurance policy to report an accident.');
      return;
    }
    if (!locationAddress.trim()) {
      Alert.alert('Location Required', 'Please capture GPS or enter the accident location address.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Description Required', 'Please briefly describe what happened.');
      return;
    }

    setSubmitting(true);
    try {
      const nowIso = new Date().toISOString().slice(0, 19);
      const created = await claimApi.create({
        policyId: Number(policyId),
        accidentDateTime: nowIso,
        district,
        locationAddress: locationAddress.trim(),
        gpsLat: gpsLat ?? 6.9271,
        gpsLng: gpsLng ?? 79.8612,
        description: description.trim(),
      });

      if (photos.length > 0 && created?.id) {
        for (const asset of photos) {
          await claimApi.uploadDocument(created.id, asset, 'ACCIDENT_PHOTO').catch(() => {});
        }
      }

      Alert.alert(
        'Claim Submitted!',
        `Claim ${created.claimNumber} has been filed successfully. A field assessor will be dispatched shortly.`,
        [
          {
            text: 'View Claim',
            onPress: () =>
              isStack
                ? navigation.replace('ClaimDetail', { claimId: created.id })
                : navigation.navigate('ClaimDetail', { claimId: created.id }),
          },
        ]
      );
    } catch (err) {
      Alert.alert('Submission Failed', getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <ScreenLayout
        headerTitle={isStack ? 'Report Vehicle Accident' : null}
        headerSubtitle={isStack ? 'Quick emergency claim filing' : null}
        onBack={isStack ? () => navigation.goBack() : null}
        scroll={false}
      >
        <LoadingView text="Loading your active policies..." />
      </ScreenLayout>
    );
  }

  return (
    <ScreenLayout
      headerTitle={isStack ? 'Report Vehicle Accident' : null}
      headerSubtitle={isStack ? 'Quick emergency claim filing with GPS & photos' : null}
      onBack={isStack ? () => navigation.goBack() : null}
      keyboardAvoiding
    >
      {!isStack && (
        <PageTitleBanner
          title="Report Vehicle Accident"
          subtitle="Quick emergency filing — field assessor will collect full inspection details on site"
        />
      )}

      <Card title="1. Select Insured Vehicle">
        {policies.length === 0 ? (
          <Text style={styles.noPolicy}>
            No ACTIVE policy found on your account. Please contact ClaimEase support.
          </Text>
        ) : (
          <View style={{ gap: 10 }}>
            {policies.map((p) => {
              const selected = String(p.id) === policyId;
              return (
                <TouchableOpacity
                  key={p.id}
                  onPress={() => setPolicyId(String(p.id))}
                  style={[
                    styles.policyOption,
                    selected && { borderColor: COLORS.navy, backgroundColor: COLORS.primarySoft },
                  ]}
                >
                  <Ionicons
                    name={selected ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={selected ? COLORS.navy : COLORS.textMuted}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.policyTitle}>{p.vehicleRegNo} • {p.policyNumber}</Text>
                    <Text style={styles.policySub}>{p.vehicleMake} {p.vehicleModel} ({p.coverType})</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </Card>

      <Card title="2. Accident Location & GPS">
        <Button
          title={locating ? 'Getting GPS...' : gpsLat ? `GPS Pinned (${gpsLat}, ${gpsLng})` : 'Use My Current GPS Location'}
          variant={gpsLat ? 'success' : 'primary'}
          loading={locating}
          onPress={captureGps}
          icon={<Ionicons name="location-outline" size={16} color="#ffffff" />}
          style={{ marginBottom: 14 }}
        />

        <InputField
          label="Accident Location / Landmark"
          value={locationAddress}
          onChangeText={setLocationAddress}
          placeholder="e.g., Galle Road near Bambalapitiya Junction"
        />

        <SelectPicker
          label="Sri Lankan District"
          value={district}
          options={SRI_LANKA_DISTRICTS}
          onChange={setDistrict}
          helper="Used to auto-dispatch the nearest available field assessor"
        />
      </Card>

      <Card title="3. Incident Summary & Photos">
        <InputField
          label="What Happened?"
          value={description}
          onChangeText={setDescription}
          placeholder="Briefly describe the accident and visible vehicle damage..."
          multiline
          numberOfLines={3}
        />

        <PhotoPickerField
          photos={photos}
          onChange={setPhotos}
          label="Accident Scene Photos (JPG, PNG, WEBP • max 10 MB)"
        />

        <Button
          title="Submit Accident Claim"
          variant="navy"
          size="lg"
          loading={submitting}
          disabled={policies.length === 0}
          onPress={handleSubmit}
          icon={<Ionicons name="send-outline" size={16} color="#ffffff" />}
        />
      </Card>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  noPolicy: { fontSize: 12, color: COLORS.rose, fontWeight: '700' },
  policyOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#ffffff',
  },
  policyTitle: { fontSize: 13, fontWeight: '800', color: COLORS.text },
  policySub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
});
