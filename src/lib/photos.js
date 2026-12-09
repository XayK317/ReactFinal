import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

function photoDirectory(userId) {
  return new Directory(Paths.document, 'fieldnotes', userId);
}

export function localPhotoUri(userId, photoName) {
  if (Platform.OS === 'web' || !photoName) return null;
  const photo = new File(photoDirectory(userId), photoName);
  return photo.exists ? photo.uri : null;
}

export async function saveLocalPhoto(userId, sourceUri, photoName) {
  const directory = photoDirectory(userId);
  directory.create({ intermediates: true, idempotent: true });
  const destination = new File(directory, photoName);
  await new File(sourceUri).copy(destination);
}

export function deleteLocalPhoto(userId, photoName) {
  if (!photoName || Platform.OS === 'web') return;
  const photo = new File(photoDirectory(userId), photoName);
  if (photo.exists) photo.delete();
}
