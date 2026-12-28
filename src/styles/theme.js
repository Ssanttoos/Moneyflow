import { StyleSheet } from 'react-native';

export const C = { dark: '#183D32', green: '#23845D', bg: '#F5F7F6', white: '#fff', muted: '#6B7772', line: '#E1E7E4', red: '#B83B3B', amber: '#A86B00' };

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { backgroundColor: C.white, borderRadius: 16, padding: 16, gap: 6 },
  title: { fontSize: 17, fontWeight: '700', color: C.dark },
  muted: { color: C.muted, fontSize: 13 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 12, backgroundColor: C.white },
});
