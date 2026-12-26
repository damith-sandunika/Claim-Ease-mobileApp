import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { authApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import AuthShell from '../../components/AuthShell';
import { Button, InputField } from '../../components/UI';
import { COLORS, RADIUS } from '../../theme/tokens';

export default function ForgotPasswordScreen({ navigation }) {
  const [channel, setChannel] = useState('SMS'); // 'SMS' | 'EMAIL'
  const [step, setStep] = useState(1); // 1 = select channel + enter contact, 2 = enter OTP + new password
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSendOtp = async () => {
    if (!identifier.trim()) {
      Alert.alert(
        'Required',
        channel === 'SMS'
          ? 'Please enter your registered mobile number.'
          : 'Please enter your registered email address.'
      );
      return;
    }
    setSubmitting(true);
    try {
      const res = await authApi.forgotPassword({
        channel,
        identifier: identifier.trim(),
      });
      Alert.alert('Verification Code Sent', res?.message || 'Verification code sent successfully.');
      setStep(2);
    } catch (err) {
      Alert.alert('Could Not Send Code', getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async () => {
    if (!otp.trim() || otp.trim().length < 6) {
      Alert.alert('Invalid Code', 'Please enter the 6-digit verification code.');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      Alert.alert('Weak Password', 'New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Mismatch', 'New password and confirm password do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await authApi.resetPassword({
        channel,
        identifier: identifier.trim(),
        otp: otp.trim(),
        newPassword,
      });
      Alert.alert(
        'Password Updated',
        'Your password has been reset. You can now sign in with your new password.',
        [{ text: 'Sign In Now', onPress: () => navigation.navigate('Login') }]
      );
    } catch (err) {
      Alert.alert('Reset Failed', getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Reset Password"
      subtitle={
        step === 1
          ? 'Select how you would like to receive your 6-digit verification code'
          : 'Enter the verification code sent to you and choose a strong new password'
      }
      onBack={() => (step === 2 ? setStep(1) : navigation.goBack())}
    >
      {step === 1 ? (
        <View style={styles.stepBody}>
          {/* Separate Spacious Method Cards */}
          <Text style={styles.sectionLabel}>Choose Verification Method</Text>

          <View style={styles.methodStack}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                setChannel('SMS');
                setIdentifier('');
              }}
              style={[styles.methodCard, channel === 'SMS' && styles.methodCardActive]}
            >
              <View style={[styles.methodIcon, channel === 'SMS' && styles.methodIconActive]}>
                <Ionicons
                  name="phone-portrait-outline"
                  size={20}
                  color={channel === 'SMS' ? '#ffffff' : COLORS.navy}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.methodTitle, channel === 'SMS' && { color: COLORS.navy }]}>
                  Reset via Mobile SMS
                </Text>
                <Text style={styles.methodSub}>
                  Receive a 6-digit OTP on your Sri Lankan mobile number
                </Text>
              </View>
              <Ionicons
                name={channel === 'SMS' ? 'checkmark-circle' : 'ellipse-outline'}
                size={22}
                color={channel === 'SMS' ? COLORS.navy : COLORS.borderStrong}
              />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                setChannel('EMAIL');
                setIdentifier('');
              }}
              style={[styles.methodCard, channel === 'EMAIL' && styles.methodCardActive]}
            >
              <View style={[styles.methodIcon, channel === 'EMAIL' && styles.methodIconActive]}>
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color={channel === 'EMAIL' ? '#ffffff' : COLORS.navy}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.methodTitle, channel === 'EMAIL' && { color: COLORS.navy }]}>
                  Reset via Email
                </Text>
                <Text style={styles.methodSub}>
                  Receive a 6-digit verification code in your inbox
                </Text>
              </View>
              <Ionicons
                name={channel === 'EMAIL' ? 'checkmark-circle' : 'ellipse-outline'}
                size={22}
                color={channel === 'EMAIL' ? COLORS.navy : COLORS.borderStrong}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.inputSection}>
            <InputField
              label={channel === 'SMS' ? 'Registered Mobile Number' : 'Registered Email Address'}
              value={identifier}
              onChangeText={setIdentifier}
              placeholder={channel === 'SMS' ? '0771234567 or +94771234567' : 'name@claimease.lk'}
              keyboardType={channel === 'SMS' ? 'phone-pad' : 'email-address'}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <Button
            title={channel === 'SMS' ? 'Send SMS Verification Code' : 'Send Email Verification Code'}
            variant="navy"
            size="lg"
            loading={submitting}
            onPress={handleSendOtp}
            icon={<Ionicons name="send-outline" size={17} color="#ffffff" />}
            style={{ marginTop: 6 }}
          />
        </View>
      ) : (
        <View style={styles.stepBody}>
          <View style={styles.sentBanner}>
            <Ionicons name="checkmark-circle" size={20} color={COLORS.emerald} />
            <Text style={styles.sentText}>
              Code sent via {channel} to {identifier}
            </Text>
          </View>

          <InputField
            label="6-Digit Verification Code"
            value={otp}
            onChangeText={setOtp}
            placeholder="Enter 6-digit OTP"
            keyboardType="number-pad"
            maxLength={6}
          />

          <InputField
            label="New Password"
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Min 6 characters"
            secureTextEntry={!showPass}
            autoCapitalize="none"
            rightElement={
              <TouchableOpacity onPress={() => setShowPass((v) => !v)} style={{ padding: 4 }}>
                <Ionicons
                  name={showPass ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={COLORS.textMuted}
                />
              </TouchableOpacity>
            }
          />

          <InputField
            label="Confirm New Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Re-enter new password"
            secureTextEntry={!showPass}
            autoCapitalize="none"
          />

          <Button
            title="Update Password"
            variant="navy"
            size="lg"
            loading={submitting}
            onPress={handleReset}
            icon={<Ionicons name="key-outline" size={17} color="#ffffff" />}
            style={{ marginTop: 6 }}
          />

          <TouchableOpacity onPress={handleSendOtp} style={styles.resendBtn} disabled={submitting}>
            <Text style={styles.resendText}>Didn't receive the code? Resend Code</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>Remembered your password? </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.linkText}>Sign In</Text>
        </TouchableOpacity>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  stepBody: {
    marginTop: 4,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  methodStack: {
    gap: 12,
    marginBottom: 20,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: '#ffffff',
  },
  methodCardActive: {
    borderColor: COLORS.navy,
    backgroundColor: '#f4f8ff',
  },
  methodIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodIconActive: {
    backgroundColor: COLORS.navy,
  },
  methodTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },
  methodSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 3,
    lineHeight: 16,
  },
  inputSection: {
    marginBottom: 6,
  },
  sentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.emeraldBg,
    borderWidth: 1,
    borderColor: COLORS.emeraldBorder,
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 18,
  },
  sentText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.emerald,
    lineHeight: 17,
  },
  resendBtn: {
    alignItems: 'center',
    marginTop: 14,
    paddingVertical: 4,
  },
  resendText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 22,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.surface,
  },
  footerText: { fontSize: 13, color: COLORS.textMuted },
  linkText: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
});
