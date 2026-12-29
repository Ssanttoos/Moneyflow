import { Fragment, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, Text as RNText, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Line, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { C, F, s } from '../styles/theme';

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

export const Text = ({ style, ...p }) => <RNText {...p} style={[{ color: C.text }, style]} />;

export const ICONS = { Salário: 'cash', Freelance: 'laptop', Investimentos: 'trending-up', Vendas: 'pricetag', Alimentação: 'restaurant', Transporte: 'car', Moradia: 'home', Saúde: 'medkit', Educação: 'school', Lazer: 'game-controller', Assinaturas: 'repeat', Compras: 'bag', Outros: 'ellipsis-horizontal' };

export const monthKey = (offset = 0) => {
  const [y, m] = today().split('-').map(Number);
  const d = new Date(y, m - 1 + offset, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};
export const total = (txs, type, month) =>
  txs.filter((t) => t.type === type && t.date.startsWith(month) && t.date <= today()).reduce((a, t) => a + t.amount, 0);

export const Chips = ({ options, value, onChange }) => (
  <View style={s.wrap}>
    {options.map((o) => (
      <Pressable key={o} onPress={() => onChange(o)} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 4, borderWidth: 1.5, borderColor: C.text, backgroundColor: value === o ? C.mark : C.bg2 }}>
        <Text style={{ fontWeight: '600' }}>{o}</Text>
      </Pressable>
    ))}
  </View>
);

// blocos 3D: a altura é o valor (base zero); toque num mês para ver os números
export function Chart({ txs, hidden }) {
  const [sel, setSel] = useState(5);
  const rows = [-5, -4, -3, -2, -1, 0].map((i) => {
    const m = monthKey(i);
    return { m, inc: total(txs, 'Receita', m), exp: total(txs, 'Despesa', m) };
  });
  const max = Math.max(1, ...rows.flatMap((r) => [r.inc, r.exp]));
  const block = (x, v, [front, top, side]) => {
    const y = 125 - (hidden || !v ? 2 : Math.max(3, (v / max) * 100));
    return [
      [front, `${x},${y} ${x + 14},${y} ${x + 14},125 ${x},125`],
      [top, `${x},${y} ${x + 6},${y - 4} ${x + 20},${y - 4} ${x + 14},${y}`],
      [side, `${x + 14},${y} ${x + 20},${y - 4} ${x + 20},121 ${x + 14},125`],
    ].map(([fill, p]) => <Polygon key={fill} points={p} fill={fill} stroke={C.text} strokeWidth={1} />);
  };
  const r = rows[sel];
  const val = (v) => (hidden ? 'R$ ••••' : money(v));
  return (
    <View style={{ gap: 6 }}>
      <Svg width="100%" height={170} viewBox="0 0 320 148">
        {[25, 75, 125].map((y) => <Line key={y} x1={0} x2={320} y1={y} y2={y} stroke={C.line} />)}
        {rows.map((row, i) => (
          <Fragment key={row.m}>
            {block(4 + i * 53, row.inc, ['#2E7D4F', '#5BA877', '#14532D'])}
            {block(27 + i * 53, row.exp, ['#D96C4A', '#EC9A7E', '#A63D22'])}
            <SvgText x={28 + i * 53} y={142} fontSize={11} fill={C.text} textAnchor="middle" fontWeight={i === sel ? 'bold' : 'normal'}>{row.m.slice(5)}</SvgText>
            <Rect x={i * 53} y={0} width={53} height={148} fill="transparent" onPress={() => setSel(i)} />
          </Fragment>
        ))}
      </Svg>
      <Text style={{ fontFamily: F.mono, fontSize: 12 }}>{r.m.split('-').reverse().join('/')}: entrou {val(r.inc)}, saiu {val(r.exp)}, sobrou {val(r.inc - r.exp)}</Text>
      <Text style={s.muted}>Verde: receitas. Terracota: despesas.</Text>
    </View>
  );
}

// etiqueta carimbada: afunda na sombra ao tocar
export const Button = ({ label, onPress, color = C.green }) => {
  const solid = color === C.green;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ backgroundColor: solid ? C.green : C.bg2, minHeight: 52, justifyContent: 'center', alignItems: 'center', borderRadius: 4, borderWidth: 2, borderColor: C.text, borderRightWidth: pressed ? 2 : 5, borderBottomWidth: pressed ? 2 : 5, transform: [{ translateX: pressed ? 3 : 0 }, { translateY: pressed ? 3 : 0 }] })}>
      <Text style={{ color: solid ? C.bg : color, fontWeight: '700', fontSize: 16 }}>{label}</Text>
    </Pressable>
  );
};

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
                <Chips options={f.options} value={v[f.key]} onChange={(x) => set(f.key, x)} />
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
