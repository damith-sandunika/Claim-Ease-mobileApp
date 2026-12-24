import React from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../theme/tokens';
import { ALLOWED_IMAGE_EXTS, MAX_IMAGE_BYTES } from '../utils/constants';

export default function PhotoPickerField({ photos, onChange, label = 'Accident Photos (JPG, PNG, WEBP — max 10 MB)' }) {
  const validateAndAdd = (assets) => {
    const valid = [];
    for (const asset of assets || []) {
      const name = asset.fileName || asset.uri.split('/').pop() || 'photo.jpg';
      const ext = name.split('.').pop()?.toLowerCase() || '';
      if (!ALLOWED_IMAGE_EXTS.includes(ext) && !(asset.mimeType || '').startsWith('image/')) {
        Alert.alert('Invalid Format', `"${name}" is not a supported format. Only JPG, JPEG, PNG, and WEBP are allowed.`);
        continue;
      }
      if (asset.fileSize && asset.fileSize > MAX_IMAGE_BYTES) {
        Alert.alert('File Too Large', `"${name}" exceeds the 10 MB limit.`);
        continue;
      }
      valid.push(asset);
    }
    if (valid.length > 0) {
      onChange([...photos, ...valid]);
    }
  };

  const openCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission Required', 'Camera access is needed to take accident photos.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled) validateAndAdd(result.assets);
  };

  const openGallery = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission Required', 'Gallery access is needed to select photos.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.8,
    });
    if (!result.canceled) validateAndAdd(result.assets);
  };

  const removePhoto = (index) => {
    onChange(photos.filter((_, i) => i !== index));
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.btnRow}>
        <TouchableOpacity onPress={openCamera} style={styles.pickBtn} activeOpacity={0.75}>
          <Ionicons name="camera-outline" size={18} color={COLORS.primary} />
          <Text style={styles.pickBtnText}>Take Photo</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={openGallery} style={styles.pickBtn} activeOpacity={0.75}>
          <Ionicons name="images-outline" size={18} color={COLORS.primary} />
          <Text style={styles.pickBtnText}>Choose Gallery</Text>
        </TouchableOpacity>
      </View>

      {photos.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.previewRow}>
          {photos.map((p, idx) => (
            <View key={`${p.uri}-${idx}`} style={styles.thumbWrap}>
              <Image source={{ uri: p.uri }} style={styles.thumb} />
              <TouchableOpacity
                onPress={() => removePhoto(idx)}
                style={styles.removeBtn}
                activeOpacity={0.8}
              >
                <Ionicons name="close" size={14} color="#ffffff" />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 14 },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 6,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.primaryBorder,
    backgroundColor: COLORS.primarySoft,
  },
  pickBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  previewRow: {
    marginTop: 10,
  },
  thumbWrap: {
    position: 'relative',
    marginRight: 8,
  },
  thumb: {
    width: 78,
    height: 78,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  removeBtn: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.rose,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
