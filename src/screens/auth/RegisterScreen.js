import React, { useState } from 'react';
import { Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../api/axiosInstance';
import ScreenLayout from '../../components/ScreenLayout';
import { Button, Card, InputField } from '../../components/UI';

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
    <ScreenLayout
      headerTitle="Policyholder Registration"
      headerSubtitle="Create your ClaimEase insurance account"
      onBack={() => navigation.goBack()}
      keyboardAvoiding
    >
      <Card title="Personal Information" subtitle="Enter your details to register for mobile claim filing">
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
      </Card>
    </ScreenLayout>
  );
}
