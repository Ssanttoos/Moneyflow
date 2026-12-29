import { useState } from 'react';
import { Alert, FlatList, View } from 'react-native';
import { useFinance } from '../hooks/useFinance';
import { Text, Button, FormModal, confirmDelete, money, fromCents, toCents, toISO, showDate, today } from '../components/ui';
import { C, s } from '../styles/theme';

// média do que sobra por mês: até 3 meses anteriores com registros.
// Sem histórico, usa o mês atual. Pagamentos de dívida ficam de fora,
// porque o saldo das dívidas é descontado separadamente.
function monthlySavings(txs) {
  const current = today().slice(0, 7);
  const months = {};
  txs.filter((t) => t.date <= today() && !t.debtId).forEach((t) => {
    const m = t.date.slice(0, 7);
    months[m] = (months[m] || 0) + (t.type === 'Receita' ? t.amount : -t.amount);
  });
  const previous = Object.keys(months).filter((m) => m < current).sort().slice(-3);
  const used = previous.length ? previous : months[current] !== undefined ? [current] : [];
  const avg = used.length ? Math.round(used.reduce((a, m) => a + months[m], 0) / used.length) : 0;
  return { avg, count: used.length, partial: !previous.length };
}

// meses completos entre hoje e o prazo (no mínimo 1)
function monthsUntil(iso) {
  const [y1, m1, d1] = today().split('-').map(Number);
  const [y2, m2, d2] = iso.split('-').map(Number);
  return Math.max((y2 - y1) * 12 + m2 - m1 - (d2 < d1 ? 1 : 0), 1);
}

function monthAhead(n) {
  const [y, m] = today().split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

const plural = (n) => `${n} ${n === 1 ? 'mês' : 'meses'}`;

function analyze(goal, need, avg) {
  if (goal.saved >= goal.target) return { color: C.green, lines: ['Meta alcançada!'] };
  const n = avg > 0 ? Math.ceil(need / avg) : null;
  const estimate = n ? `No ritmo atual: cerca de ${plural(n)} (${monthAhead(n)}).` : 'No ritmo atual não sobra dinheiro para esta meta.';
  if (!goal.deadline) return { color: n ? C.green : C.red, lines: [estimate] };
  if (goal.deadline < today()) return { color: C.red, lines: ['Prazo vencido. Edite a data.', estimate] };
  const available = monthsUntil(goal.deadline);
  const required = money(Math.ceil(need / available));
  const ok = n !== null && n <= available;
  return {
    color: ok ? C.green : C.amber,
    lines: [ok ? 'Possível dentro do prazo.' : 'Difícil de alcançar no prazo.', estimate, `Para cumprir o prazo: ${required} por mês.`],
  };
}

export default function MetasScreen() {
  const { txs, debts, goals, upsert, remove } = useFinance();
  const [form, setForm] = useState(null);
  const { avg, count, partial } = monthlySavings(txs);
  const owed = debts.reduce((a, d) => a + d.left, 0);

  // as metas dividem o mesmo dinheiro: a de prazo mais próximo é atendida primeiro
  let queue = owed;
  const items = [...goals]
    .sort((a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999'))
    .map((g) => {
      queue += Math.max(g.target - g.saved, 0);
      return { ...g, result: analyze(g, queue, avg) };
    });

  const open = (g) => {
    if (!g) return setForm({ name: '', target: '', saved: '0', deadline: '' });
    const { result, ...v } = g;
    setForm({ ...v, target: fromCents(v.target), saved: fromCents(v.saved), deadline: v.deadline ? showDate(v.deadline) : '' });
  };

  function submit(v) {
    const target = toCents(v.target);
    const saved = toCents(v.saved || 0);
    const deadline = v.deadline.trim() ? toISO(v.deadline.trim()) : '';
    if (!v.name.trim() || !(target > 0) || !(saved >= 0) || deadline === null)
      return Alert.alert('Erro', 'Confira nome, valores e data (DD/MM/AAAA).');
    upsert('goals', { ...v, target, saved, deadline });
    setForm(null);
  }

  return (
    <View style={s.screen}>
      <FlatList
        contentContainerStyle={s.content}
        data={items}
        keyExtractor={(g) => g.id}
        ListHeaderComponent={<View style={{ gap: 12 }}>
          <View style={s.card}>
            <Text style={{ color: C.muted }}>Sobra média por mês</Text>
            <Text style={{ color: C.green, fontSize: 28, fontWeight: '700' }}>{money(avg)}</Text>
            <Text style={{ color: C.muted, fontSize: 13 }}>
              {!count ? 'Cadastre receitas e despesas para calcular.' : partial ? 'Estimativa inicial, baseada só no mês atual.' : `Média de ${plural(count)} com registros.`}
            </Text>
            {owed > 0 && <Text style={{ color: C.muted, fontSize: 13 }}>Antes das metas, considera {money(owed)} em dívidas a pagar.</Text>}
          </View>
          <Button label="Criar meta" onPress={() => open()} />
        </View>}
        ListEmptyComponent={<Text style={s.muted}>Nenhuma meta ainda. Crie uma, com ou sem prazo.</Text>}
        renderItem={({ item: g }) => (
          <View style={[s.card, { borderLeftWidth: 5, borderLeftColor: g.result.color }]}>
            <Text style={s.title}>{g.name}</Text>
            <Text style={s.muted}>{g.deadline ? `Prazo: ${showDate(g.deadline)}` : 'Sem prazo'}</Text>
            <Text>{money(g.saved)} de {money(g.target)}</Text>
            <View style={{ flexDirection: 'row', gap: 3 }}>
              {Array.from({ length: 10 }, (_, i) => <View key={i} style={{ flex: 1, height: 20, borderWidth: 1.5, borderColor: C.text, backgroundColor: i < Math.floor((g.saved / g.target) * 10) ? C.mark : C.bg }} />)}
            </View>
            <Text style={s.muted}>{Math.min(Math.floor((g.saved / g.target) * 100), 100)}% guardado</Text>
            {g.result.lines.map((l) => <Text key={l}>{l}</Text>)}
            <View style={s.row}>
              <Text style={{ color: C.green }} onPress={() => open(g)}>Editar</Text>
              <Text style={{ color: C.red }} onPress={() => confirmDelete(() => remove('goals', g.id))}>Excluir</Text>
            </View>
          </View>
        )}
      />
      {form && <FormModal title="Meta" initial={form} onClose={() => setForm(null)} onSave={submit} fields={[
        { key: 'name', label: 'Nome (ex.: viagem, reserva)' },
        { key: 'target', label: 'Valor da meta (R$)', numeric: true },
        { key: 'saved', label: 'Já guardado (R$)', numeric: true },
        { key: 'deadline', label: 'Prazo DD/MM/AAAA (opcional)', numeric: true },
      ]} />}
    </View>
  );
}
