import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Image, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, colors, common, ErrorMessage, Field, Loading } from '../components/ui';
import { categories } from '../lib/categories';
import { deleteDiscovery, getDiscovery, newDiscoveryId, saveDiscovery } from '../lib/discoveries';
import { deleteLocalPhoto, localPhotoUri, saveLocalPhoto } from '../lib/photos';
import { useSession } from '../lib/session';

export default function DiscoveryScreen() {
  const { id } = useLocalSearchParams();
  const { user } = useSession();
  const camera = useRef(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState(null);
  const [photoName, setPhotoName] = useState('');
  const [capturedUri, setCapturedUri] = useState('');
  const [createdAt, setCreatedAt] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [settingsHint, setSettingsHint] = useState(false);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  useEffect(() => {
    if (!id) return undefined;
    let active = true;
    getDiscovery(user.uid, id).then((item) => {
      if (!active) return;
      setTitle(item.title);
      setDescription(item.description);
      setCategory(item.category || '');
      setLocation({ latitude: item.latitude, longitude: item.longitude });
      setPhotoName(item.photoName);
      setCreatedAt(item.createdAt);
    }).catch((cause) => {
      if (active) setLoadError(cause.message);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [id, user.uid]);

  async function openCamera() {
    setError('');
    setSettingsHint(false);
    if (Platform.OS === 'web') {
      setError('Photos are stored on your phone. Open Fieldnotes on an iOS or Android device to take a photo.');
      return;
    }
    try {
      const result = permission?.granted ? permission : await requestPermission();
      if (!result.granted) {
        setSettingsHint(!result.canAskAgain);
        setError('Camera permission is needed to photograph a discovery.');
        return;
      }
      setCameraReady(false);
      setCameraOpen(true);
    } catch (cause) {
      setError(`Could not open the camera: ${cause.message}`);
    }
  }

  async function capture() {
    if (!camera.current || !cameraReady || busy) return;
    setBusy('photo');
    try {
      const picture = await camera.current.takePictureAsync({ quality: 0.8 });
      if (!picture?.uri) throw new Error('No photo was returned. Please try again.');
      setCapturedUri(picture.uri);
      setCameraOpen(false);
    } catch (cause) {
      setError(`Could not take photo: ${cause.message}`);
    } finally {
      setBusy('');
    }
  }

  async function locate() {
    setError('');
    setSettingsHint(false);
    setBusy('location');
    try {
      const result = await Location.requestForegroundPermissionsAsync();
      if (!result.granted) {
        setSettingsHint(!result.canAskAgain);
        throw new Error('Location permission is needed to pin your discovery.');
      }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLocation({ latitude: position.coords.latitude, longitude: position.coords.longitude });
    } catch (cause) {
      setError(`Could not get location: ${cause.message}`);
    } finally {
      setBusy('');
    }
  }

  async function save() {
    if (!title.trim() || !location || (!photoName && !capturedUri)) {
      setError('Add a title, take a photo, and pin your location before saving.');
      return;
    }
    setError('');
    setBusy('save');
    const discoveryId = id || newDiscoveryId(user.uid);
    const nextPhotoName = capturedUri ? `${discoveryId}_${Date.now()}.jpg` : photoName;
    let copied = false;
    try {
      if (capturedUri) {
        await saveLocalPhoto(user.uid, capturedUri, nextPhotoName);
        copied = true;
      }
      await saveDiscovery(user.uid, discoveryId, {
        title: title.trim(),
        description: description.trim(),
        category,
        latitude: location.latitude,
        longitude: location.longitude,
        photoName: nextPhotoName,
        createdAt: createdAt || Date.now(),
      }, !id);
    } catch (cause) {
      let cleanupError = '';
      if (copied) {
        try {
          deleteLocalPhoto(user.uid, nextPhotoName);
        } catch (cleanupCause) {
          cleanupError = ` The temporary local photo could not be removed: ${cleanupCause.message}`;
        }
      }
      setError(`Could not save your discovery: ${cause.message}.${cleanupError}`);
      setBusy('');
      return;
    }
    if (capturedUri && photoName) {
      try {
        deleteLocalPhoto(user.uid, photoName);
      } catch (cause) {
        Alert.alert('Saved, but cleanup failed', `The old local photo could not be removed: ${cause.message}`);
      }
    }
    goBack();
  }

  function confirmDelete() {
    Alert.alert('Delete this discovery?', 'This removes the journal entry and its photo on this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: remove },
    ]);
  }

  async function remove() {
    setBusy('delete');
    setError('');
    try {
      await deleteDiscovery(user.uid, id);
    } catch (cause) {
      setError(`Could not delete the discovery: ${cause.message}`);
      setBusy('');
      return;
    }
    try {
      deleteLocalPhoto(user.uid, photoName);
    } catch (cause) {
      Alert.alert('Entry deleted', `The local photo could not be removed: ${cause.message}`);
    }
    goBack();
  }

  if (loading) return <Loading label="Finding your note..." />;
  if (loadError) {
    return <SafeAreaView style={common.screen}><View style={common.page}><ErrorMessage message={loadError} /><Button title="Go back" onPress={goBack} /></View></SafeAreaView>;
  }
  if (cameraOpen) {
    return (
      <SafeAreaView style={styles.cameraScreen}>
        <CameraView ref={camera} style={styles.camera} facing="back" onCameraReady={() => setCameraReady(true)} onMountError={(cause) => { setCameraOpen(false); setError(`Could not open the camera: ${cause.message}`); }} />
        <View style={styles.cameraControls}>
          <Button title="Cancel" secondary onPress={() => setCameraOpen(false)} disabled={Boolean(busy)} style={{ flex: 1 }} />
          <Button title="Take photo" onPress={capture} loading={busy === 'photo'} disabled={!cameraReady} style={{ flex: 1 }} />
        </View>
        <ErrorMessage message={error} />
      </SafeAreaView>
    );
  }

  const imageUri = capturedUri || localPhotoUri(user.uid, photoName);
  return (
    <SafeAreaView style={common.screen}>
      <ScrollView contentContainerStyle={common.page} keyboardShouldPersistTaps="handled">
        <Pressable onPress={goBack} disabled={Boolean(busy)}><Text style={styles.back}>←  YOUR JOURNAL</Text></Pressable>
        <Text style={[common.eyebrow, { marginTop: 30 }]}>{id ? 'A MOMENT YOU KEPT' : 'A NEW LITTLE FIND'}</Text>
        <Text style={[common.heading, { marginTop: 8 }]}>{id ? 'Your discovery' : 'Make a note.'}</Text>
        <Text style={[common.body, { marginTop: 8, marginBottom: 24 }]}>Give this moment a place in your journal.</Text>
        <View style={styles.imageBox}>
          {imageUri ? <Image source={{ uri: imageUri }} style={styles.image} /> : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.imageSymbol}>✳</Text>
              <Text style={styles.imageText}>{photoName ? 'Photo available on the device where it was taken.' : 'A photo makes it yours.'}</Text>
            </View>
          )}
        </View>
        <Button title={imageUri || photoName ? 'Retake photo' : 'Open camera'} onPress={openCamera} secondary disabled={Boolean(busy)} style={{ marginTop: 12, marginBottom: 25 }} />
        <Field label="TITLE" value={title} onChangeText={setTitle} placeholder="What did you find?" maxLength={120} />
        <Field label="THE STORY" value={description} onChangeText={setDescription} placeholder="A few details to remember it by..." multiline maxLength={2000} />
        <View style={styles.categoryField}>
          <Text style={styles.categoryLabel}>CATEGORY (OPTIONAL)</Text>
          <View style={styles.categoryOptions}>
            {[{ value: '', label: 'None' }, ...categories].map((option) => (
              <Pressable
                key={option.label}
                accessibilityRole="radio"
                accessibilityState={{ checked: category === option.value, disabled: Boolean(busy) }}
                disabled={Boolean(busy)}
                onPress={() => setCategory(option.value)}
                style={[styles.categoryOption, category === option.value && styles.categorySelected]}>
                <Text style={[styles.categoryText, category === option.value && styles.categorySelectedText]}>{option.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View style={[common.card, styles.locationCard]}>
          <Text style={styles.locationTitle}>LOCATION</Text>
          <Text style={[common.body, { marginVertical: 8 }]}>
            {location ? `${location.latitude.toFixed(6)}°, ${location.longitude.toFixed(6)}°` : 'No coordinates pinned yet.'}
          </Text>
          <Button title={location ? 'Update location' : 'Pin current location'} onPress={locate} secondary loading={busy === 'location'} disabled={Boolean(busy)} />
        </View>
        <ErrorMessage message={error} />
        {settingsHint ? <Button title="Open device settings" secondary onPress={() => Linking.openSettings().catch((cause) => setError(`Could not open settings: ${cause.message}`))} style={{ marginBottom: 14 }} /> : null}
        <Button title={id ? 'Save changes' : 'Save discovery'} onPress={save} loading={busy === 'save'} disabled={Boolean(busy)} />
        {id ? <Button title="Delete discovery" onPress={confirmDelete} danger loading={busy === 'delete'} disabled={Boolean(busy)} style={{ marginTop: 12 }} /> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  back: { color: colors.green, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  imageBox: { borderRadius: 20, overflow: 'hidden', backgroundColor: '#dce6d5' },
  image: { width: '100%', height: 240 },
  imagePlaceholder: { height: 200, alignItems: 'center', justifyContent: 'center', padding: 24 },
  imageSymbol: { fontSize: 42, color: colors.green },
  imageText: { color: colors.green, textAlign: 'center', marginTop: 8 },
  categoryField: { marginBottom: 18 },
  categoryLabel: { color: colors.ink, fontWeight: '800', fontSize: 12, letterSpacing: 0.5, marginBottom: 8 },
  categoryOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryOption: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 15, borderRadius: 14, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white },
  categorySelected: { backgroundColor: colors.green, borderColor: colors.green },
  categoryText: { color: colors.green, fontWeight: '700', fontSize: 14 },
  categorySelectedText: { color: colors.white },
  locationCard: { padding: 18, marginBottom: 18 },
  locationTitle: { color: colors.ink, fontWeight: '800', fontSize: 12, letterSpacing: 1 },
  cameraScreen: { flex: 1, backgroundColor: '#14241d' },
  camera: { flex: 1 },
  cameraControls: { flexDirection: 'row', gap: 12, padding: 20 },
});
