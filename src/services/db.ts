import './firebase'; // garante a inicialização do app padrão do Firebase (se configurado)
import { isFirebaseConfigured } from './firebase';
import {
  listVehicles,
  listVehiclePositions,
  listDrivers,
  listFinanceEntries,
  listTelemetryAlerts,
  listTrips,
  listFuelEntries,
  listPayables,
  addPayable,
  markPayablePaid,
  setVehicleDevice,
  updateVehiclePosition,
  listMaintenancePlans,
  listMaintenanceOrders,
  addMaintenancePlan,
  addMaintenanceOrder,
  deleteMaintenancePlan,
  listDocuments,
  addDocument,
  deleteDocument,
  addFinanceEntry,
  addTelemetryAlert,
  addVehicle,
  addTrip,
  addFuelEntry,
  type ListVehiclesData,
  type ListVehiclePositionsData,
  type ListDriversData,
  type ListFinanceEntriesData,
  type ListTelemetryAlertsData,
  type ListTripsData,
  type ListFuelEntriesData,
  type ListPayablesData,
  type AddPayableVariables,
  type AddFinanceEntryVariables,
  type AddTelemetryAlertVariables,
  type AddVehicleVariables,
  type AddTripVariables,
  type AddFuelEntryVariables,
  type ListMaintenancePlansData,
  type ListMaintenanceOrdersData,
  type AddMaintenancePlanVariables,
  type AddMaintenanceOrderVariables,
  type ListDocumentsData,
  type AddDocumentVariables,
} from '@firebasegen/default-connector';

/** true quando o Firebase/Data Connect está configurado e disponível. */
export const dbEnabled = isFirebaseConfigured;

export type DbVehicle = ListVehiclesData['vehicles'][number];
export type DbVehiclePosition = ListVehiclePositionsData['vehicles'][number];
export type DbDriver = ListDriversData['drivers'][number];
export type DbFinanceEntry = ListFinanceEntriesData['financeEntries'][number];
export type DbAlert = ListTelemetryAlertsData['telemetryAlerts'][number];
export type DbTrip = ListTripsData['trips'][number];
export type DbFuelEntry = ListFuelEntriesData['fuelEntries'][number];
export type DbPayable = ListPayablesData['payables'][number];

/** Lista os veículos do Data Connect. */
export async function dbListVehicles(): Promise<DbVehicle[]> {
  const res = await listVehicles();
  return res.data.vehicles;
}

/** Vincula (ou limpa) o IMEI do rastreador de hardware a um veículo do usuário. */
export async function dbSetVehicleDevice(id: string, deviceId: string | null): Promise<number> {
  const res = await setVehicleDevice({ id, deviceId });
  return res.data.vehicle_updateMany;
}

/** Lista os veículos com a última posição conhecida (para o mapa da frota). */
export async function dbListVehiclePositions(): Promise<DbVehiclePosition[]> {
  const res = await listVehiclePositions();
  return res.data.vehicles;
}

/**
 * Atualiza a última posição do veículo (modo motorista: GPS do celular).
 * O servidor só grava se o veículo for do próprio usuário (filtro por dono).
 * Devolve quantas linhas foram afetadas (0 = veículo não é seu / não existe).
 */
export async function dbUpdateVehiclePosition(
  id: string,
  lat: number,
  lng: number,
  speedKmh?: number | null,
  at: string = new Date().toISOString(),
): Promise<number> {
  const res = await updateVehiclePosition({ id, lat, lng, speedKmh: speedKmh ?? null, at });
  return res.data.vehicle_updateMany;
}

/** Lista os motoristas (ordenados por nota). */
export async function dbListDrivers(): Promise<DbDriver[]> {
  const res = await listDrivers();
  return res.data.drivers;
}

/** Lista os lançamentos financeiros mais recentes. */
export async function dbListFinanceEntries(limit = 50): Promise<DbFinanceEntry[]> {
  const res = await listFinanceEntries({ limit });
  return res.data.financeEntries;
}

/** Lista os alertas de telemetria mais recentes. */
export async function dbListTelemetryAlerts(limit = 20): Promise<DbAlert[]> {
  const res = await listTelemetryAlerts({ limit });
  return res.data.telemetryAlerts;
}

/** Insere um lançamento financeiro e devolve o id gerado. */
export async function dbAddFinanceEntry(vars: AddFinanceEntryVariables) {
  const res = await addFinanceEntry(vars);
  return res.data.financeEntry_insert;
}

/** Insere um alerta de telemetria. */
export async function dbAddTelemetryAlert(vars: AddTelemetryAlertVariables) {
  const res = await addTelemetryAlert(vars);
  return res.data.telemetryAlert_insert;
}

/** Cadastra um veículo na frota e devolve o id gerado. */
export async function dbAddVehicle(vars: AddVehicleVariables) {
  const res = await addVehicle(vars);
  return res.data.vehicle_insert;
}

/**
 * Resolve uma placa digitada para o id do veículo no banco.
 * Devolve undefined se não encontrar (o registro ainda é salvo, só sem vínculo).
 */
export async function dbFindVehicleIdByPlate(plate?: string | null): Promise<string | undefined> {
  const p = (plate ?? '').trim().toUpperCase();
  if (!p) return undefined;
  try {
    const vs = await dbListVehicles();
    return vs.find((v) => v.plate.trim().toUpperCase() === p)?.id;
  } catch {
    return undefined;
  }
}

/** Lista as viagens (fretes) mais recentes, com os abastecimentos vinculados. */
export async function dbListTrips(limit = 50): Promise<DbTrip[]> {
  const res = await listTrips({ limit });
  return res.data.trips;
}

/** Lista os abastecimentos mais recentes. */
export async function dbListFuelEntries(limit = 50): Promise<DbFuelEntry[]> {
  const res = await listFuelEntries({ limit });
  return res.data.fuelEntries;
}

/** Registra uma viagem (frete) e devolve o id gerado. */
export async function dbAddTrip(vars: AddTripVariables) {
  const res = await addTrip(vars);
  return res.data.trip_insert;
}

/** Registra um abastecimento e devolve o id gerado. */
export async function dbAddFuelEntry(vars: AddFuelEntryVariables) {
  const res = await addFuelEntry(vars);
  return res.data.fuelEntry_insert;
}

/** Lista contas a pagar/receber, das mais próximas do vencimento em diante. */
export async function dbListPayables(limit = 100): Promise<DbPayable[]> {
  const res = await listPayables({ limit });
  return res.data.payables;
}

/** Cria uma conta a pagar ou a receber. */
export async function dbAddPayable(vars: AddPayableVariables) {
  const res = await addPayable(vars);
  return res.data.payable_insert;
}

export type DbMaintenancePlan = ListMaintenancePlansData['maintenancePlans'][number];
export type DbMaintenanceOrder = ListMaintenanceOrdersData['maintenanceOrders'][number];

/** Lista os planos de manutenção (regras a cada X km / X dias). */
export async function dbListMaintenancePlans(): Promise<DbMaintenancePlan[]> {
  const res = await listMaintenancePlans();
  return res.data.maintenancePlans;
}

/** Lista as ordens de serviço (manutenções realizadas), mais recentes primeiro. */
export async function dbListMaintenanceOrders(limit = 100): Promise<DbMaintenanceOrder[]> {
  const res = await listMaintenanceOrders({ limit });
  return res.data.maintenanceOrders;
}

/** Cria um plano de manutenção. */
export async function dbAddMaintenancePlan(vars: AddMaintenancePlanVariables) {
  const res = await addMaintenancePlan(vars);
  return res.data.maintenancePlan_insert;
}

/** Registra uma ordem de serviço (manutenção feita). */
export async function dbAddMaintenanceOrder(vars: AddMaintenanceOrderVariables) {
  const res = await addMaintenanceOrder(vars);
  return res.data.maintenanceOrder_insert;
}

/** Remove um plano de manutenção (só o do próprio usuário). */
export async function dbDeleteMaintenancePlan(id: string) {
  const res = await deleteMaintenancePlan({ id });
  return res.data.maintenancePlan_deleteMany;
}

export type DbDocument = ListDocumentsData['documents'][number];

/** Lista os documentos com vencimento, dos mais próximos de vencer em diante. */
export async function dbListDocuments(): Promise<DbDocument[]> {
  const res = await listDocuments();
  return res.data.documents;
}

/** Cadastra um documento com vencimento. */
export async function dbAddDocument(vars: AddDocumentVariables) {
  const res = await addDocument(vars);
  return res.data.document_insert;
}

/** Remove um documento (só o do próprio usuário). */
export async function dbDeleteDocument(id: string) {
  const res = await deleteDocument({ id });
  return res.data.document_deleteMany;
}

/** Dá baixa na conta (quitada). O servidor só atualiza se a conta for sua. */
export async function dbMarkPayablePaid(id: string, paidAt: string) {
  const res = await markPayablePaid({ id, paidAt });
  return res.data.payable_updateMany;
}
