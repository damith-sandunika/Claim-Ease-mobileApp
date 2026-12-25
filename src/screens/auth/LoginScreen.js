import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../api/axiosInstance';
import AuthShell from '../../components/AuthShell';
import GoogleSignInButton from '../../components/GoogleSignInButton';
import { Button, InputField } from '../../components/UI';
import { COLORS } from '../../theme/tokens';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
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
    <AuthShell
      title="Sign In to Portal"
      subtitle="Access your Policyholder, Assessor, Garage, Officer, Manager, or Admin workspace"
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
});
