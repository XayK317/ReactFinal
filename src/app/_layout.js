import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { colors, common, ErrorMessage, Loading } from '../components/ui';
import { isFirebaseConfigured } from '../lib/firebase';
import { SessionProvider, useSession } from '../lib/session';

function Navigation() {
  const { user, loading, error } = useSession();
  if (!isFirebaseConfigured) {
    return (
      <View style={[common.screen, common.page, { justifyContent: 'center' }]}>
        <Text style={common.eyebrow}>ONE QUICK SETUP</Text>
        <Text style={[common.heading, { marginTop: 12 }]}>Welcome to Fieldnotes.</Text>
        <Text style={[common.body, { marginTop: 16 }]}>
          Add your Firebase settings to a .env file, then restart Expo. The README has the steps.
        </Text>
      </View>
    );
  }
  if (loading) return <Loading label="Opening your field journal..." />;
  if (error) return <View style={[common.screen, common.page]}><ErrorMessage message={error} /></View>;

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}>
        <Stack.Protected guard={!user}>
          <Stack.Screen name="auth" />
        </Stack.Protected>
        <Stack.Protected guard={Boolean(user)}>
          <Stack.Screen name="index" />
          <Stack.Screen name="discovery" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return <SessionProvider><Navigation /></SessionProvider>;
}
