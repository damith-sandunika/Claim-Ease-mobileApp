import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../api/axiosInstance';
import { Button, InputField } from '../../components/UI';
import { COLORS, RADIUS, SHADOW } from '../../theme/tokens';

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
  const [submitting, setSubmitting] = useState(false);

  const set = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const handleRegister = async () => {
    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim() || !form.password) {
      Alert.alert('Missing Details', 'Please fill in Full Name, Phone, Email, and Password.');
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
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={20} color="#ffffff" />
          </TouchableOpacity>
          <View>
            <Text style={styles.topTitle}>Policyholder Registration</Text>
            <Text style={styles.topSub}>Create your ClaimEase account</Text>
          </View>
        </View>

        <View style={[styles.card, SHADOW.card]}>
          <InputField label="Full Name" value={form.fullName} onChangeText={(v) => set('fullName', v)} placeholder="Kamal Fernando" />
          <InputField label="NIC / Business Reg No" value={form.nicNumber} onChangeText={(v) => set('nicNumber', v)} placeholder="199212345678" />
          <InputField label="Mobile Number" value={form.phone} onChangeText={(v) => set('phone', v)} placeholder="+94771234567" keyboardType="phone-pad" />
          <InputField label="Email Address" value={form.email} onChangeText={(v) => set('email', v)} placeholder="kamal@example.com" keyboardType="email-address" autoCapitalize="none" />
          <InputField label="Residential Address" value={form.address} onChangeText={(v) => set('address', v)} placeholder="No. 24, Galle Road, Colombo 03" />
          <InputField label="Password" value={form.password} onChangeText={(v) => set('password', v)} placeholder="Min 6 characters" secureTextEntry autoCapitalize="none" />

          <Button
            title="Create Account"
            variant="navy"
            size="lg"
            loading={submitting}
            onPress={handleRegister}
            style={{ marginTop: 6 }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flexGrow: 1, paddingBottom: 30 },
  topBar: {
    backgroundColor: COLORS.navy,
    paddingTop: 52,
    paddingBottom: 20,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 3,
    borderBottomColor: COLORS.maroon,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: { color: '#ffffff', fontSize: 17, fontWeight: '800' },
  topSub: { color: '#cbd5e1', fontSize: 12, marginTop: 2 },
  card: {
    backgroundColor: '#ffffff',
    margin: 16,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
  },
});
