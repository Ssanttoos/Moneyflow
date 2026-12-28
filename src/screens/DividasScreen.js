import { useState } from 'react';
import { Alert, FlatList, Text, View } from 'react-native';
import { useFinance } from '../hooks/useFinance';
import { Button, FormModal, confirmDelete, money, fromCents, toCents, toISO, showDate, today } from '../components/ui';
import { C, s } from '../styles/theme';

export default function DividasScreen() {
  const { debts, upsert, remove } = useFinance();
  const [form, setForm] = useState(null);
  const [pay, setPay] = useState(null);

  const open = (d) => setForm(d
    ? { ...d, total: fromCents(d.total), initialPaid: fromCents(d.initialPaid), due: showDate(d.due) }
    : { name: '', creditor: '', total: '', initialPaid: '0', due: showDate(today()), note: '' });

  function submit({ paid, left, status, ...v }) {
    const total = toCents(v.total);
    const initialPaid = toCents(v.initialPaid || 0);
    const due = toISO(v.due);
    const viaApp = v.id ? paid - debts.find((d) => d.id === v.id).initialPaid : 0;
    if (!v.name.trim() || !v.creditor.trim() || !(total > 0) || !(initialPaid >= 0) || initialPaid + viaApp > total || !due)
      return Alert.alert('Erro', 'Confira nome, credor, valores e data.');
    upsert('debts', { ...v, total, initialPaid, due });
    setForm(null);
  }

  function payment(value) {
    const amount = toCents(value);
    if (!(amount > 0) || amount > pay.left) return Alert.alert('Erro', `Informe um valor até ${money(pay.left)}.`);
    upsert('txs', { type: 'Despesa', description: `Pagamento: ${pay.name}`, category: 'Outros', amount, date: today(), debtId: pay.id });
    setPay(null);
  }

  const soon = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);

  return (
    <View style={s.screen}>
      <FlatList
        contentContainerStyle={s.content}
        data={[...debts].sort((a, b) => a.due.localeCompare(b.due))}
        keyExtractor={(d) => d.id}
        ListHeaderComponent={<Button label="Cadastrar dívida" onPress={() => open()} />}
        ListEmptyComponent={<Text style={s.muted}>Nenhuma dívida cadastrada.</Text>}
        renderItem={({ item: d }) => {
          const late = d.left > 0 && d.due < today();
          const near = d.left > 0 && !late && d.due <= soon;
          return (
            <View style={[s.card, { borderLeftWidth: 5, borderLeftColor: late ? C.red : near ? C.amber : C.green }]}>
              <Text style={s.title}>{d.name}</Text>
              <Text style={s.muted}>{d.creditor}, vence em {showDate(d.due)}</Text>
              <Text>Total {money(d.total)} | Pago {money(d.paid)} | Resta {money(d.left)}</Text>
              <Text style={{ color: late ? C.red : C.dark }}>{d.status}{late ? ' (atrasada)' : near ? ' (vence em breve)' : ''}</Text>
              {!!d.note && <Text style={s.muted}>{d.note}</Text>}
              {d.left > 0 && <Button label="Pagar (parcial ou total)" onPress={() => setPay(d)} />}
              <View style={s.row}>
                <Text style={{ color: C.green }} onPress={() => open(d)}>Editar</Text>
                <Text style={{ color: C.red }} onPress={() => confirmDelete(() => remove('debts', d.id))}>Excluir</Text>
              </View>
            </View>
          );
        }}
      />
      {form && <FormModal title="Dívida" initial={form} onClose={() => setForm(null)} onSave={submit} fields={[
        { key: 'name', label: 'Nome' },
        { key: 'creditor', label: 'Credor' },
        { key: 'total', label: 'Valor total', numeric: true },
        { key: 'initialPaid', label: 'Já pago antes de usar o app', numeric: true },
        { key: 'due', label: 'Vencimento (DD/MM/AAAA)', numeric: true },
        { key: 'note', label: 'Descrição (opcional)' },
      ]} />}
      {pay && <FormModal title={`Pagar ${pay.name}`} initial={{ value: fromCents(pay.left) }} onClose={() => setPay(null)} onSave={(v) => payment(v.value)} fields={[{ key: 'value', label: 'Valor do pagamento', numeric: true }]} />}
    </View>
  );
}
