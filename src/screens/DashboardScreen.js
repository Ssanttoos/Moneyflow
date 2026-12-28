import { ScrollView, Text, View } from 'react-native';
import { useFinance } from '../hooks/useFinance';
import { money, showDate, today } from '../components/ui';
import { C, s } from '../styles/theme';

const sum = (list, type) => list.filter((t) => t.type === type).reduce((a, t) => a + t.amount, 0);

const Bar = ({ label, value, max, color }) => (
  <View>
    <View style={s.row}><Text style={s.muted}>{label}</Text><Text>{money(value)}</Text></View>
    <View style={{ height: 8, borderRadius: 4, backgroundColor: color, width: `${max ? (value / max) * 100 : 0}%` }} />
  </View>
);

export default function DashboardScreen() {
  const { txs, debts } = useFinance();
  const past = txs.filter((t) => t.date <= today());
  const month = past.filter((t) => t.date.startsWith(today().slice(0, 7)));
  const inc = sum(month, 'Receita');
  const exp = sum(month, 'Despesa');

  const cats = {};
  month.filter((t) => t.type === 'Despesa').forEach((t) => (cats[t.category] = (cats[t.category] || 0) + t.amount));

  const months = {};
  past.forEach((t) => (months[t.date.slice(0, 7)] ||= []).push(t));

  const due = debts.filter((d) => d.left > 0).sort((a, b) => a.due.localeCompare(b.due));

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <View style={[s.card, { backgroundColor: C.dark }]}>
        <Text style={{ color: C.line }}>Saldo disponível</Text>
        <Text style={{ color: C.white, fontSize: 32, fontWeight: '700' }}>{money(sum(past, 'Receita') - sum(past, 'Despesa'))}</Text>
      </View>
      <View style={s.card}>
        <Text style={s.title}>Este mês</Text>
        <Bar label="Receitas" value={inc} max={Math.max(inc, exp)} color={C.green} />
        <Bar label="Despesas" value={exp} max={Math.max(inc, exp)} color={C.red} />
        <Text>Restante: {money(inc - exp)}</Text>
        <Text>Dívidas pendentes: {money(due.reduce((a, d) => a + d.left, 0))}</Text>
      </View>
      <View style={s.card}>
        <Text style={s.title}>Despesas por categoria</Text>
        {Object.entries(cats).map(([k, v]) => <Bar key={k} label={k} value={v} max={exp} color={C.green} />)}
        {!exp && <Text style={s.muted}>Nenhuma despesa neste mês.</Text>}
      </View>
      <View style={s.card}>
        <Text style={s.title}>Evolução mensal (resultado)</Text>
        {Object.keys(months).sort().slice(-6).map((m) => {
          const r = sum(months[m], 'Receita') - sum(months[m], 'Despesa');
          return <View key={m} style={s.row}><Text>{m.split('-').reverse().join('/')}</Text><Text style={{ color: r < 0 ? C.red : C.green }}>{money(r)}</Text></View>;
        })}
        {!past.length && <Text style={s.muted}>Cadastre uma movimentação para começar.</Text>}
      </View>
      <View style={s.card}>
        <Text style={s.title}>Próximas contas</Text>
        {due.slice(0, 3).map((d) => <Text key={d.id} style={{ color: d.due < today() ? C.red : C.dark }}>{showDate(d.due)}: {d.name}, {money(d.left)}</Text>)}
        {!due.length && <Text style={s.muted}>Nada pendente.</Text>}
      </View>
      <View style={s.card}>
        <Text style={s.title}>Últimas movimentações</Text>
        {[...past].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map((t) => (
          <View key={t.id} style={s.row}><Text>{t.description}</Text><Text>{t.type === 'Receita' ? '+' : '-'} {money(t.amount)}</Text></View>
        ))}
      </View>
    </ScrollView>
  );
}
