import { Platform, StyleSheet } from 'react-native';

export const C = { bg: '#FAF6EC', bg2: '#FFFDF6', card: '#FFFDF6', green: '#14532D', blue: '#4A453C', text: '#1C1A17', muted: '#4A453C', line: '#D8D0BC', red: '#A63D22', amber: '#8A5A00', mark: '#F5D90A' };
export const F = { serif: Platform.select({ ios: 'Georgia', default: 'serif' }), mono: Platform.select({ ios: 'Menlo', default: 'monospace' }) };

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { backgroundColor: C.card, borderRadius: 4, padding: 16, gap: 8, borderWidth: 2, borderRightWidth: 5, borderBottomWidth: 5, borderColor: C.text },
  title: { fontSize: 19, fontFamily: F.serif, fontWeight: '700', color: C.text },
  muted: { color: C.muted, fontSize: 13 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  input: { borderWidth: 1.5, borderColor: C.text, borderRadius: 4, padding: 12, backgroundColor: C.bg2, color: C.text },
});
