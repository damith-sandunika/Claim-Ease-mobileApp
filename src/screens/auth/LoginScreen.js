import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../api/axiosInstance';
import AuthShell from '../../components/AuthShell';
import GoogleSignInButton from '../../components/GoogleSignInButton';
import { Button, InputField } from '../../components/UI';
import { COLORS, RADIUS } from '../../theme/tokens';

const MOBILE_DEMO_ACCOUNTS = [
  {
    label: 'Policyholder',
    icon: 'person-outline',
    color: COLORS.primary,
    bg: COLORS.primarySoft,
    email: 'customer@claimease.lk',
    password: 'Password@123',
  },
  {
    label: 'Field Officer',
    icon: 'car-sport-outline',
    color: COLORS.emerald,
    bg: COLORS.emeraldBg,
    email: 'field.officer@claimease.lk',
    password: 'Password@123',
  },
  {
    label: 'Garage',
    icon: 'construct-outline',
    color: COLORS.amber,
    bg: COLORS.amberBg,
    email: 'garage@claimease.lk',
    password: 'Password@123',
  },
];

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [quickEmail, setQuickEmail] = useState(null);

  const handleQuickLogin = async (acc) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setQuickEmail(acc.email);
    try {
      await login(acc.email, acc.password);
    } catch (err) {
      Alert.alert('Quick Sign In Failed', getErrorMessage(err));
    } finally {
      setQuickEmail(null);
    }
  };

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
    <AuthShell
      title="Sign In to ClaimEase"
      subtitle="Mobile portal for Policyholders, Field Officers & Approved Garages"
    >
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

      <TouchableOpacity
        onPress={() => navigation.navigate('ForgotPassword')}
        style={styles.forgotRow}
        activeOpacity={0.7}
      >
        <Text style={styles.forgotText}>Forgot Password?</Text>
      </TouchableOpacity>

      <Button
        title="Sign In"
        variant="navy"
        size="lg"
        loading={submitting}
        onPress={handleLogin}
        icon={<Ionicons name="log-in-outline" size={18} color="#ffffff" />}
      />

      <GoogleSignInButton label="Continue with Google" />

      {/* Quick 1-Tap Demo Login (Mobile-Allowed Roles Only) */}
      <View style={styles.quickBox}>
        <View style={styles.quickHeader}>
          <Ionicons name="flash" size={13} color={COLORS.amber} />
          <Text style={styles.quickTitle}>QUICK DEMO LOGIN (MOBILE ROLES)</Text>
        </View>
        <View style={styles.quickRow}>
          {MOBILE_DEMO_ACCOUNTS.map((acc) => {
            const busy = quickEmail === acc.email;
            return (
              <TouchableOpacity
                key={acc.email}
                activeOpacity={0.8}
                disabled={submitting || Boolean(quickEmail)}
                onPress={() => handleQuickLogin(acc)}
                style={[styles.quickCard, busy && { opacity: 0.65 }]}
              >
                <View style={[styles.quickIconCircle, { backgroundColor: acc.bg }]}>
                  <Ionicons name={acc.icon} size={16} color={acc.color} />
                </View>
                <Text style={styles.quickRole} numberOfLines={1}>
                  {busy ? 'Wait...' : acc.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>New policyholder? </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={styles.linkText}>Create Account</Text>
        </TouchableOpacity>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  eyeBtn: { padding: 4 },
  forgotRow: {
    alignSelf: 'flex-end',
    marginTop: -6,
    marginBottom: 16,
    paddingVertical: 2,
  },
  forgotText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 18,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: COLORS.surface,
  },
  footerText: { fontSize: 13, color: COLORS.textMuted },
  linkText: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
  quickBox: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.surface,
  },
  quickHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginBottom: 10,
  },
  quickTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.5,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#f8fafc',
    gap: 5,
  },
  quickIconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickRole: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.navy,
  },
});
