import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, colors, common, ErrorMessage, Field } from '../components/ui';
import { auth } from '../lib/firebase';

export default function AuthScreen() {
  const [registering, setRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    if (!email.trim() || !password) {
      setError('Enter your email and password to continue.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      if (registering) {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (cause) {
      setError(cause.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={common.screen}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={common.heading}>Fieldnotes</Text>
          <Text style={[common.body, { marginTop: 8, marginBottom: 32 }]}>
            Keep a journal of your discoveries.
          </Text>
          <View>
            <Text style={styles.formTitle}>{registering ? 'Create account' : 'Sign in'}</Text>
            <Text style={[common.body, { marginBottom: 20 }]}>
              {registering ? 'Create an account to save your discoveries.' : 'Sign in to see your discoveries.'}
            </Text>
            <Field label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
            <Field label="Password" value={password} onChangeText={setPassword} placeholder="At least 6 characters" secureTextEntry autoComplete={registering ? 'new-password' : 'current-password'} />
            <ErrorMessage message={error} />
            <Button title={registering ? 'Create account' : 'Sign in'} onPress={submit} loading={loading} />
            <Pressable accessibilityRole="button" onPress={() => { setRegistering(!registering); setError(''); }} style={styles.switch}>
              <Text style={styles.switchText}>{registering ? 'Already have an account? Sign in' : 'New here? Create an account'}</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 24, paddingBottom: 48, flexGrow: 1 },
  formTitle: { fontSize: 20, fontWeight: '700', color: colors.ink, marginBottom: 5 },
  switch: { alignItems: 'center', paddingVertical: 16 },
  switchText: { color: colors.green, fontWeight: '700' },
});
