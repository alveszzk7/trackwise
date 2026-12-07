/**
 * Manutenção e documentos de DEMONSTRAÇÃO, nos mesmos caminhões que a Frota
 * mostra no modo demonstração (data/mock). Datas relativas a hoje, então sempre
 * há algo vencido, algo perto de vencer e algo em dia. Nunca vai para o banco.
 */
import { addDaysIso } from '../services/cash';
import { vehicles } from './mock';
import type { DbDocument, DbMaintenanceOrder, DbMaintenancePlan, DbVehicle } from '../services/db';

const km = (s: string) => Number(s.replace(/\D/g, '')) || null;

export function demoFleetVehicles(): DbVehicle[] {
  return vehicles.map((v) => ({ id: v.id, plate: v.plate, model: v.model, status: v.status, odometerKm: km(v.odometer), deviceId: null }));
}

const ref = (id: string) => {
  const v = vehicles.find((x) => x.id === id)!;
  return { id: v.id, plate: v.plate };
};

export function demoMaintenance(today: string): { plans: DbMaintenancePlan[]; orders: DbMaintenanceOrder[] } {
  const d = (n: number) => addDaysIso(today, n);
  const plans: DbMaintenancePlan[] = [
    { id: 'dm-p1', type: 'oleo', label: 'Óleo + filtros', intervalKm: 20000, intervalDays: 180, active: true, vehicle: ref('rtk-2f19') },
    { id: 'dm-p2', type: 'pneu', label: null, intervalKm: 60000, intervalDays: null, active: true, vehicle: ref('bwl-9c02') },
    { id: 'dm-p3', type: 'revisao', label: 'Revisão geral', intervalKm: null, intervalDays: 365, active: true, vehicle: ref('pxg-5510') },
    { id: 'dm-p4', type: 'freio', label: null, intervalKm: 40000, intervalDays: null, active: true, vehicle: ref('qaz-7734') },
    { id: 'dm-p5', type: 'oleo', label: 'Óleo + filtros', intervalKm: 20000, intervalDays: 180, active: true, vehicle: ref('lmn-1180') },
  ];
  const orders: DbMaintenanceOrder[] = [
    // RTK: trocou óleo há 19.100 km -> perto de vencer
    { id: 'dm-o1', type: 'oleo', date: d(-150), odometerKm: 399220, cost: 1240, provider: 'Diesel Center', notes: null, vehicle: ref('rtk-2f19') },
    // BWL: pneus há 64 mil km -> vencido
    { id: 'dm-o2', type: 'pneu', date: d(-210), odometerKm: 438000, cost: 3900, provider: 'Pneus Rota 381', notes: null, vehicle: ref('bwl-9c02') },
    // PXG: revisão há 2 meses -> em dia
    { id: 'dm-o3', type: 'revisao', date: d(-60), odometerKm: 318500, cost: 2750, provider: 'Concessionária Mercedes', notes: null, vehicle: ref('pxg-5510') },
    // QAZ: freios há 12 mil km -> em dia
    { id: 'dm-o4', type: 'freio', date: d(-45), odometerKm: 397000, cost: 1680, provider: 'Auto Center Varginha', notes: null, vehicle: ref('qaz-7734') },
    // LMN: está na oficina agora
    { id: 'dm-o5', type: 'oleo', date: d(-2), odometerKm: 188100, cost: 1190, provider: 'Oficina central', notes: null, vehicle: ref('lmn-1180') },
  ];
  return { plans, orders };
}

export function demoDocuments(today: string): DbDocument[] {
  const d = (n: number) => addDaysIso(today, n);
  const doc = (id: string, scope: string, type: string, due: number, plate: string | null, driver: string | null, number: string | null = null): DbDocument => ({
    id, scope, type, label: null, number, dueDate: d(due), issueDate: null, notes: null,
    vehicle: plate ? { plate } : undefined, driver: driver ? { name: driver } : undefined,
  });
  return [
    doc('dd-1', 'veiculo', 'crlv', -6, 'JHR-4420', null),
    doc('dd-2', 'motorista', 'cnh', -1, null, 'Diego Nunes'),
    doc('dd-3', 'veiculo', 'seguro', 9, 'BWL-9C02', null, 'AP-778120'),
    doc('dd-4', 'motorista', 'toxicologico', 18, null, 'Paulo Vieira'),
    doc('dd-5', 'veiculo', 'extintor', 26, 'RTK-2F19', null),
    doc('dd-6', 'empresa', 'antt', 140, null, null, 'RNTRC 0451277'),
    doc('dd-7', 'veiculo', 'tacografo', 210, 'PXG-5510', null),
    doc('dd-8', 'motorista', 'mopp', 300, null, 'Carla Mendes'),
  ];
}
