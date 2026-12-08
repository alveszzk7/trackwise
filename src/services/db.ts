import './firebase'; // garante a inicialização do app padrão do Firebase (se configurado)
import { QueryFetchPolicy } from 'firebase/data-connect';
import { isFirebaseConfigured } from './firebase';
import {
  myMemberships,
  listMembers,
  upsertMember,
  upsertMemberAsGestor,
  deleteMember,
  deleteMemberAsGestor,
  claimFoundingCompany,
  createCompany,
  issueLicense,
  listLicenses,
  type ListLicensesData,
  listVehicles,
  listVehiclePositions,
  listDrivers,
  listFinanceEntries,
  listTelemetryAlerts,
  listTrips,
  myTrips,
  type MyTripsData,
  listFuelEntries,
  listPayables,
  addPayable,
  markPayablePaid,
  setVehicleDevice,
  updateVehicleOdometer,
  reportOdometer,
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
  addMyTrip,
  addDriver,
  linkDriverEmail,
  ensureMyDriver,
  myDriver,
  type AddMyTripVariables,
  addFuelEntry,
  logEvent,
  acceptPrivacy,
  listAuditLogs,
  type ListAuditLogsData,
  type MyMembershipsData,
  type ListMembersData,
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

/**
 * Toda consulta vai ao SERVIDOR. O SDK do Data Connect (firebase 12) usa por
 * padrão PREFER_CACHE e guarda em memória a 1ª resposta de cada consulta: sem
 * isto, listas não atualizavam depois de salvar e, ao trocar de conta, o cargo
 * da conta anterior era reaproveitado.
 */
const FRESH = { fetchPolicy: QueryFetchPolicy.SERVER_ONLY };

/** true quando o Firebase/Data Connect está configurado e disponível. */
export const dbEnabled = isFirebaseConfigured;

// ---------------------------------------------------------------------------
// Empresa ativa. O AuthContext define ao entrar (a partir do cadastro de membro)
// e limpa ao sair. Toda chamada abaixo envia esse id; o SERVIDOR confere se o
// usuário logado é membro ativo dela com o cargo certo — mandar outro id não dá
// acesso a nada.
// ---------------------------------------------------------------------------
let currentCompanyId: string | null = null;

export function setDbCompany(id: string | null) {
  currentCompanyId = id;
}

function company(): string {
  if (!currentCompanyId) throw new Error('Sem empresa ativa (faça login)');
  return currentCompanyId;
}

type NoCompany<T> = Omit<T, 'companyId'>;

// ---- membros / equipe -------------------------------------------------------

export type DbMembership = MyMembershipsData['members'][number];
export type DbMember = ListMembersData['members'][number];

/** Empresas em que o usuário logado é membro (descobre o cargo no login). */
export async function dbMyMemberships(): Promise<DbMembership[]> {
  const res = await myMemberships(FRESH);
  return res.data.members;
}

/** Cria a empresa do dono e migra os dados dele (roda uma vez; idempotente). */
export async function dbClaimFoundingCompany() {
  await claimFoundingCompany();
}

/**
 * Cadastro self-service: cria a empresa do novo cliente e o torna admin, usando
 * um código de ativação. O servidor valida o código (existe e não usado) e
 * marca como usado na mesma transação. O companyId é um UUID gerado no app.
 */
export async function dbCreateCompany(v: { companyId: string; name: string; cnpj?: string | null; code: string; adminName?: string | null }) {
  await createCompany({ companyId: v.companyId, name: v.name, cnpj: v.cnpj ?? null, code: v.code, adminName: v.adminName ?? null });
}

// ---- licenças / códigos de ativação (só a conta dona do produto) ------------

export type DbLicense = ListLicensesData['licenses'][number];

/** Gera um código de ativação (só a conta dona; checado no servidor). */
export async function dbIssueLicense(code: string, note?: string | null) {
  await issueLicense({ code, note: note ?? null });
}

/** Lista os códigos de ativação gerados (só a conta dona). */
export async function dbListLicenses(limit = 200): Promise<DbLicense[]> {
  const res = await listLicenses({ limit }, FRESH);
  return res.data.licenses;
}

/** Lista a equipe da empresa (admin e gestor). */
export async function dbListMembers(): Promise<DbMember[]> {
  const res = await listMembers({ companyId: company() }, FRESH);
  return res.data.members;
}

/**
 * Convida ou atualiza um membro (não vale para o próprio cadastro).
 * Admin: qualquer cargo. Gestor: só gestor/financeiro/operador e nunca mexe em admin.
 */
export async function dbUpsertMember(m: { email: string; name?: string | null; role: string; active: boolean }, asGestor = false) {
  const vars = {
    companyId: company(),
    email: m.email.trim().toLowerCase(),
    name: m.name ?? null,
    role: m.role,
    active: m.active,
  };
  if (asGestor) await upsertMemberAsGestor(vars);
  else await upsertMember(vars);
}

/** Exclui o membro (perde o acesso na hora; o histórico continua). */
export async function dbDeleteMember(email: string, asGestor = false) {
  const vars = { companyId: company(), email: email.trim().toLowerCase() };
  if (asGestor) await deleteMemberAsGestor(vars);
  else await deleteMember(vars);
}

// ---- registro de atividades / LGPD ----------------------------------------------

export type DbAuditLog = ListAuditLogsData['auditLogs'][number];

/** Grava um evento do app (o autor vem do token, no servidor). */
export async function dbLogEvent(e: { action: string; target: string; detail: string; platform: string; appVersion: string }) {
  await logEvent({ companyId: company(), ...e });
}

/** Registra o aceite da Política de Privacidade (versão) no próprio cadastro. */
export async function dbAcceptPrivacy(version: string) {
  await acceptPrivacy({ companyId: company(), version });
}

/** Últimas atividades da empresa (só admin). */
export async function dbListAuditLogs(f: { limit?: number; actorEmail?: string; action?: string } = {}): Promise<DbAuditLog[]> {
  const res = await listAuditLogs({ companyId: company(), limit: f.limit ?? 200, actorEmail: f.actorEmail, action: f.action }, FRESH);
  return res.data.auditLogs;
}

// ---- tipos das listas -------------------------------------------------------

export type DbVehicle = ListVehiclesData['vehicles'][number];
export type DbVehiclePosition = ListVehiclePositionsData['vehicles'][number];
export type DbDriver = ListDriversData['drivers'][number];
export type DbFinanceEntry = ListFinanceEntriesData['financeEntries'][number];
export type DbAlert = ListTelemetryAlertsData['telemetryAlerts'][number];
export type DbTrip = ListTripsData['trips'][number];
export type DbFuelEntry = ListFuelEntriesData['fuelEntries'][number];
export type DbPayable = ListPayablesData['payables'][number];
export type DbMaintenancePlan = ListMaintenancePlansData['maintenancePlans'][number];
export type DbMaintenanceOrder = ListMaintenanceOrdersData['maintenanceOrders'][number];
export type DbDocument = ListDocumentsData['documents'][number];

// ---- frota ------------------------------------------------------------------

export async function dbListVehicles(): Promise<DbVehicle[]> {
  const res = await listVehicles({ companyId: company() }, FRESH);
  return res.data.vehicles;
}

/** Vincula (ou limpa) o IMEI do rastreador de hardware a um veículo. */
export async function dbSetVehicleDevice(id: string, deviceId: string | null): Promise<number> {
  const res = await setVehicleDevice({ companyId: company(), id, deviceId });
  return res.data.vehicle_updateMany;
}

/** Grava o km atual do veículo. Devolve 0 se o km informado não for maior que o atual. */
export async function dbUpdateVehicleOdometer(id: string, odometerKm: number): Promise<number> {
  const res = await updateVehicleOdometer({ companyId: company(), id, odometerKm });
  return res.data.vehicle_updateMany;
}

/** Km informado pelo MOTORISTA (limite de 5.000 km de salto por registro, no servidor). */
export async function dbReportOdometer(id: string, odometerKm: number): Promise<number> {
  const res = await reportOdometer({ companyId: company(), id, odometerKm });
  return res.data.vehicle_updateMany;
}

/** Veículos com a última posição conhecida (mapa da frota). */
export async function dbListVehiclePositions(): Promise<DbVehiclePosition[]> {
  const res = await listVehiclePositions({ companyId: company() }, FRESH);
  return res.data.vehicles;
}

/** Atualiza a última posição do veículo (modo motorista). 0 = veículo não é da empresa. */
export async function dbUpdateVehiclePosition(
  id: string,
  lat: number,
  lng: number,
  speedKmh?: number | null,
  at: string = new Date().toISOString(),
): Promise<number> {
  const res = await updateVehiclePosition({ companyId: company(), id, lat, lng, speedKmh: speedKmh ?? null, at });
  return res.data.vehicle_updateMany;
}

export async function dbListDrivers(): Promise<DbDriver[]> {
  const res = await listDrivers({ companyId: company() }, FRESH);
  return res.data.drivers;
}

export async function dbListTelemetryAlerts(limit = 20): Promise<DbAlert[]> {
  const res = await listTelemetryAlerts({ companyId: company(), limit }, FRESH);
  return res.data.telemetryAlerts;
}

export async function dbAddTelemetryAlert(vars: NoCompany<AddTelemetryAlertVariables>) {
  const res = await addTelemetryAlert({ ...vars, companyId: company() });
  return res.data.telemetryAlert_insert;
}

export async function dbAddVehicle(vars: NoCompany<AddVehicleVariables>) {
  const res = await addVehicle({ ...vars, companyId: company() });
  return res.data.vehicle_insert;
}

/** Resolve uma placa digitada para o id do veículo. undefined se não achar. */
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

// ---- viagens e abastecimentos -----------------------------------------------

export async function dbListTrips(limit = 50): Promise<DbTrip[]> {
  const res = await listTrips({ companyId: company(), limit }, FRESH);
  return res.data.trips;
}

export type DbMyTrip = MyTripsData['trips'][number];

/** Viagens que a PRÓPRIA pessoa lançou (histórico do motorista; qualquer cargo). */
export async function dbMyTrips(limit = 500): Promise<DbMyTrip[]> {
  const res = await myTrips({ companyId: company(), limit }, FRESH);
  return res.data.trips;
}

export async function dbListFuelEntries(limit = 50): Promise<DbFuelEntry[]> {
  const res = await listFuelEntries({ companyId: company(), limit }, FRESH);
  return res.data.fuelEntries;
}

/** Viagem lançada pela própria pessoa (motorista): o servidor só aceita o cadastro dela. */
export async function dbAddMyTrip(vars: NoCompany<AddMyTripVariables>) {
  const res = await addMyTrip({ ...vars, companyId: company() });
  return res.data.trip_insert;
}

// ---- vínculo login ↔ cadastro de motorista --------------------------------------

/** Cadastro de motorista ligado ao login de quem está usando (ou null). */
export async function dbMyDriver(): Promise<{ id: string; name: string; vehicle?: { id: string; plate: string } | null } | null> {
  const res = await myDriver({ companyId: company() }, FRESH);
  return res.data.drivers[0] ?? null;
}

/** Cria o próprio cadastro de motorista (só se ainda não houver um com o e-mail). */
export async function dbEnsureMyDriver(name: string) {
  await ensureMyDriver({ companyId: company(), name });
}

/** Cadastro de motorista novo, opcionalmente já ligado a um login (admin/gestor). */
export async function dbAddDriver(name: string, email?: string | null) {
  const res = await addDriver({ companyId: company(), name, email: email?.trim().toLowerCase() || null });
  return res.data.driver_insert;
}

/** Liga (ou desliga, com null) um cadastro de motorista a um login (admin/gestor). */
export async function dbLinkDriverEmail(id: string, email: string | null) {
  await linkDriverEmail({ companyId: company(), id, email: email?.trim().toLowerCase() || null });
}

export async function dbAddTrip(vars: NoCompany<AddTripVariables>) {
  const res = await addTrip({ ...vars, companyId: company() });
  return res.data.trip_insert;
}

export async function dbAddFuelEntry(vars: NoCompany<AddFuelEntryVariables>) {
  const res = await addFuelEntry({ ...vars, companyId: company() });
  return res.data.fuelEntry_insert;
}

// ---- caixa e contas ---------------------------------------------------------

export async function dbListFinanceEntries(limit = 50): Promise<DbFinanceEntry[]> {
  const res = await listFinanceEntries({ companyId: company(), limit }, FRESH);
  return res.data.financeEntries;
}

export async function dbAddFinanceEntry(vars: NoCompany<AddFinanceEntryVariables>) {
  const res = await addFinanceEntry({ ...vars, companyId: company() });
  return res.data.financeEntry_insert;
}

export async function dbListPayables(limit = 100): Promise<DbPayable[]> {
  const res = await listPayables({ companyId: company(), limit }, FRESH);
  return res.data.payables;
}

export async function dbAddPayable(vars: NoCompany<AddPayableVariables>) {
  const res = await addPayable({ ...vars, companyId: company() });
  return res.data.payable_insert;
}

/** Dá baixa na conta. O servidor só atualiza se a conta for da empresa. */
export async function dbMarkPayablePaid(id: string, paidAt: string) {
  const res = await markPayablePaid({ companyId: company(), id, paidAt });
  return res.data.payable_updateMany;
}

// ---- manutenção -------------------------------------------------------------

export async function dbListMaintenancePlans(): Promise<DbMaintenancePlan[]> {
  const res = await listMaintenancePlans({ companyId: company() }, FRESH);
  return res.data.maintenancePlans;
}

export async function dbListMaintenanceOrders(limit = 100): Promise<DbMaintenanceOrder[]> {
  const res = await listMaintenanceOrders({ companyId: company(), limit }, FRESH);
  return res.data.maintenanceOrders;
}

export async function dbAddMaintenancePlan(vars: NoCompany<AddMaintenancePlanVariables>) {
  const res = await addMaintenancePlan({ ...vars, companyId: company() });
  return res.data.maintenancePlan_insert;
}

export async function dbAddMaintenanceOrder(vars: NoCompany<AddMaintenanceOrderVariables>) {
  const res = await addMaintenanceOrder({ ...vars, companyId: company() });
  return res.data.maintenanceOrder_insert;
}

export async function dbDeleteMaintenancePlan(id: string) {
  const res = await deleteMaintenancePlan({ companyId: company(), id });
  return res.data.maintenancePlan_deleteMany;
}

// ---- documentos -------------------------------------------------------------

export async function dbListDocuments(): Promise<DbDocument[]> {
  const res = await listDocuments({ companyId: company() }, FRESH);
  return res.data.documents;
}

export async function dbAddDocument(vars: NoCompany<AddDocumentVariables>) {
  const res = await addDocument({ ...vars, companyId: company() });
  return res.data.document_insert;
}

export async function dbDeleteDocument(id: string) {
  const res = await deleteDocument({ companyId: company(), id });
  return res.data.document_deleteMany;
}
