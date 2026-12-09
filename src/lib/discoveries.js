import { collection, deleteDoc, doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from './firebase';

function discoveriesFor(userId) {
  return collection(db, 'users', userId, 'discoveries');
}

export function subscribeToDiscoveries(userId, onChange, onError) {
  return onSnapshot(discoveriesFor(userId), (snapshot) => {
    const items = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    items.sort((a, b) => b.createdAt - a.createdAt);
    onChange(items);
  }, onError);
}

export async function getDiscovery(userId, id) {
  const snapshot = await getDoc(doc(discoveriesFor(userId), id));
  if (!snapshot.exists()) {
    throw new Error('This discovery no longer exists.');
  }
  return { id: snapshot.id, ...snapshot.data() };
}

export function newDiscoveryId(userId) {
  return doc(discoveriesFor(userId)).id;
}

export function saveDiscovery(userId, id, discovery) {
  return setDoc(doc(discoveriesFor(userId), id), discovery);
}

export function deleteDiscovery(userId, id) {
  return deleteDoc(doc(discoveriesFor(userId), id));
}
