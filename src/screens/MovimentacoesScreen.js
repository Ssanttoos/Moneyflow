import { useState } from 'react';
import { Alert, FlatList, Text, View } from 'react-native';
import { useFinance } from '../hooks/useFinance';
import { Button, FormModal, confirmDelete, money, fromCents, toCents, toISO, showDate, today } from '../components/ui';
import { C, s } from '../styles/theme';

const CATS = {
  Receita: ['Salário', 'Freelance', 'Investimentos', 'Vendas', 'Outros'],
  Despesa: ['Alimentação', 'Transporte', 'Moradia', 'Saúde', 'Educação', 'Lazer', 'Assinaturas', 'Compras', 'Outros'],
};

export default function MovimentacoesScreen() {
  const { txs, upsert, remove } = useFinance();
  const [form, setForm] = useState(null);

  const open = (type, t) => setForm(t
    ? { ...t, amount: fromCents(t.amount), date: showDate(t.date) }
    : { type, description: '', amount: '', category: CATS[type][0], date: showDate(today()), origin: '', kind: 'Variável' });

  function submit(v) {
    const amount = toCents(v.amount);
    const date = toISO(v.date);
    if (!v.description.trim() || !(amount > 0) || !date)
      return Alert.alert('Erro', 'Preencha descrição, valor maior que zero e data DD/MM/AAAA.');
    upsert('txs', { ...v, amount, date });
    setForm(null);
  }

  return (
    <View style={s.screen}>
      <FlatList
        contentContainerStyle={s.content}
        data={[...txs].sort((a, b) => b.date.localeCompare(a.date))}
        keyExtractor={(t) => t.id}
        ListHeaderComponent={<View style={{ gap: 8 }}>
          <Button label="Adicionar receita" onPress={() => open('Receita')} />
          <Button label="Adicionar despesa" color={C.dark} onPress={() => open('Despesa')} />
        </View>}
        ListEmptyComponent={<Text style={s.muted}>Nenhuma movimentação ainda.</Text>}
        renderItem={({ item: t }) => (
          <View style={s.card}>
            <View style={s.row}>
              <Text style={s.title}>{t.description}</Text>
              <Text style={{ color: t.type === 'Receita' ? C.green : C.red }}>{money(t.amount)}</Text>
            </View>
            <Text style={s.muted}>{t.category}, {showDate(t.date)}</Text>
            <View style={s.row}>
              {t.debtId ? <Text style={s.muted}>Pagamento de dívida</Text> : <Text style={{ color: C.green }} onPress={() => open(t.type, t)}>Editar</Text>}
              <Text style={{ color: C.red }} onPress={() => confirmDelete(() => remove('txs', t.id))}>Excluir</Text>
            </View>
          </View>
        )}
      />
      {form && <FormModal
        title={form.type}
        initial={form}
        onClose={() => setForm(null)}
        onSave={submit}
        fields={[
          { key: 'description', label: 'Descrição' },
          { key: 'amount', label: 'Valor (R$)', numeric: true },
          { key: 'category', label: 'Categoria', options: CATS[form.type] },
          { key: 'date', label: 'Data (DD/MM/AAAA)', numeric: true },
          form.type === 'Receita' ? { key: 'origin', label: 'Origem' } : { key: 'kind', label: 'Tipo', options: ['Fixa', 'Variável'] },
        ]}
      />}
    </View>
  );
}
