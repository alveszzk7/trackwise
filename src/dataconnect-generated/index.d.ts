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

export interface AddFuelEntryData {
  fuelEntry_insert: FuelEntry_Key;
}

export interface AddFuelEntryVariables {
  date: DateString;
  liters: number;
  pricePerLiter: number;
  totalCost: number;
  odometerKm?: number | null;
  station?: string | null;
  vehicleId?: UUIDString | null;
  tripId?: UUIDString | null;
}

export interface AddPayableData {
  payable_insert: Payable_Key;
}

export interface AddPayableVariables {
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
}

export interface AddTelemetryAlertVariables {
  level: string;
  title: string;
  description?: string | null;
  vehicleId?: UUIDString | null;
}

export interface AddTripData {
  trip_insert: Trip_Key;
}

export interface AddTripVariables {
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
}

export interface AddVehicleVariables {
  plate: string;
  model: string;
  year?: string | null;
  status: string;
  odometerKm?: number | null;
}

export interface AddDocumentData {
  document_insert: Document_Key;
}
export interface AddDocumentVariables {
  scope: string;
  type: string;
  label?: string | null;
  number?: string | null;
  dueDate: DateString;
  vehicleId?: UUIDString | null;
  driverId?: UUIDString | null;
}
export interface DeleteDocumentData {
  document_deleteMany: number;
}
export interface DeleteDocumentVariables {
  id: UUIDString;
}
export interface Document_Key {
  id: UUIDString;
  __typename?: 'Document_Key';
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
    vehicle?: { plate: string };
    driver?: { name: string };
  } & Document_Key)[];
}

export interface AddMaintenancePlanData {
  maintenancePlan_insert: MaintenancePlan_Key;
}
export interface AddMaintenancePlanVariables {
  vehicleId?: UUIDString | null;
  type: string;
  label?: string | null;
  intervalKm?: number | null;
  intervalDays?: number | null;
}
export interface AddMaintenanceOrderData {
  maintenanceOrder_insert: MaintenanceOrder_Key;
}
export interface AddMaintenanceOrderVariables {
  vehicleId?: UUIDString | null;
  type: string;
  date: DateString;
  odometerKm?: number | null;
  cost?: number | null;
  provider?: string | null;
  notes?: string | null;
}
export interface DeleteMaintenancePlanData {
  maintenancePlan_deleteMany: number;
}
export interface DeleteMaintenancePlanVariables {
  id: UUIDString;
}
export interface MaintenancePlan_Key {
  id: UUIDString;
  __typename?: 'MaintenancePlan_Key';
}
export interface MaintenanceOrder_Key {
  id: UUIDString;
  __typename?: 'MaintenanceOrder_Key';
}
export interface ListMaintenancePlansData {
  maintenancePlans: ({
    id: UUIDString;
    type: string;
    label?: string | null;
    intervalKm?: number | null;
    intervalDays?: number | null;
    active?: boolean | null;
    vehicle?: { id: UUIDString; plate: string };
  } & MaintenancePlan_Key)[];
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
    vehicle?: { id: UUIDString; plate: string };
  } & MaintenanceOrder_Key)[];
}
export interface ListMaintenanceOrdersVariables {
  limit?: number | null;
}

export interface Driver_Key {
  id: UUIDString;
  __typename?: 'Driver_Key';
}

export interface FinanceEntry_Key {
  id: UUIDString;
  __typename?: 'FinanceEntry_Key';
}

export interface FuelEntry_Key {
  id: UUIDString;
  __typename?: 'FuelEntry_Key';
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
  limit?: number | null;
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
  limit?: number | null;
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

export interface SetVehicleDeviceData {
  vehicle_updateMany: number;
}

export interface SetVehicleDeviceVariables {
  id: UUIDString;
  deviceId?: string | null;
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

export interface MarkPayablePaidData {
  payable_updateMany: number;
}

export interface MarkPayablePaidVariables {
  id: UUIDString;
  paidAt: DateString;
}

export interface UpdateVehiclePositionData {
  vehicle_updateMany: number;
}

export interface UpdateVehiclePositionVariables {
  id: UUIDString;
  lat: number;
  lng: number;
  speedKmh?: number | null;
  at: TimestampString;
}

export interface Payable_Key {
  id: UUIDString;
  __typename?: 'Payable_Key';
}

export interface TelemetryAlert_Key {
  id: UUIDString;
  __typename?: 'TelemetryAlert_Key';
}

export interface Trip_Key {
  id: UUIDString;
  __typename?: 'Trip_Key';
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

interface AddDocumentRef {
  (vars: AddDocumentVariables): MutationRef<AddDocumentData, AddDocumentVariables>;
  (dc: DataConnect, vars: AddDocumentVariables): MutationRef<AddDocumentData, AddDocumentVariables>;
  operationName: string;
}
export const addDocumentRef: AddDocumentRef;
export function addDocument(vars: AddDocumentVariables): MutationPromise<AddDocumentData, AddDocumentVariables>;
export function addDocument(dc: DataConnect, vars: AddDocumentVariables): MutationPromise<AddDocumentData, AddDocumentVariables>;

interface DeleteDocumentRef {
  (vars: DeleteDocumentVariables): MutationRef<DeleteDocumentData, DeleteDocumentVariables>;
  (dc: DataConnect, vars: DeleteDocumentVariables): MutationRef<DeleteDocumentData, DeleteDocumentVariables>;
  operationName: string;
}
export const deleteDocumentRef: DeleteDocumentRef;
export function deleteDocument(vars: DeleteDocumentVariables): MutationPromise<DeleteDocumentData, DeleteDocumentVariables>;
export function deleteDocument(dc: DataConnect, vars: DeleteDocumentVariables): MutationPromise<DeleteDocumentData, DeleteDocumentVariables>;

interface ListDocumentsRef {
  (): QueryRef<ListDocumentsData, undefined>;
  (dc: DataConnect): QueryRef<ListDocumentsData, undefined>;
  operationName: string;
}
export const listDocumentsRef: ListDocumentsRef;
export function listDocuments(options?: ExecuteQueryOptions): QueryPromise<ListDocumentsData, undefined>;
export function listDocuments(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListDocumentsData, undefined>;

interface AddMaintenancePlanRef {
  (vars: AddMaintenancePlanVariables): MutationRef<AddMaintenancePlanData, AddMaintenancePlanVariables>;
  (dc: DataConnect, vars: AddMaintenancePlanVariables): MutationRef<AddMaintenancePlanData, AddMaintenancePlanVariables>;
  operationName: string;
}
export const addMaintenancePlanRef: AddMaintenancePlanRef;
export function addMaintenancePlan(vars: AddMaintenancePlanVariables): MutationPromise<AddMaintenancePlanData, AddMaintenancePlanVariables>;
export function addMaintenancePlan(dc: DataConnect, vars: AddMaintenancePlanVariables): MutationPromise<AddMaintenancePlanData, AddMaintenancePlanVariables>;

interface AddMaintenanceOrderRef {
  (vars: AddMaintenanceOrderVariables): MutationRef<AddMaintenanceOrderData, AddMaintenanceOrderVariables>;
  (dc: DataConnect, vars: AddMaintenanceOrderVariables): MutationRef<AddMaintenanceOrderData, AddMaintenanceOrderVariables>;
  operationName: string;
}
export const addMaintenanceOrderRef: AddMaintenanceOrderRef;
export function addMaintenanceOrder(vars: AddMaintenanceOrderVariables): MutationPromise<AddMaintenanceOrderData, AddMaintenanceOrderVariables>;
export function addMaintenanceOrder(dc: DataConnect, vars: AddMaintenanceOrderVariables): MutationPromise<AddMaintenanceOrderData, AddMaintenanceOrderVariables>;

interface DeleteMaintenancePlanRef {
  (vars: DeleteMaintenancePlanVariables): MutationRef<DeleteMaintenancePlanData, DeleteMaintenancePlanVariables>;
  (dc: DataConnect, vars: DeleteMaintenancePlanVariables): MutationRef<DeleteMaintenancePlanData, DeleteMaintenancePlanVariables>;
  operationName: string;
}
export const deleteMaintenancePlanRef: DeleteMaintenancePlanRef;
export function deleteMaintenancePlan(vars: DeleteMaintenancePlanVariables): MutationPromise<DeleteMaintenancePlanData, DeleteMaintenancePlanVariables>;
export function deleteMaintenancePlan(dc: DataConnect, vars: DeleteMaintenancePlanVariables): MutationPromise<DeleteMaintenancePlanData, DeleteMaintenancePlanVariables>;

interface ListMaintenancePlansRef {
  (): QueryRef<ListMaintenancePlansData, undefined>;
  (dc: DataConnect): QueryRef<ListMaintenancePlansData, undefined>;
  operationName: string;
}
export const listMaintenancePlansRef: ListMaintenancePlansRef;
export function listMaintenancePlans(options?: ExecuteQueryOptions): QueryPromise<ListMaintenancePlansData, undefined>;
export function listMaintenancePlans(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListMaintenancePlansData, undefined>;

interface ListMaintenanceOrdersRef {
  (vars?: ListMaintenanceOrdersVariables): QueryRef<ListMaintenanceOrdersData, ListMaintenanceOrdersVariables>;
  (dc: DataConnect, vars?: ListMaintenanceOrdersVariables): QueryRef<ListMaintenanceOrdersData, ListMaintenanceOrdersVariables>;
  operationName: string;
}
export const listMaintenanceOrdersRef: ListMaintenanceOrdersRef;
export function listMaintenanceOrders(vars?: ListMaintenanceOrdersVariables, options?: ExecuteQueryOptions): QueryPromise<ListMaintenanceOrdersData, ListMaintenanceOrdersVariables>;
export function listMaintenanceOrders(dc: DataConnect, vars?: ListMaintenanceOrdersVariables, options?: ExecuteQueryOptions): QueryPromise<ListMaintenanceOrdersData, ListMaintenanceOrdersVariables>;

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

interface ListVehiclePositionsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListVehiclePositionsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListVehiclePositionsData, undefined>;
  operationName: string;
}
export const listVehiclePositionsRef: ListVehiclePositionsRef;

export function listVehiclePositions(options?: ExecuteQueryOptions): QueryPromise<ListVehiclePositionsData, undefined>;
export function listVehiclePositions(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListVehiclePositionsData, undefined>;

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

interface ListTripsRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: ListTripsVariables): QueryRef<ListTripsData, ListTripsVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: ListTripsVariables): QueryRef<ListTripsData, ListTripsVariables>;
  operationName: string;
}
export const listTripsRef: ListTripsRef;

export function listTrips(vars?: ListTripsVariables, options?: ExecuteQueryOptions): QueryPromise<ListTripsData, ListTripsVariables>;
export function listTrips(dc: DataConnect, vars?: ListTripsVariables, options?: ExecuteQueryOptions): QueryPromise<ListTripsData, ListTripsVariables>;

interface ListFuelEntriesRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: ListFuelEntriesVariables): QueryRef<ListFuelEntriesData, ListFuelEntriesVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: ListFuelEntriesVariables): QueryRef<ListFuelEntriesData, ListFuelEntriesVariables>;
  operationName: string;
}
export const listFuelEntriesRef: ListFuelEntriesRef;

export function listFuelEntries(vars?: ListFuelEntriesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFuelEntriesData, ListFuelEntriesVariables>;
export function listFuelEntries(dc: DataConnect, vars?: ListFuelEntriesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFuelEntriesData, ListFuelEntriesVariables>;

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

interface ListPayablesRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: ListPayablesVariables): QueryRef<ListPayablesData, ListPayablesVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: ListPayablesVariables): QueryRef<ListPayablesData, ListPayablesVariables>;
  operationName: string;
}
export const listPayablesRef: ListPayablesRef;

export function listPayables(vars?: ListPayablesVariables, options?: ExecuteQueryOptions): QueryPromise<ListPayablesData, ListPayablesVariables>;
export function listPayables(dc: DataConnect, vars?: ListPayablesVariables, options?: ExecuteQueryOptions): QueryPromise<ListPayablesData, ListPayablesVariables>;

