import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'moneyflow:v1';

export async function load() {
  const raw = await AsyncStorage.getItem(KEY);
  // o padrão garante que dados salvos antes das metas continuem funcionando
  return { txs: [], debts: [], goals: [], settings: { name: '', hide: false }, ...(raw ? JSON.parse(raw) : {}) };
}

export const save = (data) => AsyncStorage.setItem(KEY, JSON.stringify(data));
