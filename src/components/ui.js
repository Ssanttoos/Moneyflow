import { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C, s } from '../styles/theme';

// valores em centavos para evitar erro de arredondamento
export const money = (c) => (c < 0 ? '-' : '') + 'R$ ' + (Math.abs(c) / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const toCents = (v) => Math.round(Number(String(v).replace(/\./g, '').replace(',', '.')) * 100);
export const fromCents = (c) => (c / 100).toFixed(2).replace('.', ',');
export const showDate = (iso) => iso.split('-').reverse().join('/');
export const toISO = (br) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(br || '');
  if (!m) return null;
  const d = new Date(+m[3], +m[2] - 1, +m[1]);
  return d.getDate() === +m[1] && d.getMonth() === +m[2] - 1 ? `${m[3]}-${m[2]}-${m[1]}` : null;
};
export const today = () => {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export const Button = ({ label, onPress, color = C.green }) => (
  <Pressable onPress={onPress} style={{ backgroundColor: color, borderRadius: 12, padding: 12, alignItems: 'center' }}>
    <Text style={{ color: C.white, fontWeight: '600' }}>{label}</Text>
  </Pressable>
);

export const confirmDelete = (onYes) =>
  Alert.alert('Excluir?', 'Essa ação não pode ser desfeita.', [
    { text: 'Cancelar' },
    { text: 'Excluir', style: 'destructive', onPress: onYes },
  ]);

export function FormModal({ title, fields, initial, onClose, onSave }) {
  const [v, setV] = useState(initial);
  const set = (k, x) => setV((old) => ({ ...old, [k]: x }));
  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={s.screen}>
        <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
          <Text style={s.title}>{title}</Text>
          {fields.map((f) => (
            <View key={f.key} style={{ gap: 4 }}>
              <Text style={s.muted}>{f.label}</Text>
              {f.options ? (
                <View style={s.wrap}>
                  {f.options.map((o) => (
                    <Pressable key={o} onPress={() => set(f.key, o)} style={{ padding: 8, borderRadius: 20, backgroundColor: v[f.key] === o ? C.dark : C.line }}>
                      <Text style={{ color: v[f.key] === o ? C.white : C.dark }}>{o}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : (
                <TextInput style={s.input} value={v[f.key]} onChangeText={(x) => set(f.key, x)} keyboardType={f.numeric ? 'numbers-and-punctuation' : 'default'} />
              )}
            </View>
          ))}
          <Button label="Salvar" onPress={() => onSave(v)} />
          <Button label="Cancelar" color={C.muted} onPress={onClose} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
