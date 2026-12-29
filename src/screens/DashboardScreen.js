import { Pressable, ScrollView, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFinance } from '../hooks/useFinance';
import { Text, Button, Chart, money, showDate, today, monthKey, total } from '../components/ui';
import { C, F, s } from '../styles/theme';

export default function DashboardScreen({ navigation }) {
  const { txs, debts, settings, saveSettings } = useFinance();
  const show = (v) => (settings.hide ? 'R$ ••••' : money(v));
  const past = txs.filter((t) => t.date <= today());
  const balance = past.reduce((a, t) => a + (t.type === 'Receita' ? t.amount : -t.amount), 0);
  const due = debts.filter((d) => d.left > 0).sort((a, b) => a.due.localeCompare(b.due));
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';
  const add = (type) => navigation.navigate('Movimentações', { add: type });

  const summary = (label, type, color, icon) => {
    const now = total(txs, type, monthKey());
    const before = total(txs, type, monthKey(-1));
    const diff = before ? Math.round(((now - before) / before) * 100) : null;
    return (
      <View style={[s.card, { flex: 1 }]}>
        <Ionicons name={icon} size={20} color={color} />
        <Text style={s.muted}>{label} no mês</Text>
        <Text style={{ color, fontSize: 18, fontWeight: '700' }} numberOfLines={1} adjustsFontSizeToFit>{show(now)}</Text>
        <Text style={s.muted}>{diff === null ? 'Sem base anterior' : `${diff > 0 ? '▲' : diff < 0 ? '▼' : ''} ${Math.abs(diff)}% vs. mês anterior`}</Text>
      </View>
    );
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <Text style={[s.muted, { fontFamily: F.mono }]}>SEU CADERNO · {monthKey().split('-').reverse().join('/')}</Text>
      <Text style={[s.title, { fontSize: 28 }]}>{hello}{settings.name ? `, ${settings.name}` : ''}</Text>
      <View style={[s.card, { padding: 20 }]}>
        <View style={s.row}>
          <Text style={s.muted}>Saldo total</Text>
          <Pressable hitSlop={12} onPress={() => saveSettings({ hide: !settings.hide })} accessibilityLabel={settings.hide ? 'Mostrar valores' : 'Ocultar valores'}>
            <Ionicons name={settings.hide ? 'eye-off' : 'eye'} size={22} color={C.blue} />
          </Pressable>
        </View>
        <Text style={{ fontSize: 38, fontFamily: F.serif, fontWeight: '700', borderBottomWidth: 4, borderColor: C.text, color: balance < 0 ? C.red : C.green }} numberOfLines={1} adjustsFontSizeToFit>{show(balance)}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {summary('Receitas', 'Receita', C.green, 'arrow-up-circle')}
        {summary('Despesas', 'Despesa', C.red, 'arrow-down-circle')}
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}><Button label="+ Receita" onPress={() => add('Receita')} /></View>
        <View style={{ flex: 1 }}><Button label="− Despesa" color={C.red} onPress={() => add('Despesa')} /></View>
      </View>
      <View style={s.card}>
        <Text style={s.title}>Fluxo financeiro</Text>
        <Chart txs={txs} hidden={settings.hide} />
      </View>
      <View style={s.card}>
        <Text style={s.title}>Próximas contas</Text>
        <Text style={s.muted}>Dívidas pendentes: {show(due.reduce((a, d) => a + d.left, 0))}</Text>
        {due.slice(0, 3).map((d) => <Text key={d.id} style={{ color: d.due < today() ? C.red : C.text }}>☐ {showDate(d.due)}: {d.name}, {show(d.left)}</Text>)}
      </View>
      <View style={s.card}>
        <Text style={s.title}>Últimas movimentações</Text>
        {[...past].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map((t) => (
          <View key={t.id} style={s.row}>
            <Text style={{ flex: 1 }} numberOfLines={1}>{t.description}</Text>
            <Text style={{ color: t.type === 'Receita' ? C.green : C.red }}>{t.type === 'Receita' ? '+' : '-'} {show(t.amount)}</Text>
          </View>
        ))}
        {!past.length && <Text style={s.muted}>Cadastre uma movimentação para começar.</Text>}
      </View>
    </ScrollView>
  );
}
