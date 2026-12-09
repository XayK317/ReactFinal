import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export const colors = {
  ink: '#202b26',
  muted: '#5e6b64',
  paper: '#ffffff',
  white: '#ffffff',
  green: '#315f4c',
  lime: '#d8e6ab',
  border: '#d9e0db',
  red: '#a44a3f',
};

export function Button({ title, onPress, loading, disabled, secondary, danger, style }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondary,
        danger && styles.danger,
        (disabled || loading || pressed) && styles.dimmed,
        style,
      ]}>
      {loading ? <ActivityIndicator color={secondary ? colors.green : colors.white} /> : (
        <Text style={[styles.buttonText, secondary && styles.secondaryText]}>{title}</Text>
      )}
    </Pressable>
  );
}

export function Field({ label, ...props }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor="#a1aba2"
        {...props}
        style={[styles.input, props.multiline && styles.multiline, props.style]}
      />
    </View>
  );
}

export function ErrorMessage({ message }) {
  return message ? <Text accessibilityRole="alert" style={styles.error}>{message}</Text> : null;
}

export function Loading({ label = 'Just a moment...' }) {
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" color={colors.green} />
      <Text style={styles.loadingText}>{label}</Text>
    </View>
  );
}

export const common = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  page: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 48 },
  eyebrow: { color: colors.green, fontSize: 12, fontWeight: '700' },
  heading: { color: colors.ink, fontSize: 28, fontWeight: '700' },
  body: { color: colors.muted, fontSize: 15, lineHeight: 23 },
  card: { backgroundColor: colors.white, borderRadius: 10, borderWidth: 1, borderColor: colors.border },
});

const styles = StyleSheet.create({
  button: { minHeight: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.green, paddingHorizontal: 16 },
  secondary: { backgroundColor: '#edf2ee' },
  danger: { backgroundColor: colors.red },
  dimmed: { opacity: 0.65 },
  buttonText: { color: colors.white, fontSize: 15, fontWeight: '700' },
  secondaryText: { color: colors.green },
  field: { marginBottom: 18 },
  label: { color: colors.ink, fontSize: 14, fontWeight: '700', marginBottom: 8 },
  input: { minHeight: 48, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, borderRadius: 8, paddingHorizontal: 14, color: colors.ink, fontSize: 16 },
  multiline: { minHeight: 100, paddingTop: 12, textAlignVertical: 'top' },
  error: { color: colors.red, fontSize: 14, lineHeight: 21, marginBottom: 14 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: colors.paper },
  loadingText: { color: colors.muted },
});
