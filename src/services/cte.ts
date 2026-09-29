/**
 * Leitura de CT-e / MDF-e (XML fiscal do transporte) para pré-preencher uma
 * viagem no Trackwise. Extrai os campos por regex (tolerante a prefixo de
 * namespace) — não precisa de parser XML nativo, então roda por OTA.
 *
 * Campos-chave:
 *   nCT/nMDF ..... número do documento
 *   dhEmi ........ emissão
 *   xMunIni/UFIni  origem   |  xMunFim/UFFim  destino
 *   vTPrest ...... valor total da prestação (frete)
 *   dist ......... distância (km), quando presente
 *   proPred ...... produto predominante (carga)
 *   placa ........ placa do veículo (modal rodoviário)
 */

export type CteData = {
  kind: 'cte' | 'mdfe' | 'desconhecido';
  chave?: string;
  numero?: string;
  date?: string; // ISO (YYYY-MM-DD)
  origin?: string;
  destination?: string;
  freightValue?: number;
  distanceKm?: number;
  cargo?: string;
  plate?: string;
};

/** Primeiro valor de uma tag (ignora prefixo de namespace e atributos). */
function tag(xml: string, name: string): string | undefined {
  const m = xml.match(new RegExp(`<(?:\\w+:)?${name}(?:\\s[^>]*)?>([^<]*)</(?:\\w+:)?${name}>`, 'i'));
  return m ? m[1].trim() : undefined;
}

const toNum = (s?: string): number | undefined => {
  if (!s) return undefined;
  const n = parseFloat(s.replace(/\./g, '').replace(',', '.').replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : undefined;
};
// vTPrest já vem com ponto decimal no XML (ex.: 5100.00) — não mexer no ponto.
const toMoney = (s?: string): number | undefined => {
  if (!s) return undefined;
  const n = parseFloat(s.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : undefined;
};

const cityUF = (city?: string, uf?: string) => (city ? (uf ? `${city}/${uf}` : city) : undefined);

/** Analisa um XML de CT-e/MDF-e. Devolve null se não parecer um documento válido. */
export function parseCte(xml: string): CteData | null {
  if (!xml || xml.length < 30) return null;
  const isCte = /<(?:\w+:)?CTe|infCte|<nCT>/i.test(xml);
  const isMdfe = /<(?:\w+:)?MDFe|infMDFe|<nMDF>/i.test(xml);

  const chaveMatch = xml.match(/Id="(?:CTe|MDFe)?(\d{44})"/i);
  const freightValue = toMoney(tag(xml, 'vTPrest') || tag(xml, 'vRec') || tag(xml, 'vPrest'));
  const origin = cityUF(tag(xml, 'xMunIni'), tag(xml, 'UFIni'));
  const destination = cityUF(tag(xml, 'xMunFim'), tag(xml, 'UFFim'));

  // Precisa de pelo menos um sinal de que é mesmo um documento de transporte.
  if (!isCte && !isMdfe && !chaveMatch && freightValue == null && !origin) return null;

  const dh = tag(xml, 'dhEmi') || tag(xml, 'dhIniViagem');
  const date = dh && /^\d{4}-\d{2}-\d{2}/.test(dh) ? dh.slice(0, 10) : undefined;

  return {
    kind: isCte ? 'cte' : isMdfe ? 'mdfe' : 'desconhecido',
    chave: chaveMatch ? chaveMatch[1] : undefined,
    numero: tag(xml, 'nCT') || tag(xml, 'nMDF'),
    date,
    origin,
    destination,
    freightValue,
    distanceKm: toNum(tag(xml, 'dist')),
    cargo: tag(xml, 'proPred') || tag(xml, 'xProd'),
    plate: (tag(xml, 'placa') || '').toUpperCase() || undefined,
  };
}
