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
          <View style={styles.mark}><Text style={styles.markText}>F.</Text></View>
          <Text style={[common.eyebrow, { marginTop: 30 }]}>A LITTLE JOURNAL FOR THE CURIOUS</Text>
          <Text style={[common.heading, styles.hero]}>Out there is{'\n'}worth keeping.</Text>
          <Text style={[common.body, { marginTop: 12, marginBottom: 30 }]}>
            Collect the places, details, and little surprises you find along the way.
          </Text>
          <View style={[common.card, styles.form]}>
            <Text style={styles.formTitle}>{registering ? 'Start your journal' : 'Welcome back'}</Text>
            <Text style={[common.body, { marginBottom: 20 }]}>
              {registering ? 'Make an account and start exploring.' : 'Sign in to pick up where you left off.'}
            </Text>
            <Field label="EMAIL" value={email} onChangeText={setEmail} placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
            <Field label="PASSWORD" value={password} onChangeText={setPassword} placeholder="At least 6 characters" secureTextEntry autoComplete={registering ? 'new-password' : 'current-password'} />
            <ErrorMessage message={error} />
            <Button title={registering ? 'Create account' : 'Sign in'} onPress={submit} loading={loading} />
            <Pressable onPress={() => { setRegistering(!registering); setError(''); }} style={styles.switch}>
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
  mark: { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  markText: { color: colors.lime, fontSize: 25, fontWeight: '900' },
  hero: { fontSize: 42, lineHeight: 47, marginTop: 12 },
  form: { padding: 22 },
  formTitle: { fontSize: 22, fontWeight: '800', color: colors.ink, marginBottom: 5 },
  switch: { alignItems: 'center', paddingTop: 20 },
  switchText: { color: colors.green, fontWeight: '700' },
});
