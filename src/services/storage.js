import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'moneyflow:v1';

export async function load() {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : { txs: [], debts: [] };
}

export const save = (data) => AsyncStorage.setItem(KEY, JSON.stringify(data));
