import { useEffect, useState } from 'react';
import { Alert, FlatList, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFinance } from '../hooks/useFinance';
import { Text, Button, Chips, FormModal, ICONS, confirmDelete, money, fromCents, toCents, toISO, showDate, today, monthKey } from '../components/ui';
import { C, s } from '../styles/theme';
const CATS = {
  Receita: ['Salário', 'Freelance', 'Investimentos', 'Vendas', 'Outros'],
  Despesa: ['Alimentação', 'Transporte', 'Moradia', 'Saúde', 'Educação', 'Lazer', 'Assinaturas', 'Compras', 'Outros'],
};

export default function MovimentacoesScreen({ route, navigation }) {
  const { txs, upsert, remove } = useFinance();
  const [form, setForm] = useState(null);
  const [period, setPeriod] = useState('Tudo');
  const [type, setType] = useState('Todos');
  const [category, setCategory] = useState('Todas');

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

  // atalhos da tela inicial
  useEffect(() => {
    if (!route.params?.add) return;
    open(route.params.add);
    navigation.setParams({ add: undefined });
  }, [route.params?.add]);

  const months = { 'Este mês': monthKey(), 'Mês anterior': monthKey(-1) };
  const list = txs
    .filter((x) => (period === 'Tudo' || x.date.startsWith(months[period])) && (type === 'Todos' || x.type === type) && (category === 'Todas' || x.category === category))
    .sort((a, b) => b.date.localeCompare(a.date));

  const repeat = ({ id, date, ...x }) => open(x.type, { ...x, date: today() });
  const link = (label, color, onPress) => <Text style={{ color, paddingVertical: 4 }} onPress={onPress}>{label}</Text>;

  return (
    <View style={s.screen}>
      <FlatList
        contentContainerStyle={s.content}
        data={list}
        keyExtractor={(t) => t.id}
        ListHeaderComponent={<View style={{ gap: 12 }}>
          <Button label="Adicionar receita" onPress={() => open('Receita')} />
          <Button label="Adicionar despesa" color={C.red} onPress={() => open('Despesa')} />
          <Chips options={['Tudo', 'Este mês', 'Mês anterior']} value={period} onChange={setPeriod} />
          <Chips options={['Todos', 'Receita', 'Despesa']} value={type} onChange={setType} />
          <Chips options={['Todas', ...new Set(txs.map((x) => x.category))]} value={category} onChange={setCategory} />
        </View>}
        ListFooterComponent={list.length ? <View style={[s.row, { borderTopWidth: 4, borderColor: C.text, paddingTop: 8 }]}>
          <Text style={s.title}>Total do filtro</Text>
          <Text style={s.title}>{money(list.reduce((a, x) => a + (x.type === 'Receita' ? x.amount : -x.amount), 0))}</Text>
        </View> : null}
        ListEmptyComponent={<Text style={s.muted}>Nenhuma movimentação encontrada.</Text>}
        renderItem={({ item: t }) => (
          <View style={s.card}>
            <View style={s.row}>
              <Ionicons name={ICONS[t.category] || 'ellipsis-horizontal'} size={18} color={C.text} />
              <View style={{ flex: 1 }}>
                <Text style={s.title} numberOfLines={1}>{t.description}</Text>
                <Text style={s.muted}>{t.category}, {showDate(t.date)}</Text>
              </View>
              <Text style={{ color: t.type === 'Receita' ? C.green : C.red, fontWeight: '700' }}>{money(t.amount)}</Text>
            </View>
            <View style={s.row}>
              {t.debtId ? <Text style={s.muted}>Pagamento de dívida</Text> : link('Editar', C.green, () => open(t.type, t))}
              {!t.debtId && link('Repetir', C.blue, () => repeat(t))}
              {link('Excluir', C.red, () => confirmDelete(() => remove('txs', t.id)))}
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
