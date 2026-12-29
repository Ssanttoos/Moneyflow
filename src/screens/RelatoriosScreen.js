import { ScrollView, View } from 'react-native';
import { useFinance } from '../hooks/useFinance';
import { Text, Chart, money, today, monthKey, total } from '../components/ui';
import { C, s } from '../styles/theme';

export default function RelatoriosScreen() {
  const { txs, settings } = useFinance();
  const show = (v) => (settings.hide ? 'R$ ••••' : money(v));
  const month = monthKey();
  const inc = total(txs, 'Receita', month);
  const exp = total(txs, 'Despesa', month);
  const result = (m) => total(txs, 'Receita', m) - total(txs, 'Despesa', m);

  const cats = {};
  txs.filter((t) => t.type === 'Despesa' && t.date.startsWith(month) && t.date <= today())
    .forEach((t) => (cats[t.category] = (cats[t.category] || 0) + t.amount));

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <View style={s.card}>
        <Text style={s.title}>Resumo do mês</Text>
        <Text>Receitas: {show(inc)}</Text>
        <Text>Despesas: {show(exp)}</Text>
        <Text style={{ color: inc < exp ? C.red : C.green }}>Resultado: {show(inc - exp)}</Text>
        <Text style={s.muted}>{inc ? `Taxa de economia: ${Math.round(((inc - exp) / inc) * 100)}%` : 'Sem receitas neste mês.'}</Text>
      </View>
      <View style={s.card}>
        <Text style={s.title}>Receitas x despesas</Text>
        <Chart txs={txs} hidden={settings.hide} />
      </View>
      <View style={s.card}>
        <Text style={s.title}>Gastos por categoria</Text>
        {Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([k, v]) => (
          <View key={k} style={{ gap: 4 }}>
            <View style={s.row}><Text>{k}</Text><Text>{show(v)} ({Math.round((v / exp) * 100)}%)</Text></View>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: C.blue, width: `${(v / exp) * 100}%` }} />
          </View>
        ))}
        {!exp && <Text style={s.muted}>Nenhuma despesa neste mês.</Text>}
      </View>
      <View style={s.card}>
        <Text style={s.title}>Comparação entre meses</Text>
        {[0, -1, -2, -3, -4, -5].map((i) => {
          const m = monthKey(i);
          const r = result(m);
          return <View key={m} style={s.row}><Text>{m.split('-').reverse().join('/')}</Text><Text style={{ color: r < 0 ? C.red : C.green }}>{show(r)}</Text></View>;
        })}
      </View>
    </ScrollView>
  );
}
