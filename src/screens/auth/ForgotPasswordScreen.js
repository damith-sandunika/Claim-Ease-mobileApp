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
  const [step, setStep] = useState(1); // 1 = request OTP, 2 = verify OTP & set new password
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
      Alert.alert('Code Sent', res?.message || 'Verification code sent successfully.');
      setStep(2);
    } catch (err) {
      Alert.alert('Failed', getErrorMessage(err));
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
      Alert.alert('Password Updated', 'Your password has been reset. Please sign in with your new password.', [
        { text: 'Back to Sign In', onPress: () => navigation.navigate('Login') },
      ]);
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
          ? 'Choose Mobile SMS or Email to receive a 6-digit verification code'
          : 'Enter the 6-digit code sent to you and set a new password'
      }
      onBack={() => (step === 2 ? setStep(1) : navigation.goBack())}
    >
      {/* Channel Switcher: Mobile SMS vs Email */}
      {step === 1 && (
        <View style={styles.toggleWrap}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              setChannel('SMS');
              setIdentifier('');
            }}
            style={[styles.toggleBtn, channel === 'SMS' && styles.toggleBtnActive]}
          >
            <Ionicons
              name="phone-portrait-outline"
              size={16}
              color={channel === 'SMS' ? '#ffffff' : COLORS.textSecondary}
            />
            <Text style={[styles.toggleText, channel === 'SMS' && styles.toggleTextActive]}>
              Mobile SMS
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              setChannel('EMAIL');
              setIdentifier('');
            }}
            style={[styles.toggleBtn, channel === 'EMAIL' && styles.toggleBtnActive]}
          >
            <Ionicons
              name="mail-outline"
              size={16}
              color={channel === 'EMAIL' ? '#ffffff' : COLORS.textSecondary}
            />
            <Text style={[styles.toggleText, channel === 'EMAIL' && styles.toggleTextActive]}>
              Email
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {step === 1 ? (
        <>
          <InputField
            label={channel === 'SMS' ? 'Registered Mobile Number' : 'Registered Email Address'}
            value={identifier}
            onChangeText={setIdentifier}
            placeholder={channel === 'SMS' ? '0771234567 or +94771234567' : 'name@claimease.lk'}
            keyboardType={channel === 'SMS' ? 'phone-pad' : 'email-address'}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Button
            title={channel === 'SMS' ? 'Send SMS Code' : 'Send Email Code'}
            variant="navy"
            size="lg"
            loading={submitting}
            onPress={handleSendOtp}
            icon={<Ionicons name="send-outline" size={17} color="#ffffff" />}
          />
        </>
      ) : (
        <>
          <View style={styles.sentBanner}>
            <Ionicons name="checkmark-circle" size={18} color={COLORS.emerald} />
            <Text style={styles.sentText}>
              6-digit code sent via {channel} to {identifier}
            </Text>
          </View>

          <InputField
            label="6-Digit Verification Code"
            value={otp}
            onChangeText={setOtp}
            placeholder="123456"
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
            title="Reset Password"
            variant="navy"
            size="lg"
            loading={submitting}
            onPress={handleReset}
            icon={<Ionicons name="key-outline" size={17} color="#ffffff" />}
          />

          <TouchableOpacity onPress={handleSendOtp} style={styles.resendBtn} disabled={submitting}>
            <Text style={styles.resendText}>Didn't receive the code? Resend</Text>
          </TouchableOpacity>
        </>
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
  toggleWrap: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 4,
    marginBottom: 16,
    gap: 4,
  },
  toggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: RADIUS.sm,
  },
  toggleBtnActive: {
    backgroundColor: COLORS.navy,
  },
  toggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  toggleTextActive: {
    color: '#ffffff',
  },
  sentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.emeraldBg,
    borderWidth: 1,
    borderColor: COLORS.emeraldBorder,
    borderRadius: RADIUS.md,
    padding: 10,
    marginBottom: 14,
  },
  sentText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.emerald,
  },
  resendBtn: {
    alignItems: 'center',
    marginTop: 12,
  },
  resendText: {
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
});
