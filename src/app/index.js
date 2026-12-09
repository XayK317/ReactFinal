import { signOut } from 'firebase/auth';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, colors, common, ErrorMessage, Loading } from '../components/ui';
import { groupDiscoveries } from '../lib/categories';
import { subscribeToDiscoveries } from '../lib/discoveries';
import { auth } from '../lib/firebase';
import { localPhotoUri } from '../lib/photos';
import { useSession } from '../lib/session';

export default function DiscoveriesScreen() {
  const { user } = useSession();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    return subscribeToDiscoveries(user.uid, (nextItems) => {
      setItems(nextItems);
      setLoading(false);
      setError('');
    }, (cause) => {
      setError(`Could not load discoveries: ${cause.message}`);
      setLoading(false);
    });
  }, [user.uid]);

  async function logOut() {
    setSigningOut(true);
    try {
      await signOut(auth);
    } catch (cause) {
      setError(`Could not sign out: ${cause.message}`);
      setSigningOut(false);
    }
  }

  return (
    <SafeAreaView style={common.screen}>
      <ScrollView contentContainerStyle={common.page}>
        <View style={styles.top}>
          <Text style={common.eyebrow}>FIELDNOTES / YOUR JOURNAL</Text>
          <Pressable onPress={logOut} disabled={signingOut} accessibilityRole="button">
            <Text style={styles.signOut}>{signingOut ? 'Signing out...' : 'Sign out'}</Text>
          </Pressable>
        </View>
        <Text style={[common.heading, { marginTop: 24 }]}>The world, noticed.</Text>
        <Text style={[common.body, { marginTop: 8, marginBottom: 22 }]}>
          A home for the good things you find out there.
        </Text>
        <Button title="+  Add a discovery" onPress={() => router.push('/discovery')} />
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your discoveries</Text>
          <Text style={styles.count}>{items.length} {items.length === 1 ? 'ENTRY' : 'ENTRIES'}</Text>
        </View>
        <ErrorMessage message={error} />
        {loading ? <View style={{ height: 140 }}><Loading label="Gathering your notes..." /></View> : null}
        {!loading && !error && items.length === 0 ? (
          <View style={[common.card, styles.empty]}>
            <Text style={styles.emptyIcon}>✳</Text>
            <Text style={styles.emptyTitle}>Nothing here yet.</Text>
            <Text style={[common.body, { textAlign: 'center' }]}>Take a photo, pin your location, and save your first little discovery.</Text>
          </View>
        ) : null}
        {!loading && groupDiscoveries(items).map((group) => (
          <View key={group.label}>
            <Text accessibilityRole="header" style={styles.groupTitle}>{group.label}</Text>
            {group.items.map((item) => {
              const uri = localPhotoUri(user.uid, item.photoName);
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  onPress={() => router.push({ pathname: '/discovery', params: { id: item.id } })}
                  style={[common.card, styles.discovery]}>
                  {uri ? <Image source={{ uri }} style={styles.photo} /> : (
                    <View style={[styles.photo, styles.photoMissing]}><Text style={styles.photoMissingText}>PHOTO ON ORIGINAL DEVICE</Text></View>
                  )}
                  <View style={styles.cardContent}>
                    <Text style={styles.cardDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={common.body} numberOfLines={2}>{item.description || 'A little moment worth remembering.'}</Text>
                    <Text style={styles.coordinates}>{item.latitude.toFixed(4)}°, {item.longitude.toFixed(4)}°  →</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  signOut: { color: colors.green, fontWeight: '700', fontSize: 13 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 36, marginBottom: 16 },
  sectionTitle: { fontWeight: '800', color: colors.ink, fontSize: 19 },
  count: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  groupTitle: { color: colors.green, fontSize: 14, fontWeight: '800', marginBottom: 12 },
  empty: { alignItems: 'center', padding: 32, gap: 10 },
  emptyIcon: { color: colors.green, fontSize: 42 },
  emptyTitle: { color: colors.ink, fontWeight: '800', fontSize: 20 },
  discovery: { overflow: 'hidden', marginBottom: 18 },
  photo: { width: '100%', height: 210, backgroundColor: '#dce6d5' },
  photoMissing: { alignItems: 'center', justifyContent: 'center' },
  photoMissingText: { color: colors.green, fontWeight: '800', fontSize: 11, letterSpacing: 1 },
  cardContent: { padding: 20, gap: 6 },
  cardDate: { fontSize: 11, letterSpacing: 1, fontWeight: '800', color: colors.green },
  cardTitle: { fontSize: 22, fontWeight: '800', color: colors.ink },
  coordinates: { color: colors.green, fontSize: 12, fontWeight: '700', marginTop: 6 },
});
