import AsyncStorage from '@react-native-async-storage/async-storage';

/** Últimas cidades usadas neste aparelho (atalho para quem repete rotas). */
const KEY = '@trackwise/recentCities';
const MAX = 8;

export async function loadRecentCities(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((x) => typeof x === 'string').slice(0, MAX) : [];
  } catch {
    return [];
  }
}

/** Coloca as cidades no topo da lista (sem repetir). */
export async function pushRecentCities(...labels: (string | null | undefined)[]): Promise<void> {
  try {
    const cur = await loadRecentCities();
    const add = labels.filter((l): l is string => !!l);
    const next = [...add, ...cur.filter((x) => !add.includes(x))].slice(0, MAX);
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
  } catch { /* só conveniência */ }
}
