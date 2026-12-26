import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import MobileErrorBoundary from './src/components/MobileErrorBoundary';
import { AuthProvider } from './src/context/AuthContext';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <MobileErrorBoundary>
        <AuthProvider>
          <StatusBar style="light" backgroundColor="#032b56" />
          <RootNavigator />
        </AuthProvider>
      </MobileErrorBoundary>
    </SafeAreaProvider>
  );
}
