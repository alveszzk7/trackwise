jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(), setItem: jest.fn(), removeItem: jest.fn() }));
import { addLeg, formatElapsed, googleMapsUrl, haversineKm, wazeUrl } from '../activeTrip';

const SP = { lat: -23.5505, lng: -46.6333 };
const CAMPINAS = { lat: -22.9099, lng: -47.0626 };

describe('haversineKm / addLeg', () => {
  it('São Paulo → Campinas dá ~83 km em linha reta', () => {
    expect(haversineKm(SP, CAMPINAS)).toBeGreaterThan(78);
    expect(haversineKm(SP, CAMPINAS)).toBeLessThan(88);
  });

  it('soma trechos normais e ignora tremida parado e pulo de GPS', () => {
    const a = { lat: -23.55, lng: -46.63 };
    const b = { lat: -23.56, lng: -46.63 }; // ~1,1 km
    expect(addLeg(10, a, b)).toBeCloseTo(11.1, 0);
    expect(addLeg(10, a, { lat: -23.5501, lng: -46.63 })).toBe(10); // 11 m: tremida
    expect(addLeg(10, a, CAMPINAS)).toBe(10); // 80 km de uma vez: leitura ruim
    expect(addLeg(10, null, b)).toBe(10);
  });
});

describe('links de navegação', () => {
  it('Waze usa as coordenadas quando há, senão o nome da cidade', () => {
    expect(wazeUrl('Curitiba, PR', { lat: -25.4284, lng: -49.2733 })).toBe('https://waze.com/ul?ll=-25.428400,-49.273300&navigate=yes');
    expect(wazeUrl('Curitiba, PR')).toBe('https://waze.com/ul?q=Curitiba%2C%20PR%2C%20Brasil&navigate=yes');
  });
  it('Google Maps monta a rota de carro até o destino', () => {
    expect(googleMapsUrl('São Paulo, SP')).toContain('destination=S%C3%A3o%20Paulo%2C%20SP%2C%20Brasil');
    expect(googleMapsUrl('São Paulo, SP')).toContain('travelmode=driving');
  });
});

describe('formatElapsed', () => {
  it('formata o tempo de viagem', () => {
    expect(formatElapsed(45 * 60_000)).toBe('45 min');
    expect(formatElapsed(135 * 60_000)).toBe('2 h 15 min');
  });
});
