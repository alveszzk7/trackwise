import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, ExecuteQueryOptions, MutationRef, MutationPromise } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface AcceptPrivacyData {
  member_update?: Member_Key | null;
  auditLog_insert: AuditLog_Key;
}

export interface AcceptPrivacyVariables {
  companyId: UUIDString;
  version: string;
}

export interface AddDocumentData {
  document_insert: Document_Key;
  auditLog_insert: AuditLog_Key;
}

export interface AddDocumentVariables {
  companyId: UUIDString;
  scope: string;
  type: string;
  label?: string | null;
  number?: string | null;
  dueDate: DateString;
  vehicleId?: UUIDString | null;
  driverId?: UUIDString | null;
}

export interface AddDriverData {
  driver_insert: Driver_Key;
  auditLog_insert: AuditLog_Key;
}

export interface AddDriverVariables {
  companyId: UUIDString;
  name: string;
  initials?: string | null;
  score?: number | null;
  vehicleId?: UUIDString | null;
  email?: string | null;
}

export interface AddFinanceEntryData {
  financeEntry_insert: FinanceEntry_Key;
  auditLog_insert: AuditLog_Key;
}

export interface AddFinanceEntryVariables {
  companyId: UUIDString;
  kind: string;
  category: string;
  amount: number;
  date: DateString;
  note?: string | null;
}

export interface AddFuelEntryData {
  fuelEntry_insert: FuelEntry_Key;
  auditLog_insert: AuditLog_Key;
}

export interface AddFuelEntryVariables {
  companyId: UUIDString;
  date: DateString;
  liters: number;
  pricePerLiter: number;
  totalCost: number;
  odometerKm?: number | null;
  station?: string | null;
  vehicleId?: UUIDString | null;
  tripId?: UUIDString | null;
}

export interface AddMaintenanceOrderData {
  maintenanceOrder_insert: MaintenanceOrder_Key;
  auditLog_insert: AuditLog_Key;
}

export interface AddMaintenanceOrderVariables {
  companyId: UUIDString;
  vehicleId?: UUIDString | null;
  type: string;
  date: DateString;
  odometerKm?: number | null;
  cost?: number | null;
  provider?: string | null;
  notes?: string | null;
}

export interface AddMaintenancePlanData {
  maintenancePlan_insert: MaintenancePlan_Key;
  auditLog_insert: AuditLog_Key;
}

export interface AddMaintenancePlanVariables {
  companyId: UUIDString;
  vehicleId?: UUIDString | null;
  type: string;
  label?: string | null;
  intervalKm?: number | null;
  intervalDays?: number | null;
}

export interface AddMyTripData {
  trip_insert: Trip_Key;
  auditLog_insert: AuditLog_Key;
}

export interface AddMyTripVariables {
  companyId: UUIDString;
  origin: string;
  destination: string;
  date: DateString;
  cargo?: string | null;
  status: string;
  distanceKm: number;
  odometerStart?: number | null;
  odometerEnd?: number | null;
  freightValue: number;
  tollCost?: number | null;
  otherCost?: number | null;
  vehicleId?: UUIDString | null;
  driverId?: UUIDString | null;
}

export interface AddPayableData {
  payable_insert: Payable_Key;
  auditLog_insert: AuditLog_Key;
}

export interface AddPayableVariables {
  companyId: UUIDString;
  kind: string;
  description: string;
  counterparty?: string | null;
  category?: string | null;
  amount: number;
  dueDate: DateString;
  vehicleId?: UUIDString | null;
}

export interface AddTelemetryAlertData {
  telemetryAlert_insert: TelemetryAlert_Key;
  auditLog_insert: AuditLog_Key;
}

export interface AddTelemetryAlertVariables {
  companyId: UUIDString;
  level: string;
  title: string;
  description?: string | null;
  vehicleId?: UUIDString | null;
}

export interface AddTripData {
  trip_insert: Trip_Key;
  auditLog_insert: AuditLog_Key;
}

export interface AddTripVariables {
  companyId: UUIDString;
  origin: string;
  destination: string;
  date: DateString;
  cargo?: string | null;
  status: string;
  distanceKm: number;
  odometerStart?: number | null;
  odometerEnd?: number | null;
  freightValue: number;
  tollCost?: number | null;
  otherCost?: number | null;
  vehicleId?: UUIDString | null;
  driverId?: UUIDString | null;
}

export interface AddVehicleData {
  vehicle_insert: Vehicle_Key;
  auditLog_insert: AuditLog_Key;
}

export interface AddVehicleVariables {
  companyId: UUIDString;
  plate: string;
  model: string;
  year?: string | null;
  status: string;
  odometerKm?: number | null;
}

export interface AuditLog_Key {
  id: UUIDString;
  __typename?: 'AuditLog_Key';
}

export interface ClaimFoundingCompanyData {
  company_upsert: Company_Key;
  member_upsert: Member_Key;
  vehicle_updateMany: number;
  driver_updateMany: number;
  financeEntry_updateMany: number;
  telemetryAlert_updateMany: number;
  payable_updateMany: number;
  trip_updateMany: number;
  document_updateMany: number;
  maintenancePlan_updateMany: number;
  maintenanceOrder_updateMany: number;
  fuelEntry_updateMany: number;
  auditLog_insert: AuditLog_Key;
}

export interface Company_Key {
  id: UUIDString;
  __typename?: 'Company_Key';
}

export interface CreateCompanyData {
  company_insert: Company_Key;
  member_insert: Member_Key;
  license_update?: License_Key | null;
  auditLog_insert: AuditLog_Key;
}

export interface CreateCompanyVariables {
  companyId: UUIDString;
  name: string;
  cnpj?: string | null;
  code: string;
  adminName?: string | null;
}

export interface DeleteDocumentData {
  document_deleteMany: number;
  auditLog_insert: AuditLog_Key;
}

export interface DeleteDocumentVariables {
  companyId: UUIDString;
  id: UUIDString;
}

export interface DeleteMaintenancePlanData {
  maintenancePlan_deleteMany: number;
  auditLog_insert: AuditLog_Key;
}

export interface DeleteMaintenancePlanVariables {
  companyId: UUIDString;
  id: UUIDString;
}

export interface DeleteMemberAsGestorData {
  member_delete?: Member_Key | null;
  auditLog_insert: AuditLog_Key;
}

export interface DeleteMemberAsGestorVariables {
  companyId: UUIDString;
  email: string;
}

export interface DeleteMemberData {
  member_delete?: Member_Key | null;
  auditLog_insert: AuditLog_Key;
}

export interface DeleteMemberVariables {
  companyId: UUIDString;
  email: string;
}

export interface Document_Key {
  id: UUIDString;
  __typename?: 'Document_Key';
}

export interface Driver_Key {
  id: UUIDString;
  __typename?: 'Driver_Key';
}

export interface EnsureMyDriverData {
  driver_insert: Driver_Key;
  auditLog_insert: AuditLog_Key;
}

export interface EnsureMyDriverVariables {
  companyId: UUIDString;
  name: string;
}

export interface FinanceEntry_Key {
  id: UUIDString;
  __typename?: 'FinanceEntry_Key';
}

export interface FuelEntry_Key {
  id: UUIDString;
  __typename?: 'FuelEntry_Key';
}

export interface IngestByDeviceData {
  vehicle_updateMany: number;
}

export interface IngestByDeviceVariables {
  imei: string;
  lat: number;
  lng: number;
  speedKmh?: number | null;
  at: TimestampString;
}

export interface IssueLicenseData {
  license_insert: License_Key;
}

export interface IssueLicenseVariables {
  code: string;
  note?: string | null;
}

export interface License_Key {
  code: string;
  __typename?: 'License_Key';
}

export interface LinkDriverEmailData {
  driver_updateMany: number;
  auditLog_insert: AuditLog_Key;
}

export interface LinkDriverEmailVariables {
  companyId: UUIDString;
  id: UUIDString;
  email?: string | null;
}

export interface ListAuditLogsData {
  auditLogs: ({
    id: UUIDString;
    at: TimestampString;
    actorEmail: string;
    action: string;
    target?: string | null;
    detail?: string | null;
    amount?: number | null;
    source: string;
    platform?: string | null;
    appVersion?: string | null;
  } & AuditLog_Key)[];
}

export interface ListAuditLogsVariables {
  companyId: UUIDString;
  limit?: number | null;
  actorEmail?: string | null;
  action?: string | null;
}

export interface ListDocumentsData {
  documents: ({
    id: UUIDString;
    scope: string;
    type: string;
    label?: string | null;
    number?: string | null;
    dueDate: DateString;
    issueDate?: DateString | null;
    notes?: string | null;
    vehicle?: {
      plate: string;
    };
    driver?: {
      name: string;
    };
  } & Document_Key)[];
}

export interface ListDocumentsVariables {
  companyId: UUIDString;
}

export interface ListDriversData {
  drivers: ({
    id: UUIDString;
    name: string;
    email?: string | null;
    score?: number | null;
    vehicle?: {
      plate: string;
    };
  } & Driver_Key)[];
}

export interface ListDriversVariables {
  companyId: UUIDString;
}

export interface ListFinanceEntriesData {
  financeEntries: ({
    id: UUIDString;
    kind: string;
    category: string;
    amount: number;
    date: DateString;
    note?: string | null;
    createdAt: TimestampString;
  } & FinanceEntry_Key)[];
}

export interface ListFinanceEntriesVariables {
  companyId: UUIDString;
  limit?: number | null;
}

export interface ListFuelEntriesData {
  fuelEntries: ({
    id: UUIDString;
    date: DateString;
    liters: number;
    pricePerLiter: number;
    totalCost: number;
    odometerKm?: number | null;
    station?: string | null;
    vehicle?: {
      plate: string;
    };
  } & FuelEntry_Key)[];
}

export interface ListFuelEntriesVariables {
  companyId: UUIDString;
  limit?: number | null;
}

export interface ListLicensesData {
  licenses: ({
    code: string;
    used: boolean;
    note?: string | null;
    usedByEmail?: string | null;
    usedAt?: TimestampString | null;
    createdAt: TimestampString;
  } & License_Key)[];
}

export interface ListLicensesVariables {
  limit?: number | null;
}

export interface ListMaintenanceOrdersData {
  maintenanceOrders: ({
    id: UUIDString;
    type: string;
    date: DateString;
    odometerKm?: number | null;
    cost?: number | null;
    provider?: string | null;
    notes?: string | null;
    vehicle?: {
      id: UUIDString;
      plate: string;
    } & Vehicle_Key;
  } & MaintenanceOrder_Key)[];
}

export interface ListMaintenanceOrdersVariables {
  companyId: UUIDString;
  limit?: number | null;
}

export interface ListMaintenancePlansData {
  maintenancePlans: ({
    id: UUIDString;
    type: string;
    label?: string | null;
    intervalKm?: number | null;
    intervalDays?: number | null;
    active?: boolean | null;
    vehicle?: {
      id: UUIDString;
      plate: string;
    } & Vehicle_Key;
  } & MaintenancePlan_Key)[];
}

export interface ListMaintenancePlansVariables {
  companyId: UUIDString;
}

export interface ListMembersData {
  members: ({
    email: string;
    name?: string | null;
    role: string;
    active: boolean;
    createdAt: TimestampString;
  })[];
}

export interface ListMembersVariables {
  companyId: UUIDString;
}

export interface ListPayablesData {
  payables: ({
    id: UUIDString;
    kind: string;
    description: string;
    counterparty?: string | null;
    category?: string | null;
    amount: number;
    dueDate: DateString;
    paidAt?: DateString | null;
    vehicle?: {
      plate: string;
    };
  } & Payable_Key)[];
}

export interface ListPayablesVariables {
  companyId: UUIDString;
  limit?: number | null;
}

export interface ListTelemetryAlertsData {
  telemetryAlerts: ({
    id: UUIDString;
    level: string;
    title: string;
    description?: string | null;
    at: TimestampString;
    vehicle?: {
      plate: string;
    };
  } & TelemetryAlert_Key)[];
}

export interface ListTelemetryAlertsVariables {
  companyId: UUIDString;
  limit?: number | null;
}

export interface ListTripsData {
  trips: ({
    id: UUIDString;
    origin: string;
    destination: string;
    date: DateString;
    cargo?: string | null;
    status: string;
    distanceKm: number;
    freightValue: number;
    tollCost?: number | null;
    otherCost?: number | null;
    vehicle?: {
      plate: string;
    };
    driver?: {
      name: string;
    };
    fuelEntries_on_trip: ({
      totalCost: number;
      liters: number;
    })[];
  } & Trip_Key)[];
}

export interface ListTripsVariables {
  companyId: UUIDString;
  limit?: number | null;
}

export interface ListVehiclePositionsData {
  vehicles: ({
    id: UUIDString;
    plate: string;
    model: string;
    status: string;
    lastLat?: number | null;
    lastLng?: number | null;
    lastSpeedKmh?: number | null;
    lastSeenAt?: TimestampString | null;
  } & Vehicle_Key)[];
}

export interface ListVehiclePositionsVariables {
  companyId: UUIDString;
}

export interface ListVehiclesData {
  vehicles: ({
    id: UUIDString;
    plate: string;
    model: string;
    status: string;
    odometerKm?: number | null;
    deviceId?: string | null;
  } & Vehicle_Key)[];
}

export interface ListVehiclesVariables {
  companyId: UUIDString;
}

export interface LogEventData {
  auditLog_insert: AuditLog_Key;
}

export interface LogEventVariables {
  companyId: UUIDString;
  action: string;
  target: string;
  detail: string;
  platform: string;
  appVersion: string;
}

export interface MaintenanceOrder_Key {
  id: UUIDString;
  __typename?: 'MaintenanceOrder_Key';
}

export interface MaintenancePlan_Key {
  id: UUIDString;
  __typename?: 'MaintenancePlan_Key';
}

export interface MarkPayablePaidData {
  payable_updateMany: number;
  auditLog_insert: AuditLog_Key;
}

export interface MarkPayablePaidVariables {
  companyId: UUIDString;
  id: UUIDString;
  paidAt: DateString;
}

export interface Member_Key {
  companyId: UUIDString;
  email: string;
  __typename?: 'Member_Key';
}

export interface MyDriverData {
  drivers: ({
    id: UUIDString;
    name: string;
    vehicle?: {
      id: UUIDString;
      plate: string;
    } & Vehicle_Key;
  } & Driver_Key)[];
}

export interface MyDriverVariables {
  companyId: UUIDString;
}

export interface MyMembershipsData {
  members: ({
    role: string;
    active: boolean;
    name?: string | null;
    privacyVersion?: string | null;
    company: {
      id: UUIDString;
      name: string;
    } & Company_Key;
  })[];
}

export interface MyTripsData {
  trips: ({
    id: UUIDString;
    date: DateString;
    origin: string;
    destination: string;
    distanceKm: number;
    status: string;
    vehicle?: {
      plate: string;
    };
  } & Trip_Key)[];
}

export interface MyTripsVariables {
  companyId: UUIDString;
  limit?: number | null;
}

export interface Payable_Key {
  id: UUIDString;
  __typename?: 'Payable_Key';
}

export interface ReportOdometerData {
  vehicle_updateMany: number;
  auditLog_insert: AuditLog_Key;
}

export interface ReportOdometerVariables {
  companyId: UUIDString;
  id: UUIDString;
  odometerKm: number;
}

export interface SetVehicleDeviceData {
  vehicle_updateMany: number;
  auditLog_insert: AuditLog_Key;
}

export interface SetVehicleDeviceVariables {
  companyId: UUIDString;
  id: UUIDString;
  deviceId?: string | null;
}

export interface TelemetryAlert_Key {
  id: UUIDString;
  __typename?: 'TelemetryAlert_Key';
}

export interface Trip_Key {
  id: UUIDString;
  __typename?: 'Trip_Key';
}

export interface UpdateVehicleOdometerData {
  vehicle_updateMany: number;
  auditLog_insert: AuditLog_Key;
}

export interface UpdateVehicleOdometerVariables {
  companyId: UUIDString;
  id: UUIDString;
  odometerKm: number;
}

export interface UpdateVehiclePositionData {
  vehicle_updateMany: number;
}

export interface UpdateVehiclePositionVariables {
  companyId: UUIDString;
  id: UUIDString;
  lat: number;
  lng: number;
  speedKmh?: number | null;
  at: TimestampString;
}

export interface UpsertMemberAsGestorData {
  member_upsert: Member_Key;
  auditLog_insert: AuditLog_Key;
}

export interface UpsertMemberAsGestorVariables {
  companyId: UUIDString;
  email: string;
  name?: string | null;
  role: string;
  active: boolean;
}

export interface UpsertMemberData {
  member_upsert: Member_Key;
  auditLog_insert: AuditLog_Key;
}

export interface UpsertMemberVariables {
  companyId: UUIDString;
  email: string;
  name?: string | null;
  role: string;
  active: boolean;
}

export interface Vehicle_Key {
  id: UUIDString;
  __typename?: 'Vehicle_Key';
}

interface CreateCompanyRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateCompanyVariables): MutationRef<CreateCompanyData, CreateCompanyVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateCompanyVariables): MutationRef<CreateCompanyData, CreateCompanyVariables>;
  operationName: string;
}
export const createCompanyRef: CreateCompanyRef;

export function createCompany(vars: CreateCompanyVariables): MutationPromise<CreateCompanyData, CreateCompanyVariables>;
export function createCompany(dc: DataConnect, vars: CreateCompanyVariables): MutationPromise<CreateCompanyData, CreateCompanyVariables>;

interface IssueLicenseRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: IssueLicenseVariables): MutationRef<IssueLicenseData, IssueLicenseVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: IssueLicenseVariables): MutationRef<IssueLicenseData, IssueLicenseVariables>;
  operationName: string;
}
export const issueLicenseRef: IssueLicenseRef;

export function issueLicense(vars: IssueLicenseVariables): MutationPromise<IssueLicenseData, IssueLicenseVariables>;
export function issueLicense(dc: DataConnect, vars: IssueLicenseVariables): MutationPromise<IssueLicenseData, IssueLicenseVariables>;

interface ClaimFoundingCompanyRef {
  /* Allow users to create refs without passing in DataConnect */
  (): MutationRef<ClaimFoundingCompanyData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): MutationRef<ClaimFoundingCompanyData, undefined>;
  operationName: string;
}
export const claimFoundingCompanyRef: ClaimFoundingCompanyRef;

export function claimFoundingCompany(): MutationPromise<ClaimFoundingCompanyData, undefined>;
export function claimFoundingCompany(dc: DataConnect): MutationPromise<ClaimFoundingCompanyData, undefined>;

interface UpsertMemberRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpsertMemberVariables): MutationRef<UpsertMemberData, UpsertMemberVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpsertMemberVariables): MutationRef<UpsertMemberData, UpsertMemberVariables>;
  operationName: string;
}
export const upsertMemberRef: UpsertMemberRef;

export function upsertMember(vars: UpsertMemberVariables): MutationPromise<UpsertMemberData, UpsertMemberVariables>;
export function upsertMember(dc: DataConnect, vars: UpsertMemberVariables): MutationPromise<UpsertMemberData, UpsertMemberVariables>;

interface DeleteMemberRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteMemberVariables): MutationRef<DeleteMemberData, DeleteMemberVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteMemberVariables): MutationRef<DeleteMemberData, DeleteMemberVariables>;
  operationName: string;
}
export const deleteMemberRef: DeleteMemberRef;

export function deleteMember(vars: DeleteMemberVariables): MutationPromise<DeleteMemberData, DeleteMemberVariables>;
export function deleteMember(dc: DataConnect, vars: DeleteMemberVariables): MutationPromise<DeleteMemberData, DeleteMemberVariables>;

interface DeleteMemberAsGestorRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteMemberAsGestorVariables): MutationRef<DeleteMemberAsGestorData, DeleteMemberAsGestorVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteMemberAsGestorVariables): MutationRef<DeleteMemberAsGestorData, DeleteMemberAsGestorVariables>;
  operationName: string;
}
export const deleteMemberAsGestorRef: DeleteMemberAsGestorRef;

export function deleteMemberAsGestor(vars: DeleteMemberAsGestorVariables): MutationPromise<DeleteMemberAsGestorData, DeleteMemberAsGestorVariables>;
export function deleteMemberAsGestor(dc: DataConnect, vars: DeleteMemberAsGestorVariables): MutationPromise<DeleteMemberAsGestorData, DeleteMemberAsGestorVariables>;

interface UpsertMemberAsGestorRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpsertMemberAsGestorVariables): MutationRef<UpsertMemberAsGestorData, UpsertMemberAsGestorVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpsertMemberAsGestorVariables): MutationRef<UpsertMemberAsGestorData, UpsertMemberAsGestorVariables>;
  operationName: string;
}
export const upsertMemberAsGestorRef: UpsertMemberAsGestorRef;

export function upsertMemberAsGestor(vars: UpsertMemberAsGestorVariables): MutationPromise<UpsertMemberAsGestorData, UpsertMemberAsGestorVariables>;
export function upsertMemberAsGestor(dc: DataConnect, vars: UpsertMemberAsGestorVariables): MutationPromise<UpsertMemberAsGestorData, UpsertMemberAsGestorVariables>;

interface AddFinanceEntryRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddFinanceEntryVariables): MutationRef<AddFinanceEntryData, AddFinanceEntryVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AddFinanceEntryVariables): MutationRef<AddFinanceEntryData, AddFinanceEntryVariables>;
  operationName: string;
}
export const addFinanceEntryRef: AddFinanceEntryRef;

export function addFinanceEntry(vars: AddFinanceEntryVariables): MutationPromise<AddFinanceEntryData, AddFinanceEntryVariables>;
export function addFinanceEntry(dc: DataConnect, vars: AddFinanceEntryVariables): MutationPromise<AddFinanceEntryData, AddFinanceEntryVariables>;

interface AddPayableRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddPayableVariables): MutationRef<AddPayableData, AddPayableVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AddPayableVariables): MutationRef<AddPayableData, AddPayableVariables>;
  operationName: string;
}
export const addPayableRef: AddPayableRef;

export function addPayable(vars: AddPayableVariables): MutationPromise<AddPayableData, AddPayableVariables>;
export function addPayable(dc: DataConnect, vars: AddPayableVariables): MutationPromise<AddPayableData, AddPayableVariables>;

interface MarkPayablePaidRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: MarkPayablePaidVariables): MutationRef<MarkPayablePaidData, MarkPayablePaidVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: MarkPayablePaidVariables): MutationRef<MarkPayablePaidData, MarkPayablePaidVariables>;
  operationName: string;
}
export const markPayablePaidRef: MarkPayablePaidRef;

export function markPayablePaid(vars: MarkPayablePaidVariables): MutationPromise<MarkPayablePaidData, MarkPayablePaidVariables>;
export function markPayablePaid(dc: DataConnect, vars: MarkPayablePaidVariables): MutationPromise<MarkPayablePaidData, MarkPayablePaidVariables>;

interface AddVehicleRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddVehicleVariables): MutationRef<AddVehicleData, AddVehicleVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AddVehicleVariables): MutationRef<AddVehicleData, AddVehicleVariables>;
  operationName: string;
}
export const addVehicleRef: AddVehicleRef;

export function addVehicle(vars: AddVehicleVariables): MutationPromise<AddVehicleData, AddVehicleVariables>;
export function addVehicle(dc: DataConnect, vars: AddVehicleVariables): MutationPromise<AddVehicleData, AddVehicleVariables>;

interface AddDriverRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddDriverVariables): MutationRef<AddDriverData, AddDriverVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AddDriverVariables): MutationRef<AddDriverData, AddDriverVariables>;
  operationName: string;
}
export const addDriverRef: AddDriverRef;

export function addDriver(vars: AddDriverVariables): MutationPromise<AddDriverData, AddDriverVariables>;
export function addDriver(dc: DataConnect, vars: AddDriverVariables): MutationPromise<AddDriverData, AddDriverVariables>;

interface LinkDriverEmailRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: LinkDriverEmailVariables): MutationRef<LinkDriverEmailData, LinkDriverEmailVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: LinkDriverEmailVariables): MutationRef<LinkDriverEmailData, LinkDriverEmailVariables>;
  operationName: string;
}
export const linkDriverEmailRef: LinkDriverEmailRef;

export function linkDriverEmail(vars: LinkDriverEmailVariables): MutationPromise<LinkDriverEmailData, LinkDriverEmailVariables>;
export function linkDriverEmail(dc: DataConnect, vars: LinkDriverEmailVariables): MutationPromise<LinkDriverEmailData, LinkDriverEmailVariables>;

interface EnsureMyDriverRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: EnsureMyDriverVariables): MutationRef<EnsureMyDriverData, EnsureMyDriverVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: EnsureMyDriverVariables): MutationRef<EnsureMyDriverData, EnsureMyDriverVariables>;
  operationName: string;
}
export const ensureMyDriverRef: EnsureMyDriverRef;

export function ensureMyDriver(vars: EnsureMyDriverVariables): MutationPromise<EnsureMyDriverData, EnsureMyDriverVariables>;
export function ensureMyDriver(dc: DataConnect, vars: EnsureMyDriverVariables): MutationPromise<EnsureMyDriverData, EnsureMyDriverVariables>;

interface AddTelemetryAlertRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddTelemetryAlertVariables): MutationRef<AddTelemetryAlertData, AddTelemetryAlertVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AddTelemetryAlertVariables): MutationRef<AddTelemetryAlertData, AddTelemetryAlertVariables>;
  operationName: string;
}
export const addTelemetryAlertRef: AddTelemetryAlertRef;

export function addTelemetryAlert(vars: AddTelemetryAlertVariables): MutationPromise<AddTelemetryAlertData, AddTelemetryAlertVariables>;
export function addTelemetryAlert(dc: DataConnect, vars: AddTelemetryAlertVariables): MutationPromise<AddTelemetryAlertData, AddTelemetryAlertVariables>;

interface AddDocumentRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddDocumentVariables): MutationRef<AddDocumentData, AddDocumentVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AddDocumentVariables): MutationRef<AddDocumentData, AddDocumentVariables>;
  operationName: string;
}
export const addDocumentRef: AddDocumentRef;

export function addDocument(vars: AddDocumentVariables): MutationPromise<AddDocumentData, AddDocumentVariables>;
export function addDocument(dc: DataConnect, vars: AddDocumentVariables): MutationPromise<AddDocumentData, AddDocumentVariables>;

interface DeleteDocumentRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteDocumentVariables): MutationRef<DeleteDocumentData, DeleteDocumentVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteDocumentVariables): MutationRef<DeleteDocumentData, DeleteDocumentVariables>;
  operationName: string;
}
export const deleteDocumentRef: DeleteDocumentRef;

export function deleteDocument(vars: DeleteDocumentVariables): MutationPromise<DeleteDocumentData, DeleteDocumentVariables>;
export function deleteDocument(dc: DataConnect, vars: DeleteDocumentVariables): MutationPromise<DeleteDocumentData, DeleteDocumentVariables>;

interface AddMaintenancePlanRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddMaintenancePlanVariables): MutationRef<AddMaintenancePlanData, AddMaintenancePlanVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AddMaintenancePlanVariables): MutationRef<AddMaintenancePlanData, AddMaintenancePlanVariables>;
  operationName: string;
}
export const addMaintenancePlanRef: AddMaintenancePlanRef;

export function addMaintenancePlan(vars: AddMaintenancePlanVariables): MutationPromise<AddMaintenancePlanData, AddMaintenancePlanVariables>;
export function addMaintenancePlan(dc: DataConnect, vars: AddMaintenancePlanVariables): MutationPromise<AddMaintenancePlanData, AddMaintenancePlanVariables>;

interface AddMaintenanceOrderRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddMaintenanceOrderVariables): MutationRef<AddMaintenanceOrderData, AddMaintenanceOrderVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AddMaintenanceOrderVariables): MutationRef<AddMaintenanceOrderData, AddMaintenanceOrderVariables>;
  operationName: string;
}
export const addMaintenanceOrderRef: AddMaintenanceOrderRef;

export function addMaintenanceOrder(vars: AddMaintenanceOrderVariables): MutationPromise<AddMaintenanceOrderData, AddMaintenanceOrderVariables>;
export function addMaintenanceOrder(dc: DataConnect, vars: AddMaintenanceOrderVariables): MutationPromise<AddMaintenanceOrderData, AddMaintenanceOrderVariables>;

interface DeleteMaintenancePlanRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteMaintenancePlanVariables): MutationRef<DeleteMaintenancePlanData, DeleteMaintenancePlanVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteMaintenancePlanVariables): MutationRef<DeleteMaintenancePlanData, DeleteMaintenancePlanVariables>;
  operationName: string;
}
export const deleteMaintenancePlanRef: DeleteMaintenancePlanRef;

export function deleteMaintenancePlan(vars: DeleteMaintenancePlanVariables): MutationPromise<DeleteMaintenancePlanData, DeleteMaintenancePlanVariables>;
export function deleteMaintenancePlan(dc: DataConnect, vars: DeleteMaintenancePlanVariables): MutationPromise<DeleteMaintenancePlanData, DeleteMaintenancePlanVariables>;

interface SetVehicleDeviceRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: SetVehicleDeviceVariables): MutationRef<SetVehicleDeviceData, SetVehicleDeviceVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: SetVehicleDeviceVariables): MutationRef<SetVehicleDeviceData, SetVehicleDeviceVariables>;
  operationName: string;
}
export const setVehicleDeviceRef: SetVehicleDeviceRef;

export function setVehicleDevice(vars: SetVehicleDeviceVariables): MutationPromise<SetVehicleDeviceData, SetVehicleDeviceVariables>;
export function setVehicleDevice(dc: DataConnect, vars: SetVehicleDeviceVariables): MutationPromise<SetVehicleDeviceData, SetVehicleDeviceVariables>;

interface AddTripRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddTripVariables): MutationRef<AddTripData, AddTripVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AddTripVariables): MutationRef<AddTripData, AddTripVariables>;
  operationName: string;
}
export const addTripRef: AddTripRef;

export function addTrip(vars: AddTripVariables): MutationPromise<AddTripData, AddTripVariables>;
export function addTrip(dc: DataConnect, vars: AddTripVariables): MutationPromise<AddTripData, AddTripVariables>;

interface AddMyTripRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddMyTripVariables): MutationRef<AddMyTripData, AddMyTripVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AddMyTripVariables): MutationRef<AddMyTripData, AddMyTripVariables>;
  operationName: string;
}
export const addMyTripRef: AddMyTripRef;

export function addMyTrip(vars: AddMyTripVariables): MutationPromise<AddMyTripData, AddMyTripVariables>;
export function addMyTrip(dc: DataConnect, vars: AddMyTripVariables): MutationPromise<AddMyTripData, AddMyTripVariables>;

interface AddFuelEntryRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddFuelEntryVariables): MutationRef<AddFuelEntryData, AddFuelEntryVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AddFuelEntryVariables): MutationRef<AddFuelEntryData, AddFuelEntryVariables>;
  operationName: string;
}
export const addFuelEntryRef: AddFuelEntryRef;

export function addFuelEntry(vars: AddFuelEntryVariables): MutationPromise<AddFuelEntryData, AddFuelEntryVariables>;
export function addFuelEntry(dc: DataConnect, vars: AddFuelEntryVariables): MutationPromise<AddFuelEntryData, AddFuelEntryVariables>;

interface UpdateVehicleOdometerRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateVehicleOdometerVariables): MutationRef<UpdateVehicleOdometerData, UpdateVehicleOdometerVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateVehicleOdometerVariables): MutationRef<UpdateVehicleOdometerData, UpdateVehicleOdometerVariables>;
  operationName: string;
}
export const updateVehicleOdometerRef: UpdateVehicleOdometerRef;

export function updateVehicleOdometer(vars: UpdateVehicleOdometerVariables): MutationPromise<UpdateVehicleOdometerData, UpdateVehicleOdometerVariables>;
export function updateVehicleOdometer(dc: DataConnect, vars: UpdateVehicleOdometerVariables): MutationPromise<UpdateVehicleOdometerData, UpdateVehicleOdometerVariables>;

interface ReportOdometerRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ReportOdometerVariables): MutationRef<ReportOdometerData, ReportOdometerVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ReportOdometerVariables): MutationRef<ReportOdometerData, ReportOdometerVariables>;
  operationName: string;
}
export const reportOdometerRef: ReportOdometerRef;

export function reportOdometer(vars: ReportOdometerVariables): MutationPromise<ReportOdometerData, ReportOdometerVariables>;
export function reportOdometer(dc: DataConnect, vars: ReportOdometerVariables): MutationPromise<ReportOdometerData, ReportOdometerVariables>;

interface UpdateVehiclePositionRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateVehiclePositionVariables): MutationRef<UpdateVehiclePositionData, UpdateVehiclePositionVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateVehiclePositionVariables): MutationRef<UpdateVehiclePositionData, UpdateVehiclePositionVariables>;
  operationName: string;
}
export const updateVehiclePositionRef: UpdateVehiclePositionRef;

export function updateVehiclePosition(vars: UpdateVehiclePositionVariables): MutationPromise<UpdateVehiclePositionData, UpdateVehiclePositionVariables>;
export function updateVehiclePosition(dc: DataConnect, vars: UpdateVehiclePositionVariables): MutationPromise<UpdateVehiclePositionData, UpdateVehiclePositionVariables>;

interface IngestByDeviceRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: IngestByDeviceVariables): MutationRef<IngestByDeviceData, IngestByDeviceVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: IngestByDeviceVariables): MutationRef<IngestByDeviceData, IngestByDeviceVariables>;
  operationName: string;
}
export const ingestByDeviceRef: IngestByDeviceRef;

export function ingestByDevice(vars: IngestByDeviceVariables): MutationPromise<IngestByDeviceData, IngestByDeviceVariables>;
export function ingestByDevice(dc: DataConnect, vars: IngestByDeviceVariables): MutationPromise<IngestByDeviceData, IngestByDeviceVariables>;

interface LogEventRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: LogEventVariables): MutationRef<LogEventData, LogEventVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: LogEventVariables): MutationRef<LogEventData, LogEventVariables>;
  operationName: string;
}
export const logEventRef: LogEventRef;

export function logEvent(vars: LogEventVariables): MutationPromise<LogEventData, LogEventVariables>;
export function logEvent(dc: DataConnect, vars: LogEventVariables): MutationPromise<LogEventData, LogEventVariables>;

interface AcceptPrivacyRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AcceptPrivacyVariables): MutationRef<AcceptPrivacyData, AcceptPrivacyVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AcceptPrivacyVariables): MutationRef<AcceptPrivacyData, AcceptPrivacyVariables>;
  operationName: string;
}
export const acceptPrivacyRef: AcceptPrivacyRef;

export function acceptPrivacy(vars: AcceptPrivacyVariables): MutationPromise<AcceptPrivacyData, AcceptPrivacyVariables>;
export function acceptPrivacy(dc: DataConnect, vars: AcceptPrivacyVariables): MutationPromise<AcceptPrivacyData, AcceptPrivacyVariables>;

interface MyMembershipsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<MyMembershipsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<MyMembershipsData, undefined>;
  operationName: string;
}
export const myMembershipsRef: MyMembershipsRef;

export function myMemberships(options?: ExecuteQueryOptions): QueryPromise<MyMembershipsData, undefined>;
export function myMemberships(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<MyMembershipsData, undefined>;

interface ListLicensesRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: ListLicensesVariables): QueryRef<ListLicensesData, ListLicensesVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: ListLicensesVariables): QueryRef<ListLicensesData, ListLicensesVariables>;
  operationName: string;
}
export const listLicensesRef: ListLicensesRef;

export function listLicenses(vars?: ListLicensesVariables, options?: ExecuteQueryOptions): QueryPromise<ListLicensesData, ListLicensesVariables>;
export function listLicenses(dc: DataConnect, vars?: ListLicensesVariables, options?: ExecuteQueryOptions): QueryPromise<ListLicensesData, ListLicensesVariables>;

interface ListMembersRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListMembersVariables): QueryRef<ListMembersData, ListMembersVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListMembersVariables): QueryRef<ListMembersData, ListMembersVariables>;
  operationName: string;
}
export const listMembersRef: ListMembersRef;

export function listMembers(vars: ListMembersVariables, options?: ExecuteQueryOptions): QueryPromise<ListMembersData, ListMembersVariables>;
export function listMembers(dc: DataConnect, vars: ListMembersVariables, options?: ExecuteQueryOptions): QueryPromise<ListMembersData, ListMembersVariables>;

interface ListVehiclesRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListVehiclesVariables): QueryRef<ListVehiclesData, ListVehiclesVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListVehiclesVariables): QueryRef<ListVehiclesData, ListVehiclesVariables>;
  operationName: string;
}
export const listVehiclesRef: ListVehiclesRef;

export function listVehicles(vars: ListVehiclesVariables, options?: ExecuteQueryOptions): QueryPromise<ListVehiclesData, ListVehiclesVariables>;
export function listVehicles(dc: DataConnect, vars: ListVehiclesVariables, options?: ExecuteQueryOptions): QueryPromise<ListVehiclesData, ListVehiclesVariables>;

interface ListVehiclePositionsRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListVehiclePositionsVariables): QueryRef<ListVehiclePositionsData, ListVehiclePositionsVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListVehiclePositionsVariables): QueryRef<ListVehiclePositionsData, ListVehiclePositionsVariables>;
  operationName: string;
}
export const listVehiclePositionsRef: ListVehiclePositionsRef;

export function listVehiclePositions(vars: ListVehiclePositionsVariables, options?: ExecuteQueryOptions): QueryPromise<ListVehiclePositionsData, ListVehiclePositionsVariables>;
export function listVehiclePositions(dc: DataConnect, vars: ListVehiclePositionsVariables, options?: ExecuteQueryOptions): QueryPromise<ListVehiclePositionsData, ListVehiclePositionsVariables>;

interface ListDriversRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListDriversVariables): QueryRef<ListDriversData, ListDriversVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListDriversVariables): QueryRef<ListDriversData, ListDriversVariables>;
  operationName: string;
}
export const listDriversRef: ListDriversRef;

export function listDrivers(vars: ListDriversVariables, options?: ExecuteQueryOptions): QueryPromise<ListDriversData, ListDriversVariables>;
export function listDrivers(dc: DataConnect, vars: ListDriversVariables, options?: ExecuteQueryOptions): QueryPromise<ListDriversData, ListDriversVariables>;

interface ListFinanceEntriesRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListFinanceEntriesVariables): QueryRef<ListFinanceEntriesData, ListFinanceEntriesVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListFinanceEntriesVariables): QueryRef<ListFinanceEntriesData, ListFinanceEntriesVariables>;
  operationName: string;
}
export const listFinanceEntriesRef: ListFinanceEntriesRef;

export function listFinanceEntries(vars: ListFinanceEntriesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFinanceEntriesData, ListFinanceEntriesVariables>;
export function listFinanceEntries(dc: DataConnect, vars: ListFinanceEntriesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFinanceEntriesData, ListFinanceEntriesVariables>;

interface ListTripsRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListTripsVariables): QueryRef<ListTripsData, ListTripsVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListTripsVariables): QueryRef<ListTripsData, ListTripsVariables>;
  operationName: string;
}
export const listTripsRef: ListTripsRef;

export function listTrips(vars: ListTripsVariables, options?: ExecuteQueryOptions): QueryPromise<ListTripsData, ListTripsVariables>;
export function listTrips(dc: DataConnect, vars: ListTripsVariables, options?: ExecuteQueryOptions): QueryPromise<ListTripsData, ListTripsVariables>;

interface MyDriverRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: MyDriverVariables): QueryRef<MyDriverData, MyDriverVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: MyDriverVariables): QueryRef<MyDriverData, MyDriverVariables>;
  operationName: string;
}
export const myDriverRef: MyDriverRef;

export function myDriver(vars: MyDriverVariables, options?: ExecuteQueryOptions): QueryPromise<MyDriverData, MyDriverVariables>;
export function myDriver(dc: DataConnect, vars: MyDriverVariables, options?: ExecuteQueryOptions): QueryPromise<MyDriverData, MyDriverVariables>;

interface MyTripsRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: MyTripsVariables): QueryRef<MyTripsData, MyTripsVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: MyTripsVariables): QueryRef<MyTripsData, MyTripsVariables>;
  operationName: string;
}
export const myTripsRef: MyTripsRef;

export function myTrips(vars: MyTripsVariables, options?: ExecuteQueryOptions): QueryPromise<MyTripsData, MyTripsVariables>;
export function myTrips(dc: DataConnect, vars: MyTripsVariables, options?: ExecuteQueryOptions): QueryPromise<MyTripsData, MyTripsVariables>;

interface ListFuelEntriesRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListFuelEntriesVariables): QueryRef<ListFuelEntriesData, ListFuelEntriesVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListFuelEntriesVariables): QueryRef<ListFuelEntriesData, ListFuelEntriesVariables>;
  operationName: string;
}
export const listFuelEntriesRef: ListFuelEntriesRef;

export function listFuelEntries(vars: ListFuelEntriesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFuelEntriesData, ListFuelEntriesVariables>;
export function listFuelEntries(dc: DataConnect, vars: ListFuelEntriesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFuelEntriesData, ListFuelEntriesVariables>;

interface ListTelemetryAlertsRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListTelemetryAlertsVariables): QueryRef<ListTelemetryAlertsData, ListTelemetryAlertsVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListTelemetryAlertsVariables): QueryRef<ListTelemetryAlertsData, ListTelemetryAlertsVariables>;
  operationName: string;
}
export const listTelemetryAlertsRef: ListTelemetryAlertsRef;

export function listTelemetryAlerts(vars: ListTelemetryAlertsVariables, options?: ExecuteQueryOptions): QueryPromise<ListTelemetryAlertsData, ListTelemetryAlertsVariables>;
export function listTelemetryAlerts(dc: DataConnect, vars: ListTelemetryAlertsVariables, options?: ExecuteQueryOptions): QueryPromise<ListTelemetryAlertsData, ListTelemetryAlertsVariables>;

interface ListDocumentsRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListDocumentsVariables): QueryRef<ListDocumentsData, ListDocumentsVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListDocumentsVariables): QueryRef<ListDocumentsData, ListDocumentsVariables>;
  operationName: string;
}
export const listDocumentsRef: ListDocumentsRef;

export function listDocuments(vars: ListDocumentsVariables, options?: ExecuteQueryOptions): QueryPromise<ListDocumentsData, ListDocumentsVariables>;
export function listDocuments(dc: DataConnect, vars: ListDocumentsVariables, options?: ExecuteQueryOptions): QueryPromise<ListDocumentsData, ListDocumentsVariables>;

interface ListMaintenancePlansRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListMaintenancePlansVariables): QueryRef<ListMaintenancePlansData, ListMaintenancePlansVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListMaintenancePlansVariables): QueryRef<ListMaintenancePlansData, ListMaintenancePlansVariables>;
  operationName: string;
}
export const listMaintenancePlansRef: ListMaintenancePlansRef;

export function listMaintenancePlans(vars: ListMaintenancePlansVariables, options?: ExecuteQueryOptions): QueryPromise<ListMaintenancePlansData, ListMaintenancePlansVariables>;
export function listMaintenancePlans(dc: DataConnect, vars: ListMaintenancePlansVariables, options?: ExecuteQueryOptions): QueryPromise<ListMaintenancePlansData, ListMaintenancePlansVariables>;

interface ListMaintenanceOrdersRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListMaintenanceOrdersVariables): QueryRef<ListMaintenanceOrdersData, ListMaintenanceOrdersVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListMaintenanceOrdersVariables): QueryRef<ListMaintenanceOrdersData, ListMaintenanceOrdersVariables>;
  operationName: string;
}
export const listMaintenanceOrdersRef: ListMaintenanceOrdersRef;

export function listMaintenanceOrders(vars: ListMaintenanceOrdersVariables, options?: ExecuteQueryOptions): QueryPromise<ListMaintenanceOrdersData, ListMaintenanceOrdersVariables>;
export function listMaintenanceOrders(dc: DataConnect, vars: ListMaintenanceOrdersVariables, options?: ExecuteQueryOptions): QueryPromise<ListMaintenanceOrdersData, ListMaintenanceOrdersVariables>;

interface ListPayablesRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListPayablesVariables): QueryRef<ListPayablesData, ListPayablesVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListPayablesVariables): QueryRef<ListPayablesData, ListPayablesVariables>;
  operationName: string;
}
export const listPayablesRef: ListPayablesRef;

export function listPayables(vars: ListPayablesVariables, options?: ExecuteQueryOptions): QueryPromise<ListPayablesData, ListPayablesVariables>;
export function listPayables(dc: DataConnect, vars: ListPayablesVariables, options?: ExecuteQueryOptions): QueryPromise<ListPayablesData, ListPayablesVariables>;

interface ListAuditLogsRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListAuditLogsVariables): QueryRef<ListAuditLogsData, ListAuditLogsVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListAuditLogsVariables): QueryRef<ListAuditLogsData, ListAuditLogsVariables>;
  operationName: string;
}
export const listAuditLogsRef: ListAuditLogsRef;

export function listAuditLogs(vars: ListAuditLogsVariables, options?: ExecuteQueryOptions): QueryPromise<ListAuditLogsData, ListAuditLogsVariables>;
export function listAuditLogs(dc: DataConnect, vars: ListAuditLogsVariables, options?: ExecuteQueryOptions): QueryPromise<ListAuditLogsData, ListAuditLogsVariables>;

