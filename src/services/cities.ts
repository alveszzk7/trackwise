/**
 * Busca de cidades do Brasil (lista oficial do IBGE embutida no app).
 * Funções puras: sem rede, sem React — usadas no "Iniciar viagem" e no
 * formulário de viagem para o motorista não digitar a cidade inteira.
 */
// Caminho relativo (não "@/") para rodar também nos testes do Jest.
import { CITIES_RAW } from '../data/cities';

export type City = { name: string; uf: string; label: string };
type Indexed = City & { key: string; words: string[]; rank: number };

/** Minúsculas e sem acento: "São Paulo" → "sao paulo". */
export const norm = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();

export const UFS = ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'];

/** Nome do estado (como o GPS devolve) → sigla. */
export const STATE_UF: Record<string, string> = {
  acre: 'AC', alagoas: 'AL', amazonas: 'AM', amapa: 'AP', bahia: 'BA', ceara: 'CE', 'distrito federal': 'DF',
  'espirito santo': 'ES', goias: 'GO', maranhao: 'MA', 'minas gerais': 'MG', 'mato grosso do sul': 'MS',
  'mato grosso': 'MT', para: 'PA', paraiba: 'PB', pernambuco: 'PE', piaui: 'PI', parana: 'PR',
  'rio de janeiro': 'RJ', 'rio grande do norte': 'RN', rondonia: 'RO', roraima: 'RR', 'rio grande do sul': 'RS',
  'santa catarina': 'SC', sergipe: 'SE', 'sao paulo': 'SP', tocantins: 'TO',
};

/**
 * Capitais e polos de frete: aparecem primeiro quando há nomes parecidos
 * (ex.: "Santos" antes de "Santo Amaro", "Campinas" antes de "Campina Grande").
 */
const HUBS = new Set([
  // capitais
  'Rio Branco|AC', 'Maceió|AL', 'Manaus|AM', 'Macapá|AP', 'Salvador|BA', 'Fortaleza|CE', 'Brasília|DF', 'Vitória|ES',
  'Goiânia|GO', 'São Luís|MA', 'Belo Horizonte|MG', 'Campo Grande|MS', 'Cuiabá|MT', 'Belém|PA', 'João Pessoa|PB',
  'Recife|PE', 'Teresina|PI', 'Curitiba|PR', 'Rio de Janeiro|RJ', 'Natal|RN', 'Porto Velho|RO', 'Boa Vista|RR',
  'Porto Alegre|RS', 'Florianópolis|SC', 'Aracaju|SE', 'São Paulo|SP', 'Palmas|TO',
  // polos logísticos e de carga
  'Campinas|SP', 'Santos|SP', 'Guarulhos|SP', 'Ribeirão Preto|SP', 'Sorocaba|SP', 'São José dos Campos|SP', 'Jundiaí|SP',
  'Barueri|SP', 'Piracicaba|SP', 'Limeira|SP', 'Bauru|SP', 'São José do Rio Preto|SP', 'Presidente Prudente|SP',
  'Uberlândia|MG', 'Uberaba|MG', 'Contagem|MG', 'Betim|MG', 'Juiz de Fora|MG', 'Montes Claros|MG',
  'Joinville|SC', 'Itajaí|SC', 'Chapecó|SC', 'Blumenau|SC', 'Londrina|PR', 'Maringá|PR', 'Cascavel|PR', 'Paranaguá|PR',
  'Ponta Grossa|PR', 'Foz do Iguaçu|PR', 'Caxias do Sul|RS', 'Passo Fundo|RS', 'Rio Grande|RS', 'Santa Maria|RS',
  'Rondonópolis|MT', 'Sinop|MT', 'Sorriso|MT', 'Lucas do Rio Verde|MT', 'Dourados|MS', 'Três Lagoas|MS',
  'Anápolis|GO', 'Rio Verde|GO', 'Feira de Santana|BA', 'Luís Eduardo Magalhães|BA', 'Barreiras|BA',
  'Imperatriz|MA', 'Marabá|PA', 'Santarém|PA', 'Duque de Caxias|RJ', 'Volta Redonda|RJ', 'Serra|ES', 'Cariacica|ES',
  'Petrolina|PE', 'Caruaru|PE', 'Campina Grande|PB', 'Mossoró|RN', 'Juazeiro do Norte|CE',
]);

let index: Indexed[] | null = null;
function all(): Indexed[] {
  if (index) return index;
  index = CITIES_RAW.split('\n').map((line) => {
    const [name, uf] = line.split('|');
    const key = norm(name);
    return { name, uf, label: `${name}, ${uf}`, key, words: key.split(' '), rank: HUBS.has(line) ? 0 : 1 };
  });
  return index;
}

/** Total de cidades na lista (para conferência). */
export const cityCount = () => all().length;

/** Separa "curitiba pr", "curitiba/PR", "Curitiba, PR" em texto + UF. */
function splitUf(q: string): { text: string; uf: string | null } {
  const m = q.trim().match(/^(.*?)[\s,/-]+([a-zA-Z]{2})$/);
  if (m && UFS.includes(m[2].toUpperCase()) && m[1].trim().length >= 2) return { text: norm(m[1]), uf: m[2].toUpperCase() };
  return { text: norm(q), uf: null };
}

/**
 * Sugestões para o texto digitado (até `limit`). Ordem: nome exato, começa
 * com, alguma palavra começa com, contém — e, no empate, cidades recentes da
 * pessoa, capitais/polos de frete e nomes mais curtos.
 */
export function searchCities(q: string, limit = 8, recent: string[] = []): City[] {
  const { text, uf } = splitUf(q);
  if (text.length < 2) return [];
  const recentSet = new Set(recent);
  const scored: { c: Indexed; s: number }[] = [];
  for (const c of all()) {
    if (uf && c.uf !== uf) continue;
    let s: number;
    if (c.key === text) s = 0;
    else if (c.key.startsWith(text)) s = 1;
    else if (c.words.some((w) => w.startsWith(text)) || c.key.includes(` ${text}`)) s = 2;
    else if (c.key.includes(text)) s = 3;
    else continue;
    scored.push({ c, s });
  }
  scored.sort((a, b) =>
    a.s - b.s
    || Number(recentSet.has(b.c.label)) - Number(recentSet.has(a.c.label))
    || a.c.rank - b.c.rank
    || a.c.name.length - b.c.name.length
    || a.c.name.localeCompare(b.c.name, 'pt-BR'));
  return scored.slice(0, limit).map(({ c }) => ({ name: c.name, uf: c.uf, label: c.label }));
}

/** "Curitiba, PR" → cidade da lista (ou null se não existir). */
export function cityFromLabel(label?: string | null): City | null {
  if (!label) return null;
  const m = label.match(/^(.*),\s*([A-Z]{2})$/);
  if (!m) return null;
  const key = norm(m[1]);
  const c = all().find((x) => x.uf === m[2] && x.key === key);
  return c ? { name: c.name, uf: c.uf, label: c.label } : null;
}

/** Cidade a partir do que o GPS devolve (nome da cidade + estado por extenso ou sigla). */
export function matchCity(city?: string | null, state?: string | null): City | null {
  if (!city) return null;
  const s = (state ?? '').trim();
  const uf = UFS.includes(s.toUpperCase()) ? s.toUpperCase() : STATE_UF[norm(s)] ?? null;
  const key = norm(city);
  const c = all().find((x) => x.key === key && (!uf || x.uf === uf));
  return c ? { name: c.name, uf: c.uf, label: c.label } : null;
}
