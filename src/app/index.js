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
          <Text style={common.heading}>Fieldnotes</Text>
          <Pressable onPress={logOut} disabled={signingOut} accessibilityRole="button" style={styles.signOutButton}>
            <Text style={styles.signOut}>{signingOut ? 'Signing out...' : 'Sign out'}</Text>
          </Pressable>
        </View>
        <Button title="Add a discovery" onPress={() => router.push('/discovery')} style={{ marginTop: 24 }} />
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your discoveries</Text>
          <Text style={styles.count}>{items.length} {items.length === 1 ? 'entry' : 'entries'}</Text>
        </View>
        <ErrorMessage message={error} />
        {loading ? <View style={{ height: 140 }}><Loading label="Gathering your notes..." /></View> : null}
        {!loading && !error && items.length === 0 ? (
          <View style={[common.card, styles.empty]}>
            <Text style={styles.emptyTitle}>No discoveries yet</Text>
            <Text style={[common.body, { textAlign: 'center' }]}>Add a photo and location to save your first discovery.</Text>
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
                    <View style={[styles.photo, styles.photoMissing]}><Text style={styles.photoMissingText}>Photo on original device</Text></View>
                  )}
                  <View style={styles.cardContent}>
                    <Text style={styles.cardDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    {item.description ? <Text style={common.body} numberOfLines={2}>{item.description}</Text> : null}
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
  signOutButton: { minHeight: 44, justifyContent: 'center' },
  signOut: { color: colors.green, fontWeight: '700', fontSize: 14 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 28, marginBottom: 16 },
  sectionTitle: { fontWeight: '700', color: colors.ink, fontSize: 20 },
  count: { color: colors.muted, fontSize: 13 },
  groupTitle: { color: colors.ink, fontSize: 16, fontWeight: '700', marginBottom: 10 },
  empty: { alignItems: 'center', padding: 24, gap: 8 },
  emptyTitle: { color: colors.ink, fontWeight: '700', fontSize: 17 },
  discovery: { overflow: 'hidden', marginBottom: 16 },
  photo: { width: '100%', height: 210, backgroundColor: '#dce6d5' },
  photoMissing: { alignItems: 'center', justifyContent: 'center' },
  photoMissingText: { color: colors.green, fontWeight: '700', fontSize: 13 },
  cardContent: { padding: 16, gap: 6 },
  cardDate: { fontSize: 13, color: colors.muted },
  cardTitle: { fontSize: 19, fontWeight: '700', color: colors.ink },
  coordinates: { color: colors.green, fontSize: 12, fontWeight: '700', marginTop: 6 },
});
