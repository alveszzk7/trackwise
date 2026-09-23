import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, ExecuteQueryOptions, MutationRef, MutationPromise } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface AddDriverData {
  driver_insert: Driver_Key;
}

export interface AddDriverVariables {
  name: string;
  initials?: string | null;
  score?: number | null;
  vehicleId?: UUIDString | null;
}

export interface AddFinanceEntryData {
  financeEntry_insert: FinanceEntry_Key;
}

export interface AddFinanceEntryVariables {
  kind: string;
  category: string;
  amount: number;
  date: DateString;
  note?: string | null;
}

export interface AddTelemetryAlertData {
  telemetryAlert_insert: TelemetryAlert_Key;
}

export interface AddTelemetryAlertVariables {
  level: string;
  title: string;
  description?: string | null;
}

export interface AddVehicleData {
  vehicle_insert: Vehicle_Key;
}

export interface AddVehicleVariables {
  plate: string;
  model: string;
  year?: string | null;
  status: string;
  odometerKm?: number | null;
}

export interface ClearAllData {
  financeEntry_deleteMany: number;
  telemetryAlert_deleteMany: number;
  driver_deleteMany: number;
  vehicle_deleteMany: number;
}

export interface Driver_Key {
  id: UUIDString;
  __typename?: 'Driver_Key';
}

export interface FinanceEntry_Key {
  id: UUIDString;
  __typename?: 'FinanceEntry_Key';
}

export interface ListDriversData {
  drivers: ({
    id: UUIDString;
    name: string;
    score?: number | null;
    vehicle?: {
      plate: string;
    };
  } & Driver_Key)[];
}

export interface ListFinanceEntriesData {
  financeEntries: ({
    id: UUIDString;
    kind: string;
    category: string;
    amount: number;
    date: DateString;
  } & FinanceEntry_Key)[];
}

export interface ListFinanceEntriesVariables {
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
  limit?: number | null;
}

export interface ListVehiclesData {
  vehicles: ({
    id: UUIDString;
    plate: string;
    model: string;
    status: string;
    odometerKm?: number | null;
  } & Vehicle_Key)[];
}

export interface TelemetryAlert_Key {
  id: UUIDString;
  __typename?: 'TelemetryAlert_Key';
}

export interface Vehicle_Key {
  id: UUIDString;
  __typename?: 'Vehicle_Key';
}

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

interface ClearAllRef {
  /* Allow users to create refs without passing in DataConnect */
  (): MutationRef<ClearAllData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): MutationRef<ClearAllData, undefined>;
  operationName: string;
}
export const clearAllRef: ClearAllRef;

export function clearAll(): MutationPromise<ClearAllData, undefined>;
export function clearAll(dc: DataConnect): MutationPromise<ClearAllData, undefined>;

interface ListVehiclesRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListVehiclesData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListVehiclesData, undefined>;
  operationName: string;
}
export const listVehiclesRef: ListVehiclesRef;

export function listVehicles(options?: ExecuteQueryOptions): QueryPromise<ListVehiclesData, undefined>;
export function listVehicles(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListVehiclesData, undefined>;

interface ListDriversRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListDriversData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListDriversData, undefined>;
  operationName: string;
}
export const listDriversRef: ListDriversRef;

export function listDrivers(options?: ExecuteQueryOptions): QueryPromise<ListDriversData, undefined>;
export function listDrivers(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListDriversData, undefined>;

interface ListFinanceEntriesRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: ListFinanceEntriesVariables): QueryRef<ListFinanceEntriesData, ListFinanceEntriesVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: ListFinanceEntriesVariables): QueryRef<ListFinanceEntriesData, ListFinanceEntriesVariables>;
  operationName: string;
}
export const listFinanceEntriesRef: ListFinanceEntriesRef;

export function listFinanceEntries(vars?: ListFinanceEntriesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFinanceEntriesData, ListFinanceEntriesVariables>;
export function listFinanceEntries(dc: DataConnect, vars?: ListFinanceEntriesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFinanceEntriesData, ListFinanceEntriesVariables>;

interface ListTelemetryAlertsRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: ListTelemetryAlertsVariables): QueryRef<ListTelemetryAlertsData, ListTelemetryAlertsVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: ListTelemetryAlertsVariables): QueryRef<ListTelemetryAlertsData, ListTelemetryAlertsVariables>;
  operationName: string;
}
export const listTelemetryAlertsRef: ListTelemetryAlertsRef;

export function listTelemetryAlerts(vars?: ListTelemetryAlertsVariables, options?: ExecuteQueryOptions): QueryPromise<ListTelemetryAlertsData, ListTelemetryAlertsVariables>;
export function listTelemetryAlerts(dc: DataConnect, vars?: ListTelemetryAlertsVariables, options?: ExecuteQueryOptions): QueryPromise<ListTelemetryAlertsData, ListTelemetryAlertsVariables>;

