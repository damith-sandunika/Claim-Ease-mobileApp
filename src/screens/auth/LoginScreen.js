import React, { useState } from 'react';
import {
  Alert,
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
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, InputField } from '../../components/UI';
import { COLORS, RADIUS, SHADOW } from '../../theme/tokens';

const logoImg = require('../../../assets/claimease-logo.png');

export default function LoginScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const topPad = Math.max(insets.top, Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0);
  const { login, branding } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Required Fields', 'Please enter your email address and password.');
      return;
    }
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      Alert.alert('Sign In Failed', getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: Math.max(insets.bottom, 24) + 16 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Top Brand Navy Hero with Dynamic SafeArea Top Padding */}
        <View style={[styles.hero, { paddingTop: topPad + 30 }]}>
          <View style={styles.logoCard}>
            <Image source={logoImg} style={styles.logo} resizeMode="contain" />
          </View>
          <Text style={styles.companyName}>{branding?.company_name || 'ClaimEase Insurance'}</Text>
          <Text style={styles.tagline}>
            {branding?.company_tagline || 'Sri Lanka Vehicle Insurance Claims'}
          </Text>
        </View>

        {/* Sign In Card */}
        <View style={[styles.formCard, SHADOW.card]}>
          <Text style={styles.heading}>Sign In to Portal</Text>
          <Text style={styles.subHeading}>
            Access your Policyholder, Assessor, Garage, Officer, Manager, or Admin workspace
          </Text>

          <InputField
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            placeholder="name@claimease.lk"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <InputField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            secureTextEntry={!showPass}
            autoCapitalize="none"
            rightElement={
              <TouchableOpacity onPress={() => setShowPass((v) => !v)} style={styles.eyeBtn}>
                <Ionicons
                  name={showPass ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={COLORS.textMuted}
                />
              </TouchableOpacity>
            }
          />

          <Button
            title="Sign In"
            variant="navy"
            size="lg"
            loading={submitting}
            onPress={handleLogin}
            icon={<Ionicons name="log-in-outline" size={18} color="#ffffff" />}
            style={{ marginTop: 6 }}
          />

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>New policyholder? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.linkText}>Create Account</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.hotlineBox}>
          <Ionicons name="call-outline" size={15} color={COLORS.navy} />
          <Text style={styles.hotlineText}>
            24/7 Accident Hotline: {branding?.support_hotline || '+94 11 200 0000'}
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flexGrow: 1 },
  hero: {
    backgroundColor: COLORS.navy,
    paddingBottom: 42,
    paddingHorizontal: 24,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: COLORS.maroon,
  },
  logoCard: {
    width: 78,
    height: 78,
    borderRadius: RADIUS.xl,
    backgroundColor: '#ffffff',
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  logo: { width: 62, height: 62 },
  companyName: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  tagline: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 5,
    textAlign: 'center',
  },
  formCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: -22,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
  },
  heading: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  subHeading: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
    marginBottom: 18,
    lineHeight: 18,
  },
  eyeBtn: {
    padding: 4,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.surface,
  },
  footerText: { fontSize: 13, color: COLORS.textMuted },
  linkText: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
  hotlineBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 24,
  },
  hotlineText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.navy,
  },
});
