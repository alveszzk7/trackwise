import { routeFromOsrm, type Route } from './navigation';
import type { LatLng } from './activeTrip';

/**
 * Serviço de rotas (rota pela estrada para a navegação dentro do app).
 *
 * FASE DE TESTES: usa o servidor público do OSRM (código aberto, mapas do
 * OpenStreetMap). Ele é gratuito mas não tem garantia e não é feito para uso
 * comercial pesado, e calcula rota de CARRO (não considera restrição de
 * caminhão). Antes de o cliente usar no dia a dia, troque ROUTING_URL por um
 * serviço próprio (OSRM na VPS, OpenRouteService com perfil de caminhão ou
 * Google Routes via servidor) — o resto do app não muda.
 *
 * Só envia as coordenadas de saída e chegada (sem nome, e-mail ou placa).
 */
export const ROUTING_URL = 'https://router.project-osrm.org/route/v1/driving';

export async function fetchRoute(from: LatLng, to: LatLng, timeoutMs = 15000): Promise<Route | null> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const url = `${ROUTING_URL}/${from.lng.toFixed(6)},${from.lat.toFixed(6)};${to.lng.toFixed(6)},${to.lat.toFixed(6)}`
      + '?overview=full&geometries=polyline6&steps=true';
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    return routeFromOsrm(await res.json());
  } catch {
    return null; // sem internet / serviço fora: a tela cai no modo sem rota
  } finally {
    clearTimeout(t);
  }
}
