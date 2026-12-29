import { createContext, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { load, save } from '../services/storage';

const Ctx = createContext(null);
export const useFinance = () => useContext(Ctx);

export function FinanceProvider({ children }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    load().then(setData).catch(() => Alert.alert('Erro', 'Não foi possível ler os dados. Reabra o app.'));
  }, []);

  async function commit(next, msg) {
    try {
      await save(next);
      setData(next);
      if (msg) Alert.alert('Pronto', msg);
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar.');
    }
  }

  if (!data) return null;

  const upsert = (key, item) => {
    const list = data[key];
    const next = item.id
      ? list.map((i) => (i.id === item.id ? item : i))
      : [...list, { ...item, id: Date.now().toString(36) }];
    return commit({ ...data, [key]: next }, 'Salvo com sucesso.');
  };
  const remove = (key, id) =>
    commit({ ...data, [key]: data[key].filter((i) => i.id !== id) }, 'Excluído.');

  // o valor pago é calculado a partir dos pagamentos, sem contar duas vezes
  const debts = data.debts.map((d) => {
    const paid = d.initialPaid + data.txs.filter((t) => t.debtId === d.id).reduce((a, t) => a + t.amount, 0);
    const left = Math.max(d.total - paid, 0);
    return { ...d, paid, left, status: left === 0 ? 'Quitada' : paid > 0 ? 'Parcialmente paga' : 'Pendente' };
  });

  return <Ctx.Provider value={{ txs: data.txs, debts, goals: data.goals, upsert, remove, settings: data.settings, saveSettings: (settings) => commit({ ...data, settings: { ...data.settings, ...settings } }) }}>{children}</Ctx.Provider>;
}
