import './firebase'; // garante a inicialização do app padrão do Firebase (se configurado)
import { isFirebaseConfigured } from './firebase';
import {
  listVehicles,
  listDrivers,
  listFinanceEntries,
  listTelemetryAlerts,
  addFinanceEntry,
  addTelemetryAlert,
  addVehicle,
  type ListVehiclesData,
  type ListDriversData,
  type ListFinanceEntriesData,
  type ListTelemetryAlertsData,
  type AddFinanceEntryVariables,
  type AddTelemetryAlertVariables,
  type AddVehicleVariables,
} from '@firebasegen/default-connector';

/** true quando o Firebase/Data Connect está configurado e disponível. */
export const dbEnabled = isFirebaseConfigured;

export type DbVehicle = ListVehiclesData['vehicles'][number];
export type DbDriver = ListDriversData['drivers'][number];
export type DbFinanceEntry = ListFinanceEntriesData['financeEntries'][number];
export type DbAlert = ListTelemetryAlertsData['telemetryAlerts'][number];

/** Lista os veículos do Data Connect. */
export async function dbListVehicles(): Promise<DbVehicle[]> {
  const res = await listVehicles();
  return res.data.vehicles;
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
