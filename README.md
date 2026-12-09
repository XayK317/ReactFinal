# Fieldnotes

A tiny journal for cool things you find outside. Take a photo, pin where you found it, and save the story. Optionally label discoveries as Travel, Nature, Landmarks, or Scavenger hunts to group their cards. You can edit or delete your discoveries whenever you want.

## Get it running

1. Install Node.js and [Expo Go](https://expo.dev/go) on your phone.
2. Create a [Firebase project](https://console.firebase.google.com/). Add a **web app** and copy its config.
3. In Firebase Authentication, enable the **Email/Password** sign-in provider. Create a Cloud Firestore database.
4. In Firestore's **Rules** tab, paste and publish the contents of `firestore.rules`. These rules keep each user's entries private.
   If you already set up Firestore before categories were added, publish the updated rules before saving categories.
5. Copy `.env.example` to `.env` and fill in the four values from your Firebase web app config.
6. Run:

   ```sh
   npm install
   npx expo start
   ```

   Scan the QR code with Expo Go on Android or the Camera app on iOS. Restart Expo after changing `.env`.

Sign up, allow camera and location access, and start collecting stuff. If you deny permission, you can retry or open your device settings from the app.

## A heads-up about photos

Firestore stores the notes, coordinates, and a photo reference. The actual photo stays in this app's private storage on the phone where it was taken; it doesn't sync to other devices and can be lost if the app is uninstalled or its data is cleared. On another device you'll see the entry but not its photo. Camera capture is intended for iOS and Android, not the web preview.

Firebase config values are included in the client app and aren't secrets. Security comes from Firebase Authentication and the published Firestore rules, not from hiding those values. Don't put passwords or service-account keys in `.env`.

Handy checks: `npm run lint` and `npx expo install --check`.

[Open this project's Firestore database](https://console.firebase.google.com/project/reactfinal-565b0/firestore/databases/-default-/data)
