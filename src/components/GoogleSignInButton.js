import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/axiosInstance';
import {
  GOOGLE_ANDROID_CLIENT_ID,
  GOOGLE_CLIENT_ID,
  GOOGLE_IOS_CLIENT_ID,
} from '../config/env';
import { COLORS, RADIUS } from '../theme/tokens';

WebBrowser.maybeCompleteAuthSession();

function GoogleButtonView({ label, busy, disabled, onPress }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>OR</Text>
        <View style={styles.dividerLine} />
      </View>

      <TouchableOpacity
        activeOpacity={0.8}
        disabled={busy || disabled}
        onPress={onPress}
        style={[styles.btn, busy && { opacity: 0.7 }]}
      >
        {busy ? (
          <ActivityIndicator size="small" color={COLORS.navy} />
        ) : (
          <>
            <View style={styles.gBadge}>
              <Ionicons name="logo-google" size={16} color="#ea4335" />
            </View>
            <Text style={styles.btnText}>{label}</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

function ActiveGoogleSignInButton({ label }) {
  const { googleLogin } = useAuth();
  const [busy, setBusy] = useState(false);

  const clientId = GOOGLE_CLIENT_ID || GOOGLE_ANDROID_CLIENT_ID || GOOGLE_IOS_CLIENT_ID;

  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: GOOGLE_CLIENT_ID || clientId,
    androidClientId: GOOGLE_ANDROID_CLIENT_ID || clientId,
    iosClientId: GOOGLE_IOS_CLIENT_ID || clientId,
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const idToken = response.authentication?.idToken || response.params?.id_token;
      const accessToken = response.authentication?.accessToken || response.params?.access_token;
      if (idToken || accessToken) {
        setBusy(true);
        googleLogin({ idToken, accessToken })
          .catch((err) => Alert.alert('Google Sign-In Failed', getErrorMessage(err)))
          .finally(() => setBusy(false));
      }
    } else if (response?.type === 'error') {
      Alert.alert('Google Sign-In Error', response.error?.message || 'Google authentication was cancelled.');
    }
  }, [response, googleLogin]);

  return (
    <GoogleButtonView
      label={label}
      busy={busy}
      disabled={!request}
      onPress={() => promptAsync()}
    />
  );
}

export default function GoogleSignInButton({ label = 'Continue with Google' }) {
  const hasClientId = Boolean(GOOGLE_CLIENT_ID || GOOGLE_ANDROID_CLIENT_ID || GOOGLE_IOS_CLIENT_ID);

  if (hasClientId) {
    return <ActiveGoogleSignInButton label={label} />;
  }

  return (
    <GoogleButtonView
      label={label}
      busy={false}
      disabled={false}
      onPress={() =>
        Alert.alert(
          'Google OAuth Setup Required',
          'Add EXPO_PUBLIC_GOOGLE_CLIENT_ID in Claim-Ease-MobileApp/.env (from Google Cloud Console → OAuth 2.0 Client IDs) and restart Expo.'
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 14,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSubtle,
    letterSpacing: 0.6,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  gBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fef2f2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
});
