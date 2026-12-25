import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../api/axiosInstance';
import AuthShell from '../../components/AuthShell';
import GoogleSignInButton from '../../components/GoogleSignInButton';
import { Button, InputField } from '../../components/UI';
import { COLORS } from '../../theme/tokens';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    nicNumber: '',
    phone: '',
    email: '',
    address: '',
    password: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const set = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const handleRegister = async () => {
    if (!form.fullName.trim() || !form.nicNumber.trim() || !form.email.trim() || !form.phone.trim() || !form.password) {
      Alert.alert('Missing Details', 'Please fill in Full Name, NIC, Mobile Number, Email, and Password.');
      return;
    }
    if (form.password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await register({
        fullName: form.fullName.trim(),
        nicNumber: form.nicNumber.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        password: form.password,
      });
    } catch (err) {
      Alert.alert('Registration Failed', getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create Account"
      subtitle="Register as a ClaimEase policyholder to manage policies and file claims"
      onBack={() => navigation.goBack()}
    >
      <InputField
        label="Full Name"
        value={form.fullName}
        onChangeText={(v) => set('fullName', v)}
        placeholder="Kamal Fernando"
      />
      <InputField
        label="NIC / Business Reg No"
        value={form.nicNumber}
        onChangeText={(v) => set('nicNumber', v)}
        placeholder="199212345678"
        autoCapitalize="characters"
      />
      <InputField
        label="Mobile Number"
        value={form.phone}
        onChangeText={(v) => set('phone', v)}
        placeholder="0771234567"
        keyboardType="phone-pad"
      />
      <InputField
        label="Email Address"
        value={form.email}
        onChangeText={(v) => set('email', v)}
        placeholder="kamal@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <InputField
        label="Residential Address"
        value={form.address}
        onChangeText={(v) => set('address', v)}
        placeholder="No. 24, Galle Road, Colombo 03"
      />
      <InputField
        label="Password"
        value={form.password}
        onChangeText={(v) => set('password', v)}
        placeholder="Min 6 characters"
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
        title="Create Account"
        variant="navy"
        size="lg"
        loading={submitting}
        onPress={handleRegister}
        icon={<Ionicons name="person-add-outline" size={18} color="#ffffff" />}
        style={{ marginTop: 4 }}
      />

      <GoogleSignInButton label="Sign Up with Google" />

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>Already have an account? </Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.linkText}>Sign In</Text>
        </TouchableOpacity>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  eyeBtn: { padding: 4 },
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
