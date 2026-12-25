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
 * Unified Auth Shell shared identically by Login, Register, and Forgot Password screens.
 * Cleanly vertically centered, balanced top spacing, subtle Brand Navy header, zero contact numbers.
 */
export default function AuthShell({ title, subtitle, onBack = null, children }) {
  const insets = useSafeAreaInsets();
  const topPad = Math.max(insets.top, Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0);
  const { branding } = useAuth();

  return (
    <View style={styles.root}>
      {/* Compact Brand Navy Top Backdrop */}
      <View style={[styles.navyBackdrop, { height: topPad + 210 }]}>
        <View style={styles.decorCircle} pointerEvents="none" />
        <View style={styles.decorDiamond} pointerEvents="none" />
        <View style={styles.maroonLine} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: topPad + 16,
              paddingBottom: Math.max(insets.bottom, 20) + 18,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {onBack && (
            <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.75}>
              <Ionicons name="arrow-back" size={19} color="#ffffff" />
            </TouchableOpacity>
          )}

          {/* Centered Brand Logo & Title */}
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

          {/* Elevated White Auth Card */}
          <View style={[styles.card, SHADOW.header]}>
            <Text style={styles.heading}>{title}</Text>
            {subtitle ? <Text style={styles.subHeading}>{subtitle}</Text> : null}
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  navyBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.navy,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: 'hidden',
  },
  decorCircle: {
    position: 'absolute',
    right: -40,
    top: -30,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  decorDiamond: {
    position: 'absolute',
    left: -30,
    bottom: -20,
    width: 96,
    height: 96,
    borderRadius: 16,
    backgroundColor: 'rgba(59,130,246,0.12)',
    transform: [{ rotate: '45deg' }],
  },
  maroonLine: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: COLORS.maroon,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  backBtn: {
    position: 'absolute',
    top: 48,
    left: 18,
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
    marginBottom: 18,
  },
  logoCard: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.xl,
    backgroundColor: '#ffffff',
    padding: 7,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    marginBottom: 10,
  },
  logo: {
    width: 52,
    height: 52,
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
