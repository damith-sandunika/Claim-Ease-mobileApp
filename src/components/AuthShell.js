import React from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOW } from '../theme/tokens';

const logoImg = require('../../assets/claimease-logo.png');

/**
 * Unified Auth Shell shared identically by Login, Register, and Forgot Password.
 * Brand Navy Header is locked to the top with the logo & title cleanly inside it
 * (matching RegisterScreen's exact layout on all screen heights), with the white card overlapping below.
 */
export default function AuthShell({ title, subtitle, onBack = null, children }) {
  const insets = useSafeAreaInsets();
  const topPad = Math.max(insets.top, Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0);
  const { branding } = useAuth();

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.root}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: Math.max(insets.bottom, 24) + 16 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Locked Brand Navy Top Header */}
        <View style={[styles.navyHeader, { paddingTop: topPad + 44 }]}>
          <View style={styles.decorCircle} pointerEvents="none" />
          <View style={styles.decorDiamond} pointerEvents="none" />

          {onBack && (
            <TouchableOpacity
              onPress={onBack}
              style={[styles.backBtn, { top: topPad + 14 }]}
              activeOpacity={0.75}
            >
              <Ionicons name="arrow-back" size={19} color="#ffffff" />
            </TouchableOpacity>
          )}

          <View style={styles.brandCenter}>
            <View style={styles.logoCard}>
              <Image source={logoImg} style={styles.logo} resizeMode="contain" />
            </View>
            <Text style={styles.companyName}>
              {branding?.company_name || 'ClaimEase Insurance'}
            </Text>
            <Text style={styles.tagline}>
              {branding?.company_tagline || 'Sri Lanka Vehicle Insurance Claims'}
            </Text>
          </View>

          <View style={styles.maroonLine} />
        </View>

        {/* Overlapping White Auth Card */}
        <View style={[styles.card, SHADOW.header]}>
          <Text style={styles.heading}>{title}</Text>
          {subtitle ? <Text style={styles.subHeading}>{subtitle}</Text> : null}
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  navyHeader: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 20,
    paddingBottom: 58,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
    position: 'relative',
  },
  decorCircle: {
    position: 'absolute',
    right: -40,
    top: -30,
    width: 155,
    height: 155,
    borderRadius: 78,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  decorDiamond: {
    position: 'absolute',
    left: -32,
    bottom: -24,
    width: 96,
    height: 96,
    borderRadius: 16,
    backgroundColor: 'rgba(59,130,246,0.12)',
    transform: [{ rotate: '45deg' }],
  },
  maroonLine: {
    position: 'absolute',
    bottom: 0,
    left: 28,
    right: 28,
    height: 3,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    backgroundColor: COLORS.maroon,
  },
  backBtn: {
    position: 'absolute',
    left: 16,
    zIndex: 10,
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandCenter: {
    alignItems: 'center',
    zIndex: 2,
  },
  logoCard: {
    width: 76,
    height: 76,
    borderRadius: RADIUS.xl,
    backgroundColor: '#ffffff',
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.32)',
    marginBottom: 12,
  },
  logo: {
    width: 58,
    height: 58,
  },
  companyName: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  tagline: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 3,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: -28,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
  },
  heading: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },
  subHeading: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
    marginBottom: 18,
    lineHeight: 17,
    textAlign: 'center',
  },
});
