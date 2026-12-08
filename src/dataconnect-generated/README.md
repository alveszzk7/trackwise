# Generated TypeScript README
This README will guide you through the process of using the generated JavaScript SDK package for the connector `default`. It will also provide examples on how to use your generated SDK to call your Data Connect queries and mutations.

***NOTE:** This README is generated alongside the generated SDK. If you make changes to this file, they will be overwritten when the SDK is regenerated.*

# Table of Contents
- [**Overview**](#generated-javascript-readme)
- [**Accessing the connector**](#accessing-the-connector)
  - [*Connecting to the local Emulator*](#connecting-to-the-local-emulator)
- [**Queries**](#queries)
  - [*MyMemberships*](#mymemberships)
  - [*ListLicenses*](#listlicenses)
  - [*ListMembers*](#listmembers)
  - [*ListVehicles*](#listvehicles)
  - [*ListVehiclePositions*](#listvehiclepositions)
  - [*ListDrivers*](#listdrivers)
  - [*ListFinanceEntries*](#listfinanceentries)
  - [*ListTrips*](#listtrips)
  - [*MyDriver*](#mydriver)
  - [*MyTrips*](#mytrips)
  - [*ListFuelEntries*](#listfuelentries)
  - [*ListTelemetryAlerts*](#listtelemetryalerts)
  - [*ListDocuments*](#listdocuments)
  - [*ListMaintenancePlans*](#listmaintenanceplans)
  - [*ListMaintenanceOrders*](#listmaintenanceorders)
  - [*ListPayables*](#listpayables)
  - [*ListAuditLogs*](#listauditlogs)
- [**Mutations**](#mutations)
  - [*CreateCompany*](#createcompany)
  - [*IssueLicense*](#issuelicense)
  - [*ClaimFoundingCompany*](#claimfoundingcompany)
  - [*UpsertMember*](#upsertmember)
  - [*DeleteMember*](#deletemember)
  - [*DeleteMemberAsGestor*](#deletememberasgestor)
  - [*UpsertMemberAsGestor*](#upsertmemberasgestor)
  - [*AddFinanceEntry*](#addfinanceentry)
  - [*AddPayable*](#addpayable)
  - [*MarkPayablePaid*](#markpayablepaid)
  - [*AddVehicle*](#addvehicle)
  - [*AddDriver*](#adddriver)
  - [*LinkDriverEmail*](#linkdriveremail)
  - [*EnsureMyDriver*](#ensuremydriver)
  - [*AddTelemetryAlert*](#addtelemetryalert)
  - [*AddDocument*](#adddocument)
  - [*DeleteDocument*](#deletedocument)
  - [*AddMaintenancePlan*](#addmaintenanceplan)
  - [*AddMaintenanceOrder*](#addmaintenanceorder)
  - [*DeleteMaintenancePlan*](#deletemaintenanceplan)
  - [*SetVehicleDevice*](#setvehicledevice)
  - [*AddTrip*](#addtrip)
  - [*AddMyTrip*](#addmytrip)
  - [*AddFuelEntry*](#addfuelentry)
  - [*UpdateVehicleOdometer*](#updatevehicleodometer)
  - [*ReportOdometer*](#reportodometer)
  - [*UpdateVehiclePosition*](#updatevehicleposition)
  - [*IngestByDevice*](#ingestbydevice)
  - [*LogEvent*](#logevent)
  - [*AcceptPrivacy*](#acceptprivacy)

# Accessing the connector
A connector is a collection of Queries and Mutations. One SDK is generated for each connector - this SDK is generated for the connector `default`. You can find more information about connectors in the [Data Connect documentation](https://firebase.google.com/docs/data-connect#how-does).

You can use this generated SDK by importing from the package `@firebasegen/default-connector` as shown below. Both CommonJS and ESM imports are supported.

You can also follow the instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#set-client).

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@firebasegen/default-connector';

const dataConnect = getDataConnect(connectorConfig);
```

## Connecting to the local Emulator
By default, the connector will connect to the production service.

To connect to the emulator, you can use the following code.
You can also follow the emulator instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#instrument-clients).

```typescript
import { connectDataConnectEmulator, getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@firebasegen/default-connector';

const dataConnect = getDataConnect(connectorConfig);
connectDataConnectEmulator(dataConnect, 'localhost', 9399);
```

After it's initialized, you can call your Data Connect [queries](#queries) and [mutations](#mutations) from your generated SDK.

# Queries

There are two ways to execute a Data Connect Query using the generated Web SDK:
- Using a Query Reference function, which returns a `QueryRef`
  - The `QueryRef` can be used as an argument to `executeQuery()`, which will execute the Query and return a `QueryPromise`
- Using an action shortcut function, which returns a `QueryPromise`
  - Calling the action shortcut function will execute the Query and return a `QueryPromise`

The following is true for both the action shortcut function and the `QueryRef` function:
- The `QueryPromise` returned will resolve to the result of the Query once it has finished executing
- If the Query accepts arguments, both the action shortcut function and the `QueryRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Query
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `default` connector's generated functions to execute each query. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-queries).

## MyMemberships
You can execute the `MyMemberships` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
myMemberships(options?: ExecuteQueryOptions): QueryPromise<MyMembershipsData, undefined>;

interface MyMembershipsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<MyMembershipsData, undefined>;
}
export const myMembershipsRef: MyMembershipsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
myMemberships(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<MyMembershipsData, undefined>;

interface MyMembershipsRef {
  ...
  (dc: DataConnect): QueryRef<MyMembershipsData, undefined>;
}
export const myMembershipsRef: MyMembershipsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the myMembershipsRef:
```typescript
const name = myMembershipsRef.operationName;
console.log(name);
```

### Variables
The `MyMemberships` query has no variables.
### Return Type
Recall that executing the `MyMemberships` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `MyMembershipsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `MyMemberships`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, myMemberships } from '@firebasegen/default-connector';


// Call the `myMemberships()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await myMemberships();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await myMemberships(dataConnect);

console.log(data.members);

// Or, you can use the `Promise` API.
myMemberships().then((response) => {
  const data = response.data;
  console.log(data.members);
});
```

### Using `MyMemberships`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, myMembershipsRef } from '@firebasegen/default-connector';


// Call the `myMembershipsRef()` function to get a reference to the query.
const ref = myMembershipsRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = myMembershipsRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.members);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.members);
});
```

## ListLicenses
You can execute the `ListLicenses` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listLicenses(vars?: ListLicensesVariables, options?: ExecuteQueryOptions): QueryPromise<ListLicensesData, ListLicensesVariables>;

interface ListLicensesRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars?: ListLicensesVariables): QueryRef<ListLicensesData, ListLicensesVariables>;
}
export const listLicensesRef: ListLicensesRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listLicenses(dc: DataConnect, vars?: ListLicensesVariables, options?: ExecuteQueryOptions): QueryPromise<ListLicensesData, ListLicensesVariables>;

interface ListLicensesRef {
  ...
  (dc: DataConnect, vars?: ListLicensesVariables): QueryRef<ListLicensesData, ListLicensesVariables>;
}
export const listLicensesRef: ListLicensesRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listLicensesRef:
```typescript
const name = listLicensesRef.operationName;
console.log(name);
```

### Variables
The `ListLicenses` query has an optional argument of type `ListLicensesVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListLicensesVariables {
  limit?: number | null;
}
```
### Return Type
Recall that executing the `ListLicenses` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListLicensesData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListLicenses`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listLicenses, ListLicensesVariables } from '@firebasegen/default-connector';

// The `ListLicenses` query has an optional argument of type `ListLicensesVariables`:
const listLicensesVars: ListLicensesVariables = {
  limit: ..., // optional
};

// Call the `listLicenses()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listLicenses(listLicensesVars);
// Variables can be defined inline as well.
const { data } = await listLicenses({ limit: ..., });
// Since all variables are optional for this query, you can omit the `ListLicensesVariables` argument.
const { data } = await listLicenses();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listLicenses(dataConnect, listLicensesVars);

console.log(data.licenses);

// Or, you can use the `Promise` API.
listLicenses(listLicensesVars).then((response) => {
  const data = response.data;
  console.log(data.licenses);
});
```

### Using `ListLicenses`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listLicensesRef, ListLicensesVariables } from '@firebasegen/default-connector';

// The `ListLicenses` query has an optional argument of type `ListLicensesVariables`:
const listLicensesVars: ListLicensesVariables = {
  limit: ..., // optional
};

// Call the `listLicensesRef()` function to get a reference to the query.
const ref = listLicensesRef(listLicensesVars);
// Variables can be defined inline as well.
const ref = listLicensesRef({ limit: ..., });
// Since all variables are optional for this query, you can omit the `ListLicensesVariables` argument.
const ref = listLicensesRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listLicensesRef(dataConnect, listLicensesVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.licenses);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.licenses);
});
```

## ListMembers
You can execute the `ListMembers` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listMembers(vars: ListMembersVariables, options?: ExecuteQueryOptions): QueryPromise<ListMembersData, ListMembersVariables>;

interface ListMembersRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListMembersVariables): QueryRef<ListMembersData, ListMembersVariables>;
}
export const listMembersRef: ListMembersRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listMembers(dc: DataConnect, vars: ListMembersVariables, options?: ExecuteQueryOptions): QueryPromise<ListMembersData, ListMembersVariables>;

interface ListMembersRef {
  ...
  (dc: DataConnect, vars: ListMembersVariables): QueryRef<ListMembersData, ListMembersVariables>;
}
export const listMembersRef: ListMembersRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listMembersRef:
```typescript
const name = listMembersRef.operationName;
console.log(name);
```

### Variables
The `ListMembers` query requires an argument of type `ListMembersVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListMembersVariables {
  companyId: UUIDString;
}
```
### Return Type
Recall that executing the `ListMembers` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListMembersData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListMembersData {
  members: ({
    email: string;
    name?: string | null;
    role: string;
    active: boolean;
    createdAt: TimestampString;
  })[];
}
```
### Using `ListMembers`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listMembers, ListMembersVariables } from '@firebasegen/default-connector';

// The `ListMembers` query requires an argument of type `ListMembersVariables`:
const listMembersVars: ListMembersVariables = {
  companyId: ..., 
};

// Call the `listMembers()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listMembers(listMembersVars);
// Variables can be defined inline as well.
const { data } = await listMembers({ companyId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listMembers(dataConnect, listMembersVars);

console.log(data.members);

// Or, you can use the `Promise` API.
listMembers(listMembersVars).then((response) => {
  const data = response.data;
  console.log(data.members);
});
```

### Using `ListMembers`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listMembersRef, ListMembersVariables } from '@firebasegen/default-connector';

// The `ListMembers` query requires an argument of type `ListMembersVariables`:
const listMembersVars: ListMembersVariables = {
  companyId: ..., 
};

// Call the `listMembersRef()` function to get a reference to the query.
const ref = listMembersRef(listMembersVars);
// Variables can be defined inline as well.
const ref = listMembersRef({ companyId: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listMembersRef(dataConnect, listMembersVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.members);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.members);
});
```

## ListVehicles
You can execute the `ListVehicles` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listVehicles(vars: ListVehiclesVariables, options?: ExecuteQueryOptions): QueryPromise<ListVehiclesData, ListVehiclesVariables>;

interface ListVehiclesRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListVehiclesVariables): QueryRef<ListVehiclesData, ListVehiclesVariables>;
}
export const listVehiclesRef: ListVehiclesRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listVehicles(dc: DataConnect, vars: ListVehiclesVariables, options?: ExecuteQueryOptions): QueryPromise<ListVehiclesData, ListVehiclesVariables>;

interface ListVehiclesRef {
  ...
  (dc: DataConnect, vars: ListVehiclesVariables): QueryRef<ListVehiclesData, ListVehiclesVariables>;
}
export const listVehiclesRef: ListVehiclesRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listVehiclesRef:
```typescript
const name = listVehiclesRef.operationName;
console.log(name);
```

### Variables
The `ListVehicles` query requires an argument of type `ListVehiclesVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListVehiclesVariables {
  companyId: UUIDString;
}
```
### Return Type
Recall that executing the `ListVehicles` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListVehiclesData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListVehicles`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listVehicles, ListVehiclesVariables } from '@firebasegen/default-connector';

// The `ListVehicles` query requires an argument of type `ListVehiclesVariables`:
const listVehiclesVars: ListVehiclesVariables = {
  companyId: ..., 
};

// Call the `listVehicles()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listVehicles(listVehiclesVars);
// Variables can be defined inline as well.
const { data } = await listVehicles({ companyId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listVehicles(dataConnect, listVehiclesVars);

console.log(data.vehicles);

// Or, you can use the `Promise` API.
listVehicles(listVehiclesVars).then((response) => {
  const data = response.data;
  console.log(data.vehicles);
});
```

### Using `ListVehicles`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listVehiclesRef, ListVehiclesVariables } from '@firebasegen/default-connector';

// The `ListVehicles` query requires an argument of type `ListVehiclesVariables`:
const listVehiclesVars: ListVehiclesVariables = {
  companyId: ..., 
};

// Call the `listVehiclesRef()` function to get a reference to the query.
const ref = listVehiclesRef(listVehiclesVars);
// Variables can be defined inline as well.
const ref = listVehiclesRef({ companyId: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listVehiclesRef(dataConnect, listVehiclesVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.vehicles);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.vehicles);
});
```

## ListVehiclePositions
You can execute the `ListVehiclePositions` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listVehiclePositions(vars: ListVehiclePositionsVariables, options?: ExecuteQueryOptions): QueryPromise<ListVehiclePositionsData, ListVehiclePositionsVariables>;

interface ListVehiclePositionsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListVehiclePositionsVariables): QueryRef<ListVehiclePositionsData, ListVehiclePositionsVariables>;
}
export const listVehiclePositionsRef: ListVehiclePositionsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listVehiclePositions(dc: DataConnect, vars: ListVehiclePositionsVariables, options?: ExecuteQueryOptions): QueryPromise<ListVehiclePositionsData, ListVehiclePositionsVariables>;

interface ListVehiclePositionsRef {
  ...
  (dc: DataConnect, vars: ListVehiclePositionsVariables): QueryRef<ListVehiclePositionsData, ListVehiclePositionsVariables>;
}
export const listVehiclePositionsRef: ListVehiclePositionsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listVehiclePositionsRef:
```typescript
const name = listVehiclePositionsRef.operationName;
console.log(name);
```

### Variables
The `ListVehiclePositions` query requires an argument of type `ListVehiclePositionsVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListVehiclePositionsVariables {
  companyId: UUIDString;
}
```
### Return Type
Recall that executing the `ListVehiclePositions` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListVehiclePositionsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListVehiclePositions`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listVehiclePositions, ListVehiclePositionsVariables } from '@firebasegen/default-connector';

// The `ListVehiclePositions` query requires an argument of type `ListVehiclePositionsVariables`:
const listVehiclePositionsVars: ListVehiclePositionsVariables = {
  companyId: ..., 
};

// Call the `listVehiclePositions()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listVehiclePositions(listVehiclePositionsVars);
// Variables can be defined inline as well.
const { data } = await listVehiclePositions({ companyId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listVehiclePositions(dataConnect, listVehiclePositionsVars);

console.log(data.vehicles);

// Or, you can use the `Promise` API.
listVehiclePositions(listVehiclePositionsVars).then((response) => {
  const data = response.data;
  console.log(data.vehicles);
});
```

### Using `ListVehiclePositions`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listVehiclePositionsRef, ListVehiclePositionsVariables } from '@firebasegen/default-connector';

// The `ListVehiclePositions` query requires an argument of type `ListVehiclePositionsVariables`:
const listVehiclePositionsVars: ListVehiclePositionsVariables = {
  companyId: ..., 
};

// Call the `listVehiclePositionsRef()` function to get a reference to the query.
const ref = listVehiclePositionsRef(listVehiclePositionsVars);
// Variables can be defined inline as well.
const ref = listVehiclePositionsRef({ companyId: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listVehiclePositionsRef(dataConnect, listVehiclePositionsVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.vehicles);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.vehicles);
});
```

## ListDrivers
You can execute the `ListDrivers` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listDrivers(vars: ListDriversVariables, options?: ExecuteQueryOptions): QueryPromise<ListDriversData, ListDriversVariables>;

interface ListDriversRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListDriversVariables): QueryRef<ListDriversData, ListDriversVariables>;
}
export const listDriversRef: ListDriversRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listDrivers(dc: DataConnect, vars: ListDriversVariables, options?: ExecuteQueryOptions): QueryPromise<ListDriversData, ListDriversVariables>;

interface ListDriversRef {
  ...
  (dc: DataConnect, vars: ListDriversVariables): QueryRef<ListDriversData, ListDriversVariables>;
}
export const listDriversRef: ListDriversRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listDriversRef:
```typescript
const name = listDriversRef.operationName;
console.log(name);
```

### Variables
The `ListDrivers` query requires an argument of type `ListDriversVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListDriversVariables {
  companyId: UUIDString;
}
```
### Return Type
Recall that executing the `ListDrivers` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListDriversData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListDrivers`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listDrivers, ListDriversVariables } from '@firebasegen/default-connector';

// The `ListDrivers` query requires an argument of type `ListDriversVariables`:
const listDriversVars: ListDriversVariables = {
  companyId: ..., 
};

// Call the `listDrivers()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listDrivers(listDriversVars);
// Variables can be defined inline as well.
const { data } = await listDrivers({ companyId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listDrivers(dataConnect, listDriversVars);

console.log(data.drivers);

// Or, you can use the `Promise` API.
listDrivers(listDriversVars).then((response) => {
  const data = response.data;
  console.log(data.drivers);
});
```

### Using `ListDrivers`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listDriversRef, ListDriversVariables } from '@firebasegen/default-connector';

// The `ListDrivers` query requires an argument of type `ListDriversVariables`:
const listDriversVars: ListDriversVariables = {
  companyId: ..., 
};

// Call the `listDriversRef()` function to get a reference to the query.
const ref = listDriversRef(listDriversVars);
// Variables can be defined inline as well.
const ref = listDriversRef({ companyId: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listDriversRef(dataConnect, listDriversVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.drivers);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.drivers);
});
```

## ListFinanceEntries
You can execute the `ListFinanceEntries` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listFinanceEntries(vars: ListFinanceEntriesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFinanceEntriesData, ListFinanceEntriesVariables>;

interface ListFinanceEntriesRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListFinanceEntriesVariables): QueryRef<ListFinanceEntriesData, ListFinanceEntriesVariables>;
}
export const listFinanceEntriesRef: ListFinanceEntriesRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listFinanceEntries(dc: DataConnect, vars: ListFinanceEntriesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFinanceEntriesData, ListFinanceEntriesVariables>;

interface ListFinanceEntriesRef {
  ...
  (dc: DataConnect, vars: ListFinanceEntriesVariables): QueryRef<ListFinanceEntriesData, ListFinanceEntriesVariables>;
}
export const listFinanceEntriesRef: ListFinanceEntriesRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listFinanceEntriesRef:
```typescript
const name = listFinanceEntriesRef.operationName;
console.log(name);
```

### Variables
The `ListFinanceEntries` query requires an argument of type `ListFinanceEntriesVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListFinanceEntriesVariables {
  companyId: UUIDString;
  limit?: number | null;
}
```
### Return Type
Recall that executing the `ListFinanceEntries` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListFinanceEntriesData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListFinanceEntries`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listFinanceEntries, ListFinanceEntriesVariables } from '@firebasegen/default-connector';

// The `ListFinanceEntries` query requires an argument of type `ListFinanceEntriesVariables`:
const listFinanceEntriesVars: ListFinanceEntriesVariables = {
  companyId: ..., 
  limit: ..., // optional
};

// Call the `listFinanceEntries()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listFinanceEntries(listFinanceEntriesVars);
// Variables can be defined inline as well.
const { data } = await listFinanceEntries({ companyId: ..., limit: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listFinanceEntries(dataConnect, listFinanceEntriesVars);

console.log(data.financeEntries);

// Or, you can use the `Promise` API.
listFinanceEntries(listFinanceEntriesVars).then((response) => {
  const data = response.data;
  console.log(data.financeEntries);
});
```

### Using `ListFinanceEntries`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listFinanceEntriesRef, ListFinanceEntriesVariables } from '@firebasegen/default-connector';

// The `ListFinanceEntries` query requires an argument of type `ListFinanceEntriesVariables`:
const listFinanceEntriesVars: ListFinanceEntriesVariables = {
  companyId: ..., 
  limit: ..., // optional
};

// Call the `listFinanceEntriesRef()` function to get a reference to the query.
const ref = listFinanceEntriesRef(listFinanceEntriesVars);
// Variables can be defined inline as well.
const ref = listFinanceEntriesRef({ companyId: ..., limit: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listFinanceEntriesRef(dataConnect, listFinanceEntriesVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.financeEntries);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.financeEntries);
});
```

## ListTrips
You can execute the `ListTrips` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listTrips(vars: ListTripsVariables, options?: ExecuteQueryOptions): QueryPromise<ListTripsData, ListTripsVariables>;

interface ListTripsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListTripsVariables): QueryRef<ListTripsData, ListTripsVariables>;
}
export const listTripsRef: ListTripsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listTrips(dc: DataConnect, vars: ListTripsVariables, options?: ExecuteQueryOptions): QueryPromise<ListTripsData, ListTripsVariables>;

interface ListTripsRef {
  ...
  (dc: DataConnect, vars: ListTripsVariables): QueryRef<ListTripsData, ListTripsVariables>;
}
export const listTripsRef: ListTripsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listTripsRef:
```typescript
const name = listTripsRef.operationName;
console.log(name);
```

### Variables
The `ListTrips` query requires an argument of type `ListTripsVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListTripsVariables {
  companyId: UUIDString;
  limit?: number | null;
}
```
### Return Type
Recall that executing the `ListTrips` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListTripsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListTrips`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listTrips, ListTripsVariables } from '@firebasegen/default-connector';

// The `ListTrips` query requires an argument of type `ListTripsVariables`:
const listTripsVars: ListTripsVariables = {
  companyId: ..., 
  limit: ..., // optional
};

// Call the `listTrips()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listTrips(listTripsVars);
// Variables can be defined inline as well.
const { data } = await listTrips({ companyId: ..., limit: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listTrips(dataConnect, listTripsVars);

console.log(data.trips);

// Or, you can use the `Promise` API.
listTrips(listTripsVars).then((response) => {
  const data = response.data;
  console.log(data.trips);
});
```

### Using `ListTrips`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listTripsRef, ListTripsVariables } from '@firebasegen/default-connector';

// The `ListTrips` query requires an argument of type `ListTripsVariables`:
const listTripsVars: ListTripsVariables = {
  companyId: ..., 
  limit: ..., // optional
};

// Call the `listTripsRef()` function to get a reference to the query.
const ref = listTripsRef(listTripsVars);
// Variables can be defined inline as well.
const ref = listTripsRef({ companyId: ..., limit: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listTripsRef(dataConnect, listTripsVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.trips);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.trips);
});
```

## MyDriver
You can execute the `MyDriver` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
myDriver(vars: MyDriverVariables, options?: ExecuteQueryOptions): QueryPromise<MyDriverData, MyDriverVariables>;

interface MyDriverRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: MyDriverVariables): QueryRef<MyDriverData, MyDriverVariables>;
}
export const myDriverRef: MyDriverRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
myDriver(dc: DataConnect, vars: MyDriverVariables, options?: ExecuteQueryOptions): QueryPromise<MyDriverData, MyDriverVariables>;

interface MyDriverRef {
  ...
  (dc: DataConnect, vars: MyDriverVariables): QueryRef<MyDriverData, MyDriverVariables>;
}
export const myDriverRef: MyDriverRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the myDriverRef:
```typescript
const name = myDriverRef.operationName;
console.log(name);
```

### Variables
The `MyDriver` query requires an argument of type `MyDriverVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface MyDriverVariables {
  companyId: UUIDString;
}
```
### Return Type
Recall that executing the `MyDriver` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `MyDriverData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `MyDriver`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, myDriver, MyDriverVariables } from '@firebasegen/default-connector';

// The `MyDriver` query requires an argument of type `MyDriverVariables`:
const myDriverVars: MyDriverVariables = {
  companyId: ..., 
};

// Call the `myDriver()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await myDriver(myDriverVars);
// Variables can be defined inline as well.
const { data } = await myDriver({ companyId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await myDriver(dataConnect, myDriverVars);

console.log(data.drivers);

// Or, you can use the `Promise` API.
myDriver(myDriverVars).then((response) => {
  const data = response.data;
  console.log(data.drivers);
});
```

### Using `MyDriver`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, myDriverRef, MyDriverVariables } from '@firebasegen/default-connector';

// The `MyDriver` query requires an argument of type `MyDriverVariables`:
const myDriverVars: MyDriverVariables = {
  companyId: ..., 
};

// Call the `myDriverRef()` function to get a reference to the query.
const ref = myDriverRef(myDriverVars);
// Variables can be defined inline as well.
const ref = myDriverRef({ companyId: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = myDriverRef(dataConnect, myDriverVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.drivers);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.drivers);
});
```

## MyTrips
You can execute the `MyTrips` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
myTrips(vars: MyTripsVariables, options?: ExecuteQueryOptions): QueryPromise<MyTripsData, MyTripsVariables>;

interface MyTripsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: MyTripsVariables): QueryRef<MyTripsData, MyTripsVariables>;
}
export const myTripsRef: MyTripsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
myTrips(dc: DataConnect, vars: MyTripsVariables, options?: ExecuteQueryOptions): QueryPromise<MyTripsData, MyTripsVariables>;

interface MyTripsRef {
  ...
  (dc: DataConnect, vars: MyTripsVariables): QueryRef<MyTripsData, MyTripsVariables>;
}
export const myTripsRef: MyTripsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the myTripsRef:
```typescript
const name = myTripsRef.operationName;
console.log(name);
```

### Variables
The `MyTrips` query requires an argument of type `MyTripsVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface MyTripsVariables {
  companyId: UUIDString;
  limit?: number | null;
}
```
### Return Type
Recall that executing the `MyTrips` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `MyTripsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `MyTrips`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, myTrips, MyTripsVariables } from '@firebasegen/default-connector';

// The `MyTrips` query requires an argument of type `MyTripsVariables`:
const myTripsVars: MyTripsVariables = {
  companyId: ..., 
  limit: ..., // optional
};

// Call the `myTrips()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await myTrips(myTripsVars);
// Variables can be defined inline as well.
const { data } = await myTrips({ companyId: ..., limit: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await myTrips(dataConnect, myTripsVars);

console.log(data.trips);

// Or, you can use the `Promise` API.
myTrips(myTripsVars).then((response) => {
  const data = response.data;
  console.log(data.trips);
});
```

### Using `MyTrips`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, myTripsRef, MyTripsVariables } from '@firebasegen/default-connector';

// The `MyTrips` query requires an argument of type `MyTripsVariables`:
const myTripsVars: MyTripsVariables = {
  companyId: ..., 
  limit: ..., // optional
};

// Call the `myTripsRef()` function to get a reference to the query.
const ref = myTripsRef(myTripsVars);
// Variables can be defined inline as well.
const ref = myTripsRef({ companyId: ..., limit: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = myTripsRef(dataConnect, myTripsVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.trips);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.trips);
});
```

## ListFuelEntries
You can execute the `ListFuelEntries` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listFuelEntries(vars: ListFuelEntriesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFuelEntriesData, ListFuelEntriesVariables>;

interface ListFuelEntriesRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListFuelEntriesVariables): QueryRef<ListFuelEntriesData, ListFuelEntriesVariables>;
}
export const listFuelEntriesRef: ListFuelEntriesRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listFuelEntries(dc: DataConnect, vars: ListFuelEntriesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFuelEntriesData, ListFuelEntriesVariables>;

interface ListFuelEntriesRef {
  ...
  (dc: DataConnect, vars: ListFuelEntriesVariables): QueryRef<ListFuelEntriesData, ListFuelEntriesVariables>;
}
export const listFuelEntriesRef: ListFuelEntriesRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listFuelEntriesRef:
```typescript
const name = listFuelEntriesRef.operationName;
console.log(name);
```

### Variables
The `ListFuelEntries` query requires an argument of type `ListFuelEntriesVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListFuelEntriesVariables {
  companyId: UUIDString;
  limit?: number | null;
}
```
### Return Type
Recall that executing the `ListFuelEntries` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListFuelEntriesData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListFuelEntries`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listFuelEntries, ListFuelEntriesVariables } from '@firebasegen/default-connector';

// The `ListFuelEntries` query requires an argument of type `ListFuelEntriesVariables`:
const listFuelEntriesVars: ListFuelEntriesVariables = {
  companyId: ..., 
  limit: ..., // optional
};

// Call the `listFuelEntries()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listFuelEntries(listFuelEntriesVars);
// Variables can be defined inline as well.
const { data } = await listFuelEntries({ companyId: ..., limit: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listFuelEntries(dataConnect, listFuelEntriesVars);

console.log(data.fuelEntries);

// Or, you can use the `Promise` API.
listFuelEntries(listFuelEntriesVars).then((response) => {
  const data = response.data;
  console.log(data.fuelEntries);
});
```

### Using `ListFuelEntries`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listFuelEntriesRef, ListFuelEntriesVariables } from '@firebasegen/default-connector';

// The `ListFuelEntries` query requires an argument of type `ListFuelEntriesVariables`:
const listFuelEntriesVars: ListFuelEntriesVariables = {
  companyId: ..., 
  limit: ..., // optional
};

// Call the `listFuelEntriesRef()` function to get a reference to the query.
const ref = listFuelEntriesRef(listFuelEntriesVars);
// Variables can be defined inline as well.
const ref = listFuelEntriesRef({ companyId: ..., limit: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listFuelEntriesRef(dataConnect, listFuelEntriesVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.fuelEntries);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.fuelEntries);
});
```

## ListTelemetryAlerts
You can execute the `ListTelemetryAlerts` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listTelemetryAlerts(vars: ListTelemetryAlertsVariables, options?: ExecuteQueryOptions): QueryPromise<ListTelemetryAlertsData, ListTelemetryAlertsVariables>;

interface ListTelemetryAlertsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListTelemetryAlertsVariables): QueryRef<ListTelemetryAlertsData, ListTelemetryAlertsVariables>;
}
export const listTelemetryAlertsRef: ListTelemetryAlertsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listTelemetryAlerts(dc: DataConnect, vars: ListTelemetryAlertsVariables, options?: ExecuteQueryOptions): QueryPromise<ListTelemetryAlertsData, ListTelemetryAlertsVariables>;

interface ListTelemetryAlertsRef {
  ...
  (dc: DataConnect, vars: ListTelemetryAlertsVariables): QueryRef<ListTelemetryAlertsData, ListTelemetryAlertsVariables>;
}
export const listTelemetryAlertsRef: ListTelemetryAlertsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listTelemetryAlertsRef:
```typescript
const name = listTelemetryAlertsRef.operationName;
console.log(name);
```

### Variables
The `ListTelemetryAlerts` query requires an argument of type `ListTelemetryAlertsVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListTelemetryAlertsVariables {
  companyId: UUIDString;
  limit?: number | null;
}
```
### Return Type
Recall that executing the `ListTelemetryAlerts` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListTelemetryAlertsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListTelemetryAlerts`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listTelemetryAlerts, ListTelemetryAlertsVariables } from '@firebasegen/default-connector';

// The `ListTelemetryAlerts` query requires an argument of type `ListTelemetryAlertsVariables`:
const listTelemetryAlertsVars: ListTelemetryAlertsVariables = {
  companyId: ..., 
  limit: ..., // optional
};

// Call the `listTelemetryAlerts()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listTelemetryAlerts(listTelemetryAlertsVars);
// Variables can be defined inline as well.
const { data } = await listTelemetryAlerts({ companyId: ..., limit: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listTelemetryAlerts(dataConnect, listTelemetryAlertsVars);

console.log(data.telemetryAlerts);

// Or, you can use the `Promise` API.
listTelemetryAlerts(listTelemetryAlertsVars).then((response) => {
  const data = response.data;
  console.log(data.telemetryAlerts);
});
```

### Using `ListTelemetryAlerts`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listTelemetryAlertsRef, ListTelemetryAlertsVariables } from '@firebasegen/default-connector';

// The `ListTelemetryAlerts` query requires an argument of type `ListTelemetryAlertsVariables`:
const listTelemetryAlertsVars: ListTelemetryAlertsVariables = {
  companyId: ..., 
  limit: ..., // optional
};

// Call the `listTelemetryAlertsRef()` function to get a reference to the query.
const ref = listTelemetryAlertsRef(listTelemetryAlertsVars);
// Variables can be defined inline as well.
const ref = listTelemetryAlertsRef({ companyId: ..., limit: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listTelemetryAlertsRef(dataConnect, listTelemetryAlertsVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.telemetryAlerts);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.telemetryAlerts);
});
```

## ListDocuments
You can execute the `ListDocuments` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listDocuments(vars: ListDocumentsVariables, options?: ExecuteQueryOptions): QueryPromise<ListDocumentsData, ListDocumentsVariables>;

interface ListDocumentsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListDocumentsVariables): QueryRef<ListDocumentsData, ListDocumentsVariables>;
}
export const listDocumentsRef: ListDocumentsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listDocuments(dc: DataConnect, vars: ListDocumentsVariables, options?: ExecuteQueryOptions): QueryPromise<ListDocumentsData, ListDocumentsVariables>;

interface ListDocumentsRef {
  ...
  (dc: DataConnect, vars: ListDocumentsVariables): QueryRef<ListDocumentsData, ListDocumentsVariables>;
}
export const listDocumentsRef: ListDocumentsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listDocumentsRef:
```typescript
const name = listDocumentsRef.operationName;
console.log(name);
```

### Variables
The `ListDocuments` query requires an argument of type `ListDocumentsVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListDocumentsVariables {
  companyId: UUIDString;
}
```
### Return Type
Recall that executing the `ListDocuments` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListDocumentsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListDocuments`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listDocuments, ListDocumentsVariables } from '@firebasegen/default-connector';

// The `ListDocuments` query requires an argument of type `ListDocumentsVariables`:
const listDocumentsVars: ListDocumentsVariables = {
  companyId: ..., 
};

// Call the `listDocuments()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listDocuments(listDocumentsVars);
// Variables can be defined inline as well.
const { data } = await listDocuments({ companyId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listDocuments(dataConnect, listDocumentsVars);

console.log(data.documents);

// Or, you can use the `Promise` API.
listDocuments(listDocumentsVars).then((response) => {
  const data = response.data;
  console.log(data.documents);
});
```

### Using `ListDocuments`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listDocumentsRef, ListDocumentsVariables } from '@firebasegen/default-connector';

// The `ListDocuments` query requires an argument of type `ListDocumentsVariables`:
const listDocumentsVars: ListDocumentsVariables = {
  companyId: ..., 
};

// Call the `listDocumentsRef()` function to get a reference to the query.
const ref = listDocumentsRef(listDocumentsVars);
// Variables can be defined inline as well.
const ref = listDocumentsRef({ companyId: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listDocumentsRef(dataConnect, listDocumentsVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.documents);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.documents);
});
```

## ListMaintenancePlans
You can execute the `ListMaintenancePlans` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listMaintenancePlans(vars: ListMaintenancePlansVariables, options?: ExecuteQueryOptions): QueryPromise<ListMaintenancePlansData, ListMaintenancePlansVariables>;

interface ListMaintenancePlansRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListMaintenancePlansVariables): QueryRef<ListMaintenancePlansData, ListMaintenancePlansVariables>;
}
export const listMaintenancePlansRef: ListMaintenancePlansRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listMaintenancePlans(dc: DataConnect, vars: ListMaintenancePlansVariables, options?: ExecuteQueryOptions): QueryPromise<ListMaintenancePlansData, ListMaintenancePlansVariables>;

interface ListMaintenancePlansRef {
  ...
  (dc: DataConnect, vars: ListMaintenancePlansVariables): QueryRef<ListMaintenancePlansData, ListMaintenancePlansVariables>;
}
export const listMaintenancePlansRef: ListMaintenancePlansRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listMaintenancePlansRef:
```typescript
const name = listMaintenancePlansRef.operationName;
console.log(name);
```

### Variables
The `ListMaintenancePlans` query requires an argument of type `ListMaintenancePlansVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListMaintenancePlansVariables {
  companyId: UUIDString;
}
```
### Return Type
Recall that executing the `ListMaintenancePlans` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListMaintenancePlansData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListMaintenancePlans`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listMaintenancePlans, ListMaintenancePlansVariables } from '@firebasegen/default-connector';

// The `ListMaintenancePlans` query requires an argument of type `ListMaintenancePlansVariables`:
const listMaintenancePlansVars: ListMaintenancePlansVariables = {
  companyId: ..., 
};

// Call the `listMaintenancePlans()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listMaintenancePlans(listMaintenancePlansVars);
// Variables can be defined inline as well.
const { data } = await listMaintenancePlans({ companyId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listMaintenancePlans(dataConnect, listMaintenancePlansVars);

console.log(data.maintenancePlans);

// Or, you can use the `Promise` API.
listMaintenancePlans(listMaintenancePlansVars).then((response) => {
  const data = response.data;
  console.log(data.maintenancePlans);
});
```

### Using `ListMaintenancePlans`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listMaintenancePlansRef, ListMaintenancePlansVariables } from '@firebasegen/default-connector';

// The `ListMaintenancePlans` query requires an argument of type `ListMaintenancePlansVariables`:
const listMaintenancePlansVars: ListMaintenancePlansVariables = {
  companyId: ..., 
};

// Call the `listMaintenancePlansRef()` function to get a reference to the query.
const ref = listMaintenancePlansRef(listMaintenancePlansVars);
// Variables can be defined inline as well.
const ref = listMaintenancePlansRef({ companyId: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listMaintenancePlansRef(dataConnect, listMaintenancePlansVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.maintenancePlans);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.maintenancePlans);
});
```

## ListMaintenanceOrders
You can execute the `ListMaintenanceOrders` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listMaintenanceOrders(vars: ListMaintenanceOrdersVariables, options?: ExecuteQueryOptions): QueryPromise<ListMaintenanceOrdersData, ListMaintenanceOrdersVariables>;

interface ListMaintenanceOrdersRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListMaintenanceOrdersVariables): QueryRef<ListMaintenanceOrdersData, ListMaintenanceOrdersVariables>;
}
export const listMaintenanceOrdersRef: ListMaintenanceOrdersRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listMaintenanceOrders(dc: DataConnect, vars: ListMaintenanceOrdersVariables, options?: ExecuteQueryOptions): QueryPromise<ListMaintenanceOrdersData, ListMaintenanceOrdersVariables>;

interface ListMaintenanceOrdersRef {
  ...
  (dc: DataConnect, vars: ListMaintenanceOrdersVariables): QueryRef<ListMaintenanceOrdersData, ListMaintenanceOrdersVariables>;
}
export const listMaintenanceOrdersRef: ListMaintenanceOrdersRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listMaintenanceOrdersRef:
```typescript
const name = listMaintenanceOrdersRef.operationName;
console.log(name);
```

### Variables
The `ListMaintenanceOrders` query requires an argument of type `ListMaintenanceOrdersVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListMaintenanceOrdersVariables {
  companyId: UUIDString;
  limit?: number | null;
}
```
### Return Type
Recall that executing the `ListMaintenanceOrders` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListMaintenanceOrdersData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListMaintenanceOrders`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listMaintenanceOrders, ListMaintenanceOrdersVariables } from '@firebasegen/default-connector';

// The `ListMaintenanceOrders` query requires an argument of type `ListMaintenanceOrdersVariables`:
const listMaintenanceOrdersVars: ListMaintenanceOrdersVariables = {
  companyId: ..., 
  limit: ..., // optional
};

// Call the `listMaintenanceOrders()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listMaintenanceOrders(listMaintenanceOrdersVars);
// Variables can be defined inline as well.
const { data } = await listMaintenanceOrders({ companyId: ..., limit: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listMaintenanceOrders(dataConnect, listMaintenanceOrdersVars);

console.log(data.maintenanceOrders);

// Or, you can use the `Promise` API.
listMaintenanceOrders(listMaintenanceOrdersVars).then((response) => {
  const data = response.data;
  console.log(data.maintenanceOrders);
});
```

### Using `ListMaintenanceOrders`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listMaintenanceOrdersRef, ListMaintenanceOrdersVariables } from '@firebasegen/default-connector';

// The `ListMaintenanceOrders` query requires an argument of type `ListMaintenanceOrdersVariables`:
const listMaintenanceOrdersVars: ListMaintenanceOrdersVariables = {
  companyId: ..., 
  limit: ..., // optional
};

// Call the `listMaintenanceOrdersRef()` function to get a reference to the query.
const ref = listMaintenanceOrdersRef(listMaintenanceOrdersVars);
// Variables can be defined inline as well.
const ref = listMaintenanceOrdersRef({ companyId: ..., limit: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listMaintenanceOrdersRef(dataConnect, listMaintenanceOrdersVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.maintenanceOrders);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.maintenanceOrders);
});
```

## ListPayables
You can execute the `ListPayables` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listPayables(vars: ListPayablesVariables, options?: ExecuteQueryOptions): QueryPromise<ListPayablesData, ListPayablesVariables>;

interface ListPayablesRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListPayablesVariables): QueryRef<ListPayablesData, ListPayablesVariables>;
}
export const listPayablesRef: ListPayablesRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listPayables(dc: DataConnect, vars: ListPayablesVariables, options?: ExecuteQueryOptions): QueryPromise<ListPayablesData, ListPayablesVariables>;

interface ListPayablesRef {
  ...
  (dc: DataConnect, vars: ListPayablesVariables): QueryRef<ListPayablesData, ListPayablesVariables>;
}
export const listPayablesRef: ListPayablesRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listPayablesRef:
```typescript
const name = listPayablesRef.operationName;
console.log(name);
```

### Variables
The `ListPayables` query requires an argument of type `ListPayablesVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListPayablesVariables {
  companyId: UUIDString;
  limit?: number | null;
}
```
### Return Type
Recall that executing the `ListPayables` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListPayablesData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListPayables`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listPayables, ListPayablesVariables } from '@firebasegen/default-connector';

// The `ListPayables` query requires an argument of type `ListPayablesVariables`:
const listPayablesVars: ListPayablesVariables = {
  companyId: ..., 
  limit: ..., // optional
};

// Call the `listPayables()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listPayables(listPayablesVars);
// Variables can be defined inline as well.
const { data } = await listPayables({ companyId: ..., limit: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listPayables(dataConnect, listPayablesVars);

console.log(data.payables);

// Or, you can use the `Promise` API.
listPayables(listPayablesVars).then((response) => {
  const data = response.data;
  console.log(data.payables);
});
```

### Using `ListPayables`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listPayablesRef, ListPayablesVariables } from '@firebasegen/default-connector';

// The `ListPayables` query requires an argument of type `ListPayablesVariables`:
const listPayablesVars: ListPayablesVariables = {
  companyId: ..., 
  limit: ..., // optional
};

// Call the `listPayablesRef()` function to get a reference to the query.
const ref = listPayablesRef(listPayablesVars);
// Variables can be defined inline as well.
const ref = listPayablesRef({ companyId: ..., limit: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listPayablesRef(dataConnect, listPayablesVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.payables);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.payables);
});
```

## ListAuditLogs
You can execute the `ListAuditLogs` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listAuditLogs(vars: ListAuditLogsVariables, options?: ExecuteQueryOptions): QueryPromise<ListAuditLogsData, ListAuditLogsVariables>;

interface ListAuditLogsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListAuditLogsVariables): QueryRef<ListAuditLogsData, ListAuditLogsVariables>;
}
export const listAuditLogsRef: ListAuditLogsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listAuditLogs(dc: DataConnect, vars: ListAuditLogsVariables, options?: ExecuteQueryOptions): QueryPromise<ListAuditLogsData, ListAuditLogsVariables>;

interface ListAuditLogsRef {
  ...
  (dc: DataConnect, vars: ListAuditLogsVariables): QueryRef<ListAuditLogsData, ListAuditLogsVariables>;
}
export const listAuditLogsRef: ListAuditLogsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listAuditLogsRef:
```typescript
const name = listAuditLogsRef.operationName;
console.log(name);
```

### Variables
The `ListAuditLogs` query requires an argument of type `ListAuditLogsVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListAuditLogsVariables {
  companyId: UUIDString;
  limit?: number | null;
  actorEmail?: string | null;
  action?: string | null;
}
```
### Return Type
Recall that executing the `ListAuditLogs` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListAuditLogsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListAuditLogs`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listAuditLogs, ListAuditLogsVariables } from '@firebasegen/default-connector';

// The `ListAuditLogs` query requires an argument of type `ListAuditLogsVariables`:
const listAuditLogsVars: ListAuditLogsVariables = {
  companyId: ..., 
  limit: ..., // optional
  actorEmail: ..., // optional
  action: ..., // optional
};

// Call the `listAuditLogs()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listAuditLogs(listAuditLogsVars);
// Variables can be defined inline as well.
const { data } = await listAuditLogs({ companyId: ..., limit: ..., actorEmail: ..., action: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listAuditLogs(dataConnect, listAuditLogsVars);

console.log(data.auditLogs);

// Or, you can use the `Promise` API.
listAuditLogs(listAuditLogsVars).then((response) => {
  const data = response.data;
  console.log(data.auditLogs);
});
```

### Using `ListAuditLogs`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listAuditLogsRef, ListAuditLogsVariables } from '@firebasegen/default-connector';

// The `ListAuditLogs` query requires an argument of type `ListAuditLogsVariables`:
const listAuditLogsVars: ListAuditLogsVariables = {
  companyId: ..., 
  limit: ..., // optional
  actorEmail: ..., // optional
  action: ..., // optional
};

// Call the `listAuditLogsRef()` function to get a reference to the query.
const ref = listAuditLogsRef(listAuditLogsVars);
// Variables can be defined inline as well.
const ref = listAuditLogsRef({ companyId: ..., limit: ..., actorEmail: ..., action: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listAuditLogsRef(dataConnect, listAuditLogsVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.auditLogs);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.auditLogs);
});
```

# Mutations

There are two ways to execute a Data Connect Mutation using the generated Web SDK:
- Using a Mutation Reference function, which returns a `MutationRef`
  - The `MutationRef` can be used as an argument to `executeMutation()`, which will execute the Mutation and return a `MutationPromise`
- Using an action shortcut function, which returns a `MutationPromise`
  - Calling the action shortcut function will execute the Mutation and return a `MutationPromise`

The following is true for both the action shortcut function and the `MutationRef` function:
- The `MutationPromise` returned will resolve to the result of the Mutation once it has finished executing
- If the Mutation accepts arguments, both the action shortcut function and the `MutationRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Mutation
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `default` connector's generated functions to execute each mutation. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-mutations).

## CreateCompany
You can execute the `CreateCompany` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createCompany(vars: CreateCompanyVariables): MutationPromise<CreateCompanyData, CreateCompanyVariables>;

interface CreateCompanyRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateCompanyVariables): MutationRef<CreateCompanyData, CreateCompanyVariables>;
}
export const createCompanyRef: CreateCompanyRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createCompany(dc: DataConnect, vars: CreateCompanyVariables): MutationPromise<CreateCompanyData, CreateCompanyVariables>;

interface CreateCompanyRef {
  ...
  (dc: DataConnect, vars: CreateCompanyVariables): MutationRef<CreateCompanyData, CreateCompanyVariables>;
}
export const createCompanyRef: CreateCompanyRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createCompanyRef:
```typescript
const name = createCompanyRef.operationName;
console.log(name);
```

### Variables
The `CreateCompany` mutation requires an argument of type `CreateCompanyVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateCompanyVariables {
  companyId: UUIDString;
  name: string;
  cnpj?: string | null;
  code: string;
  adminName?: string | null;
}
```
### Return Type
Recall that executing the `CreateCompany` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateCompanyData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateCompanyData {
  company_insert: Company_Key;
  member_insert: Member_Key;
  license_update?: License_Key | null;
  auditLog_insert: AuditLog_Key;
}
```
### Using `CreateCompany`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createCompany, CreateCompanyVariables } from '@firebasegen/default-connector';

// The `CreateCompany` mutation requires an argument of type `CreateCompanyVariables`:
const createCompanyVars: CreateCompanyVariables = {
  companyId: ..., 
  name: ..., 
  cnpj: ..., // optional
  code: ..., 
  adminName: ..., // optional
};

// Call the `createCompany()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createCompany(createCompanyVars);
// Variables can be defined inline as well.
const { data } = await createCompany({ companyId: ..., name: ..., cnpj: ..., code: ..., adminName: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createCompany(dataConnect, createCompanyVars);

console.log(data.company_insert);
console.log(data.member_insert);
console.log(data.license_update);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
createCompany(createCompanyVars).then((response) => {
  const data = response.data;
  console.log(data.company_insert);
  console.log(data.member_insert);
  console.log(data.license_update);
  console.log(data.auditLog_insert);
});
```

### Using `CreateCompany`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createCompanyRef, CreateCompanyVariables } from '@firebasegen/default-connector';

// The `CreateCompany` mutation requires an argument of type `CreateCompanyVariables`:
const createCompanyVars: CreateCompanyVariables = {
  companyId: ..., 
  name: ..., 
  cnpj: ..., // optional
  code: ..., 
  adminName: ..., // optional
};

// Call the `createCompanyRef()` function to get a reference to the mutation.
const ref = createCompanyRef(createCompanyVars);
// Variables can be defined inline as well.
const ref = createCompanyRef({ companyId: ..., name: ..., cnpj: ..., code: ..., adminName: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createCompanyRef(dataConnect, createCompanyVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.company_insert);
console.log(data.member_insert);
console.log(data.license_update);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.company_insert);
  console.log(data.member_insert);
  console.log(data.license_update);
  console.log(data.auditLog_insert);
});
```

## IssueLicense
You can execute the `IssueLicense` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
issueLicense(vars: IssueLicenseVariables): MutationPromise<IssueLicenseData, IssueLicenseVariables>;

interface IssueLicenseRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: IssueLicenseVariables): MutationRef<IssueLicenseData, IssueLicenseVariables>;
}
export const issueLicenseRef: IssueLicenseRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
issueLicense(dc: DataConnect, vars: IssueLicenseVariables): MutationPromise<IssueLicenseData, IssueLicenseVariables>;

interface IssueLicenseRef {
  ...
  (dc: DataConnect, vars: IssueLicenseVariables): MutationRef<IssueLicenseData, IssueLicenseVariables>;
}
export const issueLicenseRef: IssueLicenseRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the issueLicenseRef:
```typescript
const name = issueLicenseRef.operationName;
console.log(name);
```

### Variables
The `IssueLicense` mutation requires an argument of type `IssueLicenseVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface IssueLicenseVariables {
  code: string;
  note?: string | null;
}
```
### Return Type
Recall that executing the `IssueLicense` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `IssueLicenseData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface IssueLicenseData {
  license_insert: License_Key;
}
```
### Using `IssueLicense`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, issueLicense, IssueLicenseVariables } from '@firebasegen/default-connector';

// The `IssueLicense` mutation requires an argument of type `IssueLicenseVariables`:
const issueLicenseVars: IssueLicenseVariables = {
  code: ..., 
  note: ..., // optional
};

// Call the `issueLicense()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await issueLicense(issueLicenseVars);
// Variables can be defined inline as well.
const { data } = await issueLicense({ code: ..., note: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await issueLicense(dataConnect, issueLicenseVars);

console.log(data.license_insert);

// Or, you can use the `Promise` API.
issueLicense(issueLicenseVars).then((response) => {
  const data = response.data;
  console.log(data.license_insert);
});
```

### Using `IssueLicense`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, issueLicenseRef, IssueLicenseVariables } from '@firebasegen/default-connector';

// The `IssueLicense` mutation requires an argument of type `IssueLicenseVariables`:
const issueLicenseVars: IssueLicenseVariables = {
  code: ..., 
  note: ..., // optional
};

// Call the `issueLicenseRef()` function to get a reference to the mutation.
const ref = issueLicenseRef(issueLicenseVars);
// Variables can be defined inline as well.
const ref = issueLicenseRef({ code: ..., note: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = issueLicenseRef(dataConnect, issueLicenseVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.license_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.license_insert);
});
```

## ClaimFoundingCompany
You can execute the `ClaimFoundingCompany` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
claimFoundingCompany(): MutationPromise<ClaimFoundingCompanyData, undefined>;

interface ClaimFoundingCompanyRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): MutationRef<ClaimFoundingCompanyData, undefined>;
}
export const claimFoundingCompanyRef: ClaimFoundingCompanyRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
claimFoundingCompany(dc: DataConnect): MutationPromise<ClaimFoundingCompanyData, undefined>;

interface ClaimFoundingCompanyRef {
  ...
  (dc: DataConnect): MutationRef<ClaimFoundingCompanyData, undefined>;
}
export const claimFoundingCompanyRef: ClaimFoundingCompanyRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the claimFoundingCompanyRef:
```typescript
const name = claimFoundingCompanyRef.operationName;
console.log(name);
```

### Variables
The `ClaimFoundingCompany` mutation has no variables.
### Return Type
Recall that executing the `ClaimFoundingCompany` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ClaimFoundingCompanyData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ClaimFoundingCompany`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, claimFoundingCompany } from '@firebasegen/default-connector';


// Call the `claimFoundingCompany()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await claimFoundingCompany();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await claimFoundingCompany(dataConnect);

console.log(data.company_upsert);
console.log(data.member_upsert);
console.log(data.vehicle_updateMany);
console.log(data.driver_updateMany);
console.log(data.financeEntry_updateMany);
console.log(data.telemetryAlert_updateMany);
console.log(data.payable_updateMany);
console.log(data.trip_updateMany);
console.log(data.document_updateMany);
console.log(data.maintenancePlan_updateMany);
console.log(data.maintenanceOrder_updateMany);
console.log(data.fuelEntry_updateMany);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
claimFoundingCompany().then((response) => {
  const data = response.data;
  console.log(data.company_upsert);
  console.log(data.member_upsert);
  console.log(data.vehicle_updateMany);
  console.log(data.driver_updateMany);
  console.log(data.financeEntry_updateMany);
  console.log(data.telemetryAlert_updateMany);
  console.log(data.payable_updateMany);
  console.log(data.trip_updateMany);
  console.log(data.document_updateMany);
  console.log(data.maintenancePlan_updateMany);
  console.log(data.maintenanceOrder_updateMany);
  console.log(data.fuelEntry_updateMany);
  console.log(data.auditLog_insert);
});
```

### Using `ClaimFoundingCompany`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, claimFoundingCompanyRef } from '@firebasegen/default-connector';


// Call the `claimFoundingCompanyRef()` function to get a reference to the mutation.
const ref = claimFoundingCompanyRef();

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = claimFoundingCompanyRef(dataConnect);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.company_upsert);
console.log(data.member_upsert);
console.log(data.vehicle_updateMany);
console.log(data.driver_updateMany);
console.log(data.financeEntry_updateMany);
console.log(data.telemetryAlert_updateMany);
console.log(data.payable_updateMany);
console.log(data.trip_updateMany);
console.log(data.document_updateMany);
console.log(data.maintenancePlan_updateMany);
console.log(data.maintenanceOrder_updateMany);
console.log(data.fuelEntry_updateMany);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.company_upsert);
  console.log(data.member_upsert);
  console.log(data.vehicle_updateMany);
  console.log(data.driver_updateMany);
  console.log(data.financeEntry_updateMany);
  console.log(data.telemetryAlert_updateMany);
  console.log(data.payable_updateMany);
  console.log(data.trip_updateMany);
  console.log(data.document_updateMany);
  console.log(data.maintenancePlan_updateMany);
  console.log(data.maintenanceOrder_updateMany);
  console.log(data.fuelEntry_updateMany);
  console.log(data.auditLog_insert);
});
```

## UpsertMember
You can execute the `UpsertMember` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
upsertMember(vars: UpsertMemberVariables): MutationPromise<UpsertMemberData, UpsertMemberVariables>;

interface UpsertMemberRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpsertMemberVariables): MutationRef<UpsertMemberData, UpsertMemberVariables>;
}
export const upsertMemberRef: UpsertMemberRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
upsertMember(dc: DataConnect, vars: UpsertMemberVariables): MutationPromise<UpsertMemberData, UpsertMemberVariables>;

interface UpsertMemberRef {
  ...
  (dc: DataConnect, vars: UpsertMemberVariables): MutationRef<UpsertMemberData, UpsertMemberVariables>;
}
export const upsertMemberRef: UpsertMemberRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the upsertMemberRef:
```typescript
const name = upsertMemberRef.operationName;
console.log(name);
```

### Variables
The `UpsertMember` mutation requires an argument of type `UpsertMemberVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpsertMemberVariables {
  companyId: UUIDString;
  email: string;
  name?: string | null;
  role: string;
  active: boolean;
}
```
### Return Type
Recall that executing the `UpsertMember` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpsertMemberData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpsertMemberData {
  member_upsert: Member_Key;
  auditLog_insert: AuditLog_Key;
}
```
### Using `UpsertMember`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, upsertMember, UpsertMemberVariables } from '@firebasegen/default-connector';

// The `UpsertMember` mutation requires an argument of type `UpsertMemberVariables`:
const upsertMemberVars: UpsertMemberVariables = {
  companyId: ..., 
  email: ..., 
  name: ..., // optional
  role: ..., 
  active: ..., 
};

// Call the `upsertMember()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await upsertMember(upsertMemberVars);
// Variables can be defined inline as well.
const { data } = await upsertMember({ companyId: ..., email: ..., name: ..., role: ..., active: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await upsertMember(dataConnect, upsertMemberVars);

console.log(data.member_upsert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
upsertMember(upsertMemberVars).then((response) => {
  const data = response.data;
  console.log(data.member_upsert);
  console.log(data.auditLog_insert);
});
```

### Using `UpsertMember`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, upsertMemberRef, UpsertMemberVariables } from '@firebasegen/default-connector';

// The `UpsertMember` mutation requires an argument of type `UpsertMemberVariables`:
const upsertMemberVars: UpsertMemberVariables = {
  companyId: ..., 
  email: ..., 
  name: ..., // optional
  role: ..., 
  active: ..., 
};

// Call the `upsertMemberRef()` function to get a reference to the mutation.
const ref = upsertMemberRef(upsertMemberVars);
// Variables can be defined inline as well.
const ref = upsertMemberRef({ companyId: ..., email: ..., name: ..., role: ..., active: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = upsertMemberRef(dataConnect, upsertMemberVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.member_upsert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.member_upsert);
  console.log(data.auditLog_insert);
});
```

## DeleteMember
You can execute the `DeleteMember` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteMember(vars: DeleteMemberVariables): MutationPromise<DeleteMemberData, DeleteMemberVariables>;

interface DeleteMemberRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteMemberVariables): MutationRef<DeleteMemberData, DeleteMemberVariables>;
}
export const deleteMemberRef: DeleteMemberRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteMember(dc: DataConnect, vars: DeleteMemberVariables): MutationPromise<DeleteMemberData, DeleteMemberVariables>;

interface DeleteMemberRef {
  ...
  (dc: DataConnect, vars: DeleteMemberVariables): MutationRef<DeleteMemberData, DeleteMemberVariables>;
}
export const deleteMemberRef: DeleteMemberRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteMemberRef:
```typescript
const name = deleteMemberRef.operationName;
console.log(name);
```

### Variables
The `DeleteMember` mutation requires an argument of type `DeleteMemberVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteMemberVariables {
  companyId: UUIDString;
  email: string;
}
```
### Return Type
Recall that executing the `DeleteMember` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteMemberData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteMemberData {
  member_delete?: Member_Key | null;
  auditLog_insert: AuditLog_Key;
}
```
### Using `DeleteMember`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteMember, DeleteMemberVariables } from '@firebasegen/default-connector';

// The `DeleteMember` mutation requires an argument of type `DeleteMemberVariables`:
const deleteMemberVars: DeleteMemberVariables = {
  companyId: ..., 
  email: ..., 
};

// Call the `deleteMember()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteMember(deleteMemberVars);
// Variables can be defined inline as well.
const { data } = await deleteMember({ companyId: ..., email: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteMember(dataConnect, deleteMemberVars);

console.log(data.member_delete);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
deleteMember(deleteMemberVars).then((response) => {
  const data = response.data;
  console.log(data.member_delete);
  console.log(data.auditLog_insert);
});
```

### Using `DeleteMember`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteMemberRef, DeleteMemberVariables } from '@firebasegen/default-connector';

// The `DeleteMember` mutation requires an argument of type `DeleteMemberVariables`:
const deleteMemberVars: DeleteMemberVariables = {
  companyId: ..., 
  email: ..., 
};

// Call the `deleteMemberRef()` function to get a reference to the mutation.
const ref = deleteMemberRef(deleteMemberVars);
// Variables can be defined inline as well.
const ref = deleteMemberRef({ companyId: ..., email: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteMemberRef(dataConnect, deleteMemberVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.member_delete);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.member_delete);
  console.log(data.auditLog_insert);
});
```

## DeleteMemberAsGestor
You can execute the `DeleteMemberAsGestor` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteMemberAsGestor(vars: DeleteMemberAsGestorVariables): MutationPromise<DeleteMemberAsGestorData, DeleteMemberAsGestorVariables>;

interface DeleteMemberAsGestorRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteMemberAsGestorVariables): MutationRef<DeleteMemberAsGestorData, DeleteMemberAsGestorVariables>;
}
export const deleteMemberAsGestorRef: DeleteMemberAsGestorRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteMemberAsGestor(dc: DataConnect, vars: DeleteMemberAsGestorVariables): MutationPromise<DeleteMemberAsGestorData, DeleteMemberAsGestorVariables>;

interface DeleteMemberAsGestorRef {
  ...
  (dc: DataConnect, vars: DeleteMemberAsGestorVariables): MutationRef<DeleteMemberAsGestorData, DeleteMemberAsGestorVariables>;
}
export const deleteMemberAsGestorRef: DeleteMemberAsGestorRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteMemberAsGestorRef:
```typescript
const name = deleteMemberAsGestorRef.operationName;
console.log(name);
```

### Variables
The `DeleteMemberAsGestor` mutation requires an argument of type `DeleteMemberAsGestorVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteMemberAsGestorVariables {
  companyId: UUIDString;
  email: string;
}
```
### Return Type
Recall that executing the `DeleteMemberAsGestor` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteMemberAsGestorData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteMemberAsGestorData {
  member_delete?: Member_Key | null;
  auditLog_insert: AuditLog_Key;
}
```
### Using `DeleteMemberAsGestor`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteMemberAsGestor, DeleteMemberAsGestorVariables } from '@firebasegen/default-connector';

// The `DeleteMemberAsGestor` mutation requires an argument of type `DeleteMemberAsGestorVariables`:
const deleteMemberAsGestorVars: DeleteMemberAsGestorVariables = {
  companyId: ..., 
  email: ..., 
};

// Call the `deleteMemberAsGestor()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteMemberAsGestor(deleteMemberAsGestorVars);
// Variables can be defined inline as well.
const { data } = await deleteMemberAsGestor({ companyId: ..., email: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteMemberAsGestor(dataConnect, deleteMemberAsGestorVars);

console.log(data.member_delete);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
deleteMemberAsGestor(deleteMemberAsGestorVars).then((response) => {
  const data = response.data;
  console.log(data.member_delete);
  console.log(data.auditLog_insert);
});
```

### Using `DeleteMemberAsGestor`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteMemberAsGestorRef, DeleteMemberAsGestorVariables } from '@firebasegen/default-connector';

// The `DeleteMemberAsGestor` mutation requires an argument of type `DeleteMemberAsGestorVariables`:
const deleteMemberAsGestorVars: DeleteMemberAsGestorVariables = {
  companyId: ..., 
  email: ..., 
};

// Call the `deleteMemberAsGestorRef()` function to get a reference to the mutation.
const ref = deleteMemberAsGestorRef(deleteMemberAsGestorVars);
// Variables can be defined inline as well.
const ref = deleteMemberAsGestorRef({ companyId: ..., email: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteMemberAsGestorRef(dataConnect, deleteMemberAsGestorVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.member_delete);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.member_delete);
  console.log(data.auditLog_insert);
});
```

## UpsertMemberAsGestor
You can execute the `UpsertMemberAsGestor` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
upsertMemberAsGestor(vars: UpsertMemberAsGestorVariables): MutationPromise<UpsertMemberAsGestorData, UpsertMemberAsGestorVariables>;

interface UpsertMemberAsGestorRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpsertMemberAsGestorVariables): MutationRef<UpsertMemberAsGestorData, UpsertMemberAsGestorVariables>;
}
export const upsertMemberAsGestorRef: UpsertMemberAsGestorRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
upsertMemberAsGestor(dc: DataConnect, vars: UpsertMemberAsGestorVariables): MutationPromise<UpsertMemberAsGestorData, UpsertMemberAsGestorVariables>;

interface UpsertMemberAsGestorRef {
  ...
  (dc: DataConnect, vars: UpsertMemberAsGestorVariables): MutationRef<UpsertMemberAsGestorData, UpsertMemberAsGestorVariables>;
}
export const upsertMemberAsGestorRef: UpsertMemberAsGestorRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the upsertMemberAsGestorRef:
```typescript
const name = upsertMemberAsGestorRef.operationName;
console.log(name);
```

### Variables
The `UpsertMemberAsGestor` mutation requires an argument of type `UpsertMemberAsGestorVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpsertMemberAsGestorVariables {
  companyId: UUIDString;
  email: string;
  name?: string | null;
  role: string;
  active: boolean;
}
```
### Return Type
Recall that executing the `UpsertMemberAsGestor` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpsertMemberAsGestorData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpsertMemberAsGestorData {
  member_upsert: Member_Key;
  auditLog_insert: AuditLog_Key;
}
```
### Using `UpsertMemberAsGestor`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, upsertMemberAsGestor, UpsertMemberAsGestorVariables } from '@firebasegen/default-connector';

// The `UpsertMemberAsGestor` mutation requires an argument of type `UpsertMemberAsGestorVariables`:
const upsertMemberAsGestorVars: UpsertMemberAsGestorVariables = {
  companyId: ..., 
  email: ..., 
  name: ..., // optional
  role: ..., 
  active: ..., 
};

// Call the `upsertMemberAsGestor()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await upsertMemberAsGestor(upsertMemberAsGestorVars);
// Variables can be defined inline as well.
const { data } = await upsertMemberAsGestor({ companyId: ..., email: ..., name: ..., role: ..., active: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await upsertMemberAsGestor(dataConnect, upsertMemberAsGestorVars);

console.log(data.member_upsert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
upsertMemberAsGestor(upsertMemberAsGestorVars).then((response) => {
  const data = response.data;
  console.log(data.member_upsert);
  console.log(data.auditLog_insert);
});
```

### Using `UpsertMemberAsGestor`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, upsertMemberAsGestorRef, UpsertMemberAsGestorVariables } from '@firebasegen/default-connector';

// The `UpsertMemberAsGestor` mutation requires an argument of type `UpsertMemberAsGestorVariables`:
const upsertMemberAsGestorVars: UpsertMemberAsGestorVariables = {
  companyId: ..., 
  email: ..., 
  name: ..., // optional
  role: ..., 
  active: ..., 
};

// Call the `upsertMemberAsGestorRef()` function to get a reference to the mutation.
const ref = upsertMemberAsGestorRef(upsertMemberAsGestorVars);
// Variables can be defined inline as well.
const ref = upsertMemberAsGestorRef({ companyId: ..., email: ..., name: ..., role: ..., active: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = upsertMemberAsGestorRef(dataConnect, upsertMemberAsGestorVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.member_upsert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.member_upsert);
  console.log(data.auditLog_insert);
});
```

## AddFinanceEntry
You can execute the `AddFinanceEntry` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
addFinanceEntry(vars: AddFinanceEntryVariables): MutationPromise<AddFinanceEntryData, AddFinanceEntryVariables>;

interface AddFinanceEntryRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddFinanceEntryVariables): MutationRef<AddFinanceEntryData, AddFinanceEntryVariables>;
}
export const addFinanceEntryRef: AddFinanceEntryRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
addFinanceEntry(dc: DataConnect, vars: AddFinanceEntryVariables): MutationPromise<AddFinanceEntryData, AddFinanceEntryVariables>;

interface AddFinanceEntryRef {
  ...
  (dc: DataConnect, vars: AddFinanceEntryVariables): MutationRef<AddFinanceEntryData, AddFinanceEntryVariables>;
}
export const addFinanceEntryRef: AddFinanceEntryRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the addFinanceEntryRef:
```typescript
const name = addFinanceEntryRef.operationName;
console.log(name);
```

### Variables
The `AddFinanceEntry` mutation requires an argument of type `AddFinanceEntryVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface AddFinanceEntryVariables {
  companyId: UUIDString;
  kind: string;
  category: string;
  amount: number;
  date: DateString;
  note?: string | null;
}
```
### Return Type
Recall that executing the `AddFinanceEntry` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AddFinanceEntryData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AddFinanceEntryData {
  financeEntry_insert: FinanceEntry_Key;
  auditLog_insert: AuditLog_Key;
}
```
### Using `AddFinanceEntry`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addFinanceEntry, AddFinanceEntryVariables } from '@firebasegen/default-connector';

// The `AddFinanceEntry` mutation requires an argument of type `AddFinanceEntryVariables`:
const addFinanceEntryVars: AddFinanceEntryVariables = {
  companyId: ..., 
  kind: ..., 
  category: ..., 
  amount: ..., 
  date: ..., 
  note: ..., // optional
};

// Call the `addFinanceEntry()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addFinanceEntry(addFinanceEntryVars);
// Variables can be defined inline as well.
const { data } = await addFinanceEntry({ companyId: ..., kind: ..., category: ..., amount: ..., date: ..., note: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addFinanceEntry(dataConnect, addFinanceEntryVars);

console.log(data.financeEntry_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
addFinanceEntry(addFinanceEntryVars).then((response) => {
  const data = response.data;
  console.log(data.financeEntry_insert);
  console.log(data.auditLog_insert);
});
```

### Using `AddFinanceEntry`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addFinanceEntryRef, AddFinanceEntryVariables } from '@firebasegen/default-connector';

// The `AddFinanceEntry` mutation requires an argument of type `AddFinanceEntryVariables`:
const addFinanceEntryVars: AddFinanceEntryVariables = {
  companyId: ..., 
  kind: ..., 
  category: ..., 
  amount: ..., 
  date: ..., 
  note: ..., // optional
};

// Call the `addFinanceEntryRef()` function to get a reference to the mutation.
const ref = addFinanceEntryRef(addFinanceEntryVars);
// Variables can be defined inline as well.
const ref = addFinanceEntryRef({ companyId: ..., kind: ..., category: ..., amount: ..., date: ..., note: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addFinanceEntryRef(dataConnect, addFinanceEntryVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.financeEntry_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.financeEntry_insert);
  console.log(data.auditLog_insert);
});
```

## AddPayable
You can execute the `AddPayable` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
addPayable(vars: AddPayableVariables): MutationPromise<AddPayableData, AddPayableVariables>;

interface AddPayableRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddPayableVariables): MutationRef<AddPayableData, AddPayableVariables>;
}
export const addPayableRef: AddPayableRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
addPayable(dc: DataConnect, vars: AddPayableVariables): MutationPromise<AddPayableData, AddPayableVariables>;

interface AddPayableRef {
  ...
  (dc: DataConnect, vars: AddPayableVariables): MutationRef<AddPayableData, AddPayableVariables>;
}
export const addPayableRef: AddPayableRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the addPayableRef:
```typescript
const name = addPayableRef.operationName;
console.log(name);
```

### Variables
The `AddPayable` mutation requires an argument of type `AddPayableVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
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
```
### Return Type
Recall that executing the `AddPayable` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AddPayableData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AddPayableData {
  payable_insert: Payable_Key;
  auditLog_insert: AuditLog_Key;
}
```
### Using `AddPayable`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addPayable, AddPayableVariables } from '@firebasegen/default-connector';

// The `AddPayable` mutation requires an argument of type `AddPayableVariables`:
const addPayableVars: AddPayableVariables = {
  companyId: ..., 
  kind: ..., 
  description: ..., 
  counterparty: ..., // optional
  category: ..., // optional
  amount: ..., 
  dueDate: ..., 
  vehicleId: ..., // optional
};

// Call the `addPayable()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addPayable(addPayableVars);
// Variables can be defined inline as well.
const { data } = await addPayable({ companyId: ..., kind: ..., description: ..., counterparty: ..., category: ..., amount: ..., dueDate: ..., vehicleId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addPayable(dataConnect, addPayableVars);

console.log(data.payable_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
addPayable(addPayableVars).then((response) => {
  const data = response.data;
  console.log(data.payable_insert);
  console.log(data.auditLog_insert);
});
```

### Using `AddPayable`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addPayableRef, AddPayableVariables } from '@firebasegen/default-connector';

// The `AddPayable` mutation requires an argument of type `AddPayableVariables`:
const addPayableVars: AddPayableVariables = {
  companyId: ..., 
  kind: ..., 
  description: ..., 
  counterparty: ..., // optional
  category: ..., // optional
  amount: ..., 
  dueDate: ..., 
  vehicleId: ..., // optional
};

// Call the `addPayableRef()` function to get a reference to the mutation.
const ref = addPayableRef(addPayableVars);
// Variables can be defined inline as well.
const ref = addPayableRef({ companyId: ..., kind: ..., description: ..., counterparty: ..., category: ..., amount: ..., dueDate: ..., vehicleId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addPayableRef(dataConnect, addPayableVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.payable_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.payable_insert);
  console.log(data.auditLog_insert);
});
```

## MarkPayablePaid
You can execute the `MarkPayablePaid` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
markPayablePaid(vars: MarkPayablePaidVariables): MutationPromise<MarkPayablePaidData, MarkPayablePaidVariables>;

interface MarkPayablePaidRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: MarkPayablePaidVariables): MutationRef<MarkPayablePaidData, MarkPayablePaidVariables>;
}
export const markPayablePaidRef: MarkPayablePaidRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
markPayablePaid(dc: DataConnect, vars: MarkPayablePaidVariables): MutationPromise<MarkPayablePaidData, MarkPayablePaidVariables>;

interface MarkPayablePaidRef {
  ...
  (dc: DataConnect, vars: MarkPayablePaidVariables): MutationRef<MarkPayablePaidData, MarkPayablePaidVariables>;
}
export const markPayablePaidRef: MarkPayablePaidRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the markPayablePaidRef:
```typescript
const name = markPayablePaidRef.operationName;
console.log(name);
```

### Variables
The `MarkPayablePaid` mutation requires an argument of type `MarkPayablePaidVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface MarkPayablePaidVariables {
  companyId: UUIDString;
  id: UUIDString;
  paidAt: DateString;
}
```
### Return Type
Recall that executing the `MarkPayablePaid` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `MarkPayablePaidData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface MarkPayablePaidData {
  payable_updateMany: number;
  auditLog_insert: AuditLog_Key;
}
```
### Using `MarkPayablePaid`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, markPayablePaid, MarkPayablePaidVariables } from '@firebasegen/default-connector';

// The `MarkPayablePaid` mutation requires an argument of type `MarkPayablePaidVariables`:
const markPayablePaidVars: MarkPayablePaidVariables = {
  companyId: ..., 
  id: ..., 
  paidAt: ..., 
};

// Call the `markPayablePaid()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await markPayablePaid(markPayablePaidVars);
// Variables can be defined inline as well.
const { data } = await markPayablePaid({ companyId: ..., id: ..., paidAt: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await markPayablePaid(dataConnect, markPayablePaidVars);

console.log(data.payable_updateMany);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
markPayablePaid(markPayablePaidVars).then((response) => {
  const data = response.data;
  console.log(data.payable_updateMany);
  console.log(data.auditLog_insert);
});
```

### Using `MarkPayablePaid`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, markPayablePaidRef, MarkPayablePaidVariables } from '@firebasegen/default-connector';

// The `MarkPayablePaid` mutation requires an argument of type `MarkPayablePaidVariables`:
const markPayablePaidVars: MarkPayablePaidVariables = {
  companyId: ..., 
  id: ..., 
  paidAt: ..., 
};

// Call the `markPayablePaidRef()` function to get a reference to the mutation.
const ref = markPayablePaidRef(markPayablePaidVars);
// Variables can be defined inline as well.
const ref = markPayablePaidRef({ companyId: ..., id: ..., paidAt: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = markPayablePaidRef(dataConnect, markPayablePaidVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.payable_updateMany);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.payable_updateMany);
  console.log(data.auditLog_insert);
});
```

## AddVehicle
You can execute the `AddVehicle` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
addVehicle(vars: AddVehicleVariables): MutationPromise<AddVehicleData, AddVehicleVariables>;

interface AddVehicleRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddVehicleVariables): MutationRef<AddVehicleData, AddVehicleVariables>;
}
export const addVehicleRef: AddVehicleRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
addVehicle(dc: DataConnect, vars: AddVehicleVariables): MutationPromise<AddVehicleData, AddVehicleVariables>;

interface AddVehicleRef {
  ...
  (dc: DataConnect, vars: AddVehicleVariables): MutationRef<AddVehicleData, AddVehicleVariables>;
}
export const addVehicleRef: AddVehicleRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the addVehicleRef:
```typescript
const name = addVehicleRef.operationName;
console.log(name);
```

### Variables
The `AddVehicle` mutation requires an argument of type `AddVehicleVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface AddVehicleVariables {
  companyId: UUIDString;
  plate: string;
  model: string;
  year?: string | null;
  status: string;
  odometerKm?: number | null;
}
```
### Return Type
Recall that executing the `AddVehicle` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AddVehicleData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AddVehicleData {
  vehicle_insert: Vehicle_Key;
  auditLog_insert: AuditLog_Key;
}
```
### Using `AddVehicle`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addVehicle, AddVehicleVariables } from '@firebasegen/default-connector';

// The `AddVehicle` mutation requires an argument of type `AddVehicleVariables`:
const addVehicleVars: AddVehicleVariables = {
  companyId: ..., 
  plate: ..., 
  model: ..., 
  year: ..., // optional
  status: ..., 
  odometerKm: ..., // optional
};

// Call the `addVehicle()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addVehicle(addVehicleVars);
// Variables can be defined inline as well.
const { data } = await addVehicle({ companyId: ..., plate: ..., model: ..., year: ..., status: ..., odometerKm: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addVehicle(dataConnect, addVehicleVars);

console.log(data.vehicle_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
addVehicle(addVehicleVars).then((response) => {
  const data = response.data;
  console.log(data.vehicle_insert);
  console.log(data.auditLog_insert);
});
```

### Using `AddVehicle`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addVehicleRef, AddVehicleVariables } from '@firebasegen/default-connector';

// The `AddVehicle` mutation requires an argument of type `AddVehicleVariables`:
const addVehicleVars: AddVehicleVariables = {
  companyId: ..., 
  plate: ..., 
  model: ..., 
  year: ..., // optional
  status: ..., 
  odometerKm: ..., // optional
};

// Call the `addVehicleRef()` function to get a reference to the mutation.
const ref = addVehicleRef(addVehicleVars);
// Variables can be defined inline as well.
const ref = addVehicleRef({ companyId: ..., plate: ..., model: ..., year: ..., status: ..., odometerKm: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addVehicleRef(dataConnect, addVehicleVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.vehicle_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.vehicle_insert);
  console.log(data.auditLog_insert);
});
```

## AddDriver
You can execute the `AddDriver` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
addDriver(vars: AddDriverVariables): MutationPromise<AddDriverData, AddDriverVariables>;

interface AddDriverRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddDriverVariables): MutationRef<AddDriverData, AddDriverVariables>;
}
export const addDriverRef: AddDriverRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
addDriver(dc: DataConnect, vars: AddDriverVariables): MutationPromise<AddDriverData, AddDriverVariables>;

interface AddDriverRef {
  ...
  (dc: DataConnect, vars: AddDriverVariables): MutationRef<AddDriverData, AddDriverVariables>;
}
export const addDriverRef: AddDriverRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the addDriverRef:
```typescript
const name = addDriverRef.operationName;
console.log(name);
```

### Variables
The `AddDriver` mutation requires an argument of type `AddDriverVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface AddDriverVariables {
  companyId: UUIDString;
  name: string;
  initials?: string | null;
  score?: number | null;
  vehicleId?: UUIDString | null;
  email?: string | null;
}
```
### Return Type
Recall that executing the `AddDriver` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AddDriverData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AddDriverData {
  driver_insert: Driver_Key;
  auditLog_insert: AuditLog_Key;
}
```
### Using `AddDriver`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addDriver, AddDriverVariables } from '@firebasegen/default-connector';

// The `AddDriver` mutation requires an argument of type `AddDriverVariables`:
const addDriverVars: AddDriverVariables = {
  companyId: ..., 
  name: ..., 
  initials: ..., // optional
  score: ..., // optional
  vehicleId: ..., // optional
  email: ..., // optional
};

// Call the `addDriver()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addDriver(addDriverVars);
// Variables can be defined inline as well.
const { data } = await addDriver({ companyId: ..., name: ..., initials: ..., score: ..., vehicleId: ..., email: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addDriver(dataConnect, addDriverVars);

console.log(data.driver_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
addDriver(addDriverVars).then((response) => {
  const data = response.data;
  console.log(data.driver_insert);
  console.log(data.auditLog_insert);
});
```

### Using `AddDriver`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addDriverRef, AddDriverVariables } from '@firebasegen/default-connector';

// The `AddDriver` mutation requires an argument of type `AddDriverVariables`:
const addDriverVars: AddDriverVariables = {
  companyId: ..., 
  name: ..., 
  initials: ..., // optional
  score: ..., // optional
  vehicleId: ..., // optional
  email: ..., // optional
};

// Call the `addDriverRef()` function to get a reference to the mutation.
const ref = addDriverRef(addDriverVars);
// Variables can be defined inline as well.
const ref = addDriverRef({ companyId: ..., name: ..., initials: ..., score: ..., vehicleId: ..., email: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addDriverRef(dataConnect, addDriverVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.driver_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.driver_insert);
  console.log(data.auditLog_insert);
});
```

## LinkDriverEmail
You can execute the `LinkDriverEmail` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
linkDriverEmail(vars: LinkDriverEmailVariables): MutationPromise<LinkDriverEmailData, LinkDriverEmailVariables>;

interface LinkDriverEmailRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: LinkDriverEmailVariables): MutationRef<LinkDriverEmailData, LinkDriverEmailVariables>;
}
export const linkDriverEmailRef: LinkDriverEmailRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
linkDriverEmail(dc: DataConnect, vars: LinkDriverEmailVariables): MutationPromise<LinkDriverEmailData, LinkDriverEmailVariables>;

interface LinkDriverEmailRef {
  ...
  (dc: DataConnect, vars: LinkDriverEmailVariables): MutationRef<LinkDriverEmailData, LinkDriverEmailVariables>;
}
export const linkDriverEmailRef: LinkDriverEmailRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the linkDriverEmailRef:
```typescript
const name = linkDriverEmailRef.operationName;
console.log(name);
```

### Variables
The `LinkDriverEmail` mutation requires an argument of type `LinkDriverEmailVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface LinkDriverEmailVariables {
  companyId: UUIDString;
  id: UUIDString;
  email?: string | null;
}
```
### Return Type
Recall that executing the `LinkDriverEmail` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `LinkDriverEmailData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface LinkDriverEmailData {
  driver_updateMany: number;
  auditLog_insert: AuditLog_Key;
}
```
### Using `LinkDriverEmail`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, linkDriverEmail, LinkDriverEmailVariables } from '@firebasegen/default-connector';

// The `LinkDriverEmail` mutation requires an argument of type `LinkDriverEmailVariables`:
const linkDriverEmailVars: LinkDriverEmailVariables = {
  companyId: ..., 
  id: ..., 
  email: ..., // optional
};

// Call the `linkDriverEmail()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await linkDriverEmail(linkDriverEmailVars);
// Variables can be defined inline as well.
const { data } = await linkDriverEmail({ companyId: ..., id: ..., email: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await linkDriverEmail(dataConnect, linkDriverEmailVars);

console.log(data.driver_updateMany);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
linkDriverEmail(linkDriverEmailVars).then((response) => {
  const data = response.data;
  console.log(data.driver_updateMany);
  console.log(data.auditLog_insert);
});
```

### Using `LinkDriverEmail`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, linkDriverEmailRef, LinkDriverEmailVariables } from '@firebasegen/default-connector';

// The `LinkDriverEmail` mutation requires an argument of type `LinkDriverEmailVariables`:
const linkDriverEmailVars: LinkDriverEmailVariables = {
  companyId: ..., 
  id: ..., 
  email: ..., // optional
};

// Call the `linkDriverEmailRef()` function to get a reference to the mutation.
const ref = linkDriverEmailRef(linkDriverEmailVars);
// Variables can be defined inline as well.
const ref = linkDriverEmailRef({ companyId: ..., id: ..., email: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = linkDriverEmailRef(dataConnect, linkDriverEmailVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.driver_updateMany);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.driver_updateMany);
  console.log(data.auditLog_insert);
});
```

## EnsureMyDriver
You can execute the `EnsureMyDriver` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
ensureMyDriver(vars: EnsureMyDriverVariables): MutationPromise<EnsureMyDriverData, EnsureMyDriverVariables>;

interface EnsureMyDriverRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: EnsureMyDriverVariables): MutationRef<EnsureMyDriverData, EnsureMyDriverVariables>;
}
export const ensureMyDriverRef: EnsureMyDriverRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
ensureMyDriver(dc: DataConnect, vars: EnsureMyDriverVariables): MutationPromise<EnsureMyDriverData, EnsureMyDriverVariables>;

interface EnsureMyDriverRef {
  ...
  (dc: DataConnect, vars: EnsureMyDriverVariables): MutationRef<EnsureMyDriverData, EnsureMyDriverVariables>;
}
export const ensureMyDriverRef: EnsureMyDriverRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the ensureMyDriverRef:
```typescript
const name = ensureMyDriverRef.operationName;
console.log(name);
```

### Variables
The `EnsureMyDriver` mutation requires an argument of type `EnsureMyDriverVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface EnsureMyDriverVariables {
  companyId: UUIDString;
  name: string;
}
```
### Return Type
Recall that executing the `EnsureMyDriver` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `EnsureMyDriverData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface EnsureMyDriverData {
  driver_insert: Driver_Key;
  auditLog_insert: AuditLog_Key;
}
```
### Using `EnsureMyDriver`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, ensureMyDriver, EnsureMyDriverVariables } from '@firebasegen/default-connector';

// The `EnsureMyDriver` mutation requires an argument of type `EnsureMyDriverVariables`:
const ensureMyDriverVars: EnsureMyDriverVariables = {
  companyId: ..., 
  name: ..., 
};

// Call the `ensureMyDriver()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await ensureMyDriver(ensureMyDriverVars);
// Variables can be defined inline as well.
const { data } = await ensureMyDriver({ companyId: ..., name: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await ensureMyDriver(dataConnect, ensureMyDriverVars);

console.log(data.driver_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
ensureMyDriver(ensureMyDriverVars).then((response) => {
  const data = response.data;
  console.log(data.driver_insert);
  console.log(data.auditLog_insert);
});
```

### Using `EnsureMyDriver`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, ensureMyDriverRef, EnsureMyDriverVariables } from '@firebasegen/default-connector';

// The `EnsureMyDriver` mutation requires an argument of type `EnsureMyDriverVariables`:
const ensureMyDriverVars: EnsureMyDriverVariables = {
  companyId: ..., 
  name: ..., 
};

// Call the `ensureMyDriverRef()` function to get a reference to the mutation.
const ref = ensureMyDriverRef(ensureMyDriverVars);
// Variables can be defined inline as well.
const ref = ensureMyDriverRef({ companyId: ..., name: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = ensureMyDriverRef(dataConnect, ensureMyDriverVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.driver_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.driver_insert);
  console.log(data.auditLog_insert);
});
```

## AddTelemetryAlert
You can execute the `AddTelemetryAlert` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
addTelemetryAlert(vars: AddTelemetryAlertVariables): MutationPromise<AddTelemetryAlertData, AddTelemetryAlertVariables>;

interface AddTelemetryAlertRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddTelemetryAlertVariables): MutationRef<AddTelemetryAlertData, AddTelemetryAlertVariables>;
}
export const addTelemetryAlertRef: AddTelemetryAlertRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
addTelemetryAlert(dc: DataConnect, vars: AddTelemetryAlertVariables): MutationPromise<AddTelemetryAlertData, AddTelemetryAlertVariables>;

interface AddTelemetryAlertRef {
  ...
  (dc: DataConnect, vars: AddTelemetryAlertVariables): MutationRef<AddTelemetryAlertData, AddTelemetryAlertVariables>;
}
export const addTelemetryAlertRef: AddTelemetryAlertRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the addTelemetryAlertRef:
```typescript
const name = addTelemetryAlertRef.operationName;
console.log(name);
```

### Variables
The `AddTelemetryAlert` mutation requires an argument of type `AddTelemetryAlertVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface AddTelemetryAlertVariables {
  companyId: UUIDString;
  level: string;
  title: string;
  description?: string | null;
  vehicleId?: UUIDString | null;
}
```
### Return Type
Recall that executing the `AddTelemetryAlert` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AddTelemetryAlertData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AddTelemetryAlertData {
  telemetryAlert_insert: TelemetryAlert_Key;
  auditLog_insert: AuditLog_Key;
}
```
### Using `AddTelemetryAlert`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addTelemetryAlert, AddTelemetryAlertVariables } from '@firebasegen/default-connector';

// The `AddTelemetryAlert` mutation requires an argument of type `AddTelemetryAlertVariables`:
const addTelemetryAlertVars: AddTelemetryAlertVariables = {
  companyId: ..., 
  level: ..., 
  title: ..., 
  description: ..., // optional
  vehicleId: ..., // optional
};

// Call the `addTelemetryAlert()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addTelemetryAlert(addTelemetryAlertVars);
// Variables can be defined inline as well.
const { data } = await addTelemetryAlert({ companyId: ..., level: ..., title: ..., description: ..., vehicleId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addTelemetryAlert(dataConnect, addTelemetryAlertVars);

console.log(data.telemetryAlert_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
addTelemetryAlert(addTelemetryAlertVars).then((response) => {
  const data = response.data;
  console.log(data.telemetryAlert_insert);
  console.log(data.auditLog_insert);
});
```

### Using `AddTelemetryAlert`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addTelemetryAlertRef, AddTelemetryAlertVariables } from '@firebasegen/default-connector';

// The `AddTelemetryAlert` mutation requires an argument of type `AddTelemetryAlertVariables`:
const addTelemetryAlertVars: AddTelemetryAlertVariables = {
  companyId: ..., 
  level: ..., 
  title: ..., 
  description: ..., // optional
  vehicleId: ..., // optional
};

// Call the `addTelemetryAlertRef()` function to get a reference to the mutation.
const ref = addTelemetryAlertRef(addTelemetryAlertVars);
// Variables can be defined inline as well.
const ref = addTelemetryAlertRef({ companyId: ..., level: ..., title: ..., description: ..., vehicleId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addTelemetryAlertRef(dataConnect, addTelemetryAlertVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.telemetryAlert_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.telemetryAlert_insert);
  console.log(data.auditLog_insert);
});
```

## AddDocument
You can execute the `AddDocument` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
addDocument(vars: AddDocumentVariables): MutationPromise<AddDocumentData, AddDocumentVariables>;

interface AddDocumentRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddDocumentVariables): MutationRef<AddDocumentData, AddDocumentVariables>;
}
export const addDocumentRef: AddDocumentRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
addDocument(dc: DataConnect, vars: AddDocumentVariables): MutationPromise<AddDocumentData, AddDocumentVariables>;

interface AddDocumentRef {
  ...
  (dc: DataConnect, vars: AddDocumentVariables): MutationRef<AddDocumentData, AddDocumentVariables>;
}
export const addDocumentRef: AddDocumentRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the addDocumentRef:
```typescript
const name = addDocumentRef.operationName;
console.log(name);
```

### Variables
The `AddDocument` mutation requires an argument of type `AddDocumentVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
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
```
### Return Type
Recall that executing the `AddDocument` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AddDocumentData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AddDocumentData {
  document_insert: Document_Key;
  auditLog_insert: AuditLog_Key;
}
```
### Using `AddDocument`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addDocument, AddDocumentVariables } from '@firebasegen/default-connector';

// The `AddDocument` mutation requires an argument of type `AddDocumentVariables`:
const addDocumentVars: AddDocumentVariables = {
  companyId: ..., 
  scope: ..., 
  type: ..., 
  label: ..., // optional
  number: ..., // optional
  dueDate: ..., 
  vehicleId: ..., // optional
  driverId: ..., // optional
};

// Call the `addDocument()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addDocument(addDocumentVars);
// Variables can be defined inline as well.
const { data } = await addDocument({ companyId: ..., scope: ..., type: ..., label: ..., number: ..., dueDate: ..., vehicleId: ..., driverId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addDocument(dataConnect, addDocumentVars);

console.log(data.document_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
addDocument(addDocumentVars).then((response) => {
  const data = response.data;
  console.log(data.document_insert);
  console.log(data.auditLog_insert);
});
```

### Using `AddDocument`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addDocumentRef, AddDocumentVariables } from '@firebasegen/default-connector';

// The `AddDocument` mutation requires an argument of type `AddDocumentVariables`:
const addDocumentVars: AddDocumentVariables = {
  companyId: ..., 
  scope: ..., 
  type: ..., 
  label: ..., // optional
  number: ..., // optional
  dueDate: ..., 
  vehicleId: ..., // optional
  driverId: ..., // optional
};

// Call the `addDocumentRef()` function to get a reference to the mutation.
const ref = addDocumentRef(addDocumentVars);
// Variables can be defined inline as well.
const ref = addDocumentRef({ companyId: ..., scope: ..., type: ..., label: ..., number: ..., dueDate: ..., vehicleId: ..., driverId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addDocumentRef(dataConnect, addDocumentVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.document_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.document_insert);
  console.log(data.auditLog_insert);
});
```

## DeleteDocument
You can execute the `DeleteDocument` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteDocument(vars: DeleteDocumentVariables): MutationPromise<DeleteDocumentData, DeleteDocumentVariables>;

interface DeleteDocumentRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteDocumentVariables): MutationRef<DeleteDocumentData, DeleteDocumentVariables>;
}
export const deleteDocumentRef: DeleteDocumentRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteDocument(dc: DataConnect, vars: DeleteDocumentVariables): MutationPromise<DeleteDocumentData, DeleteDocumentVariables>;

interface DeleteDocumentRef {
  ...
  (dc: DataConnect, vars: DeleteDocumentVariables): MutationRef<DeleteDocumentData, DeleteDocumentVariables>;
}
export const deleteDocumentRef: DeleteDocumentRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteDocumentRef:
```typescript
const name = deleteDocumentRef.operationName;
console.log(name);
```

### Variables
The `DeleteDocument` mutation requires an argument of type `DeleteDocumentVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteDocumentVariables {
  companyId: UUIDString;
  id: UUIDString;
}
```
### Return Type
Recall that executing the `DeleteDocument` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteDocumentData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteDocumentData {
  document_deleteMany: number;
  auditLog_insert: AuditLog_Key;
}
```
### Using `DeleteDocument`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteDocument, DeleteDocumentVariables } from '@firebasegen/default-connector';

// The `DeleteDocument` mutation requires an argument of type `DeleteDocumentVariables`:
const deleteDocumentVars: DeleteDocumentVariables = {
  companyId: ..., 
  id: ..., 
};

// Call the `deleteDocument()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteDocument(deleteDocumentVars);
// Variables can be defined inline as well.
const { data } = await deleteDocument({ companyId: ..., id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteDocument(dataConnect, deleteDocumentVars);

console.log(data.document_deleteMany);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
deleteDocument(deleteDocumentVars).then((response) => {
  const data = response.data;
  console.log(data.document_deleteMany);
  console.log(data.auditLog_insert);
});
```

### Using `DeleteDocument`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteDocumentRef, DeleteDocumentVariables } from '@firebasegen/default-connector';

// The `DeleteDocument` mutation requires an argument of type `DeleteDocumentVariables`:
const deleteDocumentVars: DeleteDocumentVariables = {
  companyId: ..., 
  id: ..., 
};

// Call the `deleteDocumentRef()` function to get a reference to the mutation.
const ref = deleteDocumentRef(deleteDocumentVars);
// Variables can be defined inline as well.
const ref = deleteDocumentRef({ companyId: ..., id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteDocumentRef(dataConnect, deleteDocumentVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.document_deleteMany);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.document_deleteMany);
  console.log(data.auditLog_insert);
});
```

## AddMaintenancePlan
You can execute the `AddMaintenancePlan` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
addMaintenancePlan(vars: AddMaintenancePlanVariables): MutationPromise<AddMaintenancePlanData, AddMaintenancePlanVariables>;

interface AddMaintenancePlanRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddMaintenancePlanVariables): MutationRef<AddMaintenancePlanData, AddMaintenancePlanVariables>;
}
export const addMaintenancePlanRef: AddMaintenancePlanRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
addMaintenancePlan(dc: DataConnect, vars: AddMaintenancePlanVariables): MutationPromise<AddMaintenancePlanData, AddMaintenancePlanVariables>;

interface AddMaintenancePlanRef {
  ...
  (dc: DataConnect, vars: AddMaintenancePlanVariables): MutationRef<AddMaintenancePlanData, AddMaintenancePlanVariables>;
}
export const addMaintenancePlanRef: AddMaintenancePlanRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the addMaintenancePlanRef:
```typescript
const name = addMaintenancePlanRef.operationName;
console.log(name);
```

### Variables
The `AddMaintenancePlan` mutation requires an argument of type `AddMaintenancePlanVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface AddMaintenancePlanVariables {
  companyId: UUIDString;
  vehicleId?: UUIDString | null;
  type: string;
  label?: string | null;
  intervalKm?: number | null;
  intervalDays?: number | null;
}
```
### Return Type
Recall that executing the `AddMaintenancePlan` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AddMaintenancePlanData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AddMaintenancePlanData {
  maintenancePlan_insert: MaintenancePlan_Key;
  auditLog_insert: AuditLog_Key;
}
```
### Using `AddMaintenancePlan`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addMaintenancePlan, AddMaintenancePlanVariables } from '@firebasegen/default-connector';

// The `AddMaintenancePlan` mutation requires an argument of type `AddMaintenancePlanVariables`:
const addMaintenancePlanVars: AddMaintenancePlanVariables = {
  companyId: ..., 
  vehicleId: ..., // optional
  type: ..., 
  label: ..., // optional
  intervalKm: ..., // optional
  intervalDays: ..., // optional
};

// Call the `addMaintenancePlan()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addMaintenancePlan(addMaintenancePlanVars);
// Variables can be defined inline as well.
const { data } = await addMaintenancePlan({ companyId: ..., vehicleId: ..., type: ..., label: ..., intervalKm: ..., intervalDays: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addMaintenancePlan(dataConnect, addMaintenancePlanVars);

console.log(data.maintenancePlan_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
addMaintenancePlan(addMaintenancePlanVars).then((response) => {
  const data = response.data;
  console.log(data.maintenancePlan_insert);
  console.log(data.auditLog_insert);
});
```

### Using `AddMaintenancePlan`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addMaintenancePlanRef, AddMaintenancePlanVariables } from '@firebasegen/default-connector';

// The `AddMaintenancePlan` mutation requires an argument of type `AddMaintenancePlanVariables`:
const addMaintenancePlanVars: AddMaintenancePlanVariables = {
  companyId: ..., 
  vehicleId: ..., // optional
  type: ..., 
  label: ..., // optional
  intervalKm: ..., // optional
  intervalDays: ..., // optional
};

// Call the `addMaintenancePlanRef()` function to get a reference to the mutation.
const ref = addMaintenancePlanRef(addMaintenancePlanVars);
// Variables can be defined inline as well.
const ref = addMaintenancePlanRef({ companyId: ..., vehicleId: ..., type: ..., label: ..., intervalKm: ..., intervalDays: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addMaintenancePlanRef(dataConnect, addMaintenancePlanVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.maintenancePlan_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.maintenancePlan_insert);
  console.log(data.auditLog_insert);
});
```

## AddMaintenanceOrder
You can execute the `AddMaintenanceOrder` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
addMaintenanceOrder(vars: AddMaintenanceOrderVariables): MutationPromise<AddMaintenanceOrderData, AddMaintenanceOrderVariables>;

interface AddMaintenanceOrderRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddMaintenanceOrderVariables): MutationRef<AddMaintenanceOrderData, AddMaintenanceOrderVariables>;
}
export const addMaintenanceOrderRef: AddMaintenanceOrderRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
addMaintenanceOrder(dc: DataConnect, vars: AddMaintenanceOrderVariables): MutationPromise<AddMaintenanceOrderData, AddMaintenanceOrderVariables>;

interface AddMaintenanceOrderRef {
  ...
  (dc: DataConnect, vars: AddMaintenanceOrderVariables): MutationRef<AddMaintenanceOrderData, AddMaintenanceOrderVariables>;
}
export const addMaintenanceOrderRef: AddMaintenanceOrderRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the addMaintenanceOrderRef:
```typescript
const name = addMaintenanceOrderRef.operationName;
console.log(name);
```

### Variables
The `AddMaintenanceOrder` mutation requires an argument of type `AddMaintenanceOrderVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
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
```
### Return Type
Recall that executing the `AddMaintenanceOrder` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AddMaintenanceOrderData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AddMaintenanceOrderData {
  maintenanceOrder_insert: MaintenanceOrder_Key;
  auditLog_insert: AuditLog_Key;
}
```
### Using `AddMaintenanceOrder`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addMaintenanceOrder, AddMaintenanceOrderVariables } from '@firebasegen/default-connector';

// The `AddMaintenanceOrder` mutation requires an argument of type `AddMaintenanceOrderVariables`:
const addMaintenanceOrderVars: AddMaintenanceOrderVariables = {
  companyId: ..., 
  vehicleId: ..., // optional
  type: ..., 
  date: ..., 
  odometerKm: ..., // optional
  cost: ..., // optional
  provider: ..., // optional
  notes: ..., // optional
};

// Call the `addMaintenanceOrder()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addMaintenanceOrder(addMaintenanceOrderVars);
// Variables can be defined inline as well.
const { data } = await addMaintenanceOrder({ companyId: ..., vehicleId: ..., type: ..., date: ..., odometerKm: ..., cost: ..., provider: ..., notes: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addMaintenanceOrder(dataConnect, addMaintenanceOrderVars);

console.log(data.maintenanceOrder_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
addMaintenanceOrder(addMaintenanceOrderVars).then((response) => {
  const data = response.data;
  console.log(data.maintenanceOrder_insert);
  console.log(data.auditLog_insert);
});
```

### Using `AddMaintenanceOrder`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addMaintenanceOrderRef, AddMaintenanceOrderVariables } from '@firebasegen/default-connector';

// The `AddMaintenanceOrder` mutation requires an argument of type `AddMaintenanceOrderVariables`:
const addMaintenanceOrderVars: AddMaintenanceOrderVariables = {
  companyId: ..., 
  vehicleId: ..., // optional
  type: ..., 
  date: ..., 
  odometerKm: ..., // optional
  cost: ..., // optional
  provider: ..., // optional
  notes: ..., // optional
};

// Call the `addMaintenanceOrderRef()` function to get a reference to the mutation.
const ref = addMaintenanceOrderRef(addMaintenanceOrderVars);
// Variables can be defined inline as well.
const ref = addMaintenanceOrderRef({ companyId: ..., vehicleId: ..., type: ..., date: ..., odometerKm: ..., cost: ..., provider: ..., notes: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addMaintenanceOrderRef(dataConnect, addMaintenanceOrderVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.maintenanceOrder_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.maintenanceOrder_insert);
  console.log(data.auditLog_insert);
});
```

## DeleteMaintenancePlan
You can execute the `DeleteMaintenancePlan` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteMaintenancePlan(vars: DeleteMaintenancePlanVariables): MutationPromise<DeleteMaintenancePlanData, DeleteMaintenancePlanVariables>;

interface DeleteMaintenancePlanRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteMaintenancePlanVariables): MutationRef<DeleteMaintenancePlanData, DeleteMaintenancePlanVariables>;
}
export const deleteMaintenancePlanRef: DeleteMaintenancePlanRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteMaintenancePlan(dc: DataConnect, vars: DeleteMaintenancePlanVariables): MutationPromise<DeleteMaintenancePlanData, DeleteMaintenancePlanVariables>;

interface DeleteMaintenancePlanRef {
  ...
  (dc: DataConnect, vars: DeleteMaintenancePlanVariables): MutationRef<DeleteMaintenancePlanData, DeleteMaintenancePlanVariables>;
}
export const deleteMaintenancePlanRef: DeleteMaintenancePlanRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteMaintenancePlanRef:
```typescript
const name = deleteMaintenancePlanRef.operationName;
console.log(name);
```

### Variables
The `DeleteMaintenancePlan` mutation requires an argument of type `DeleteMaintenancePlanVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteMaintenancePlanVariables {
  companyId: UUIDString;
  id: UUIDString;
}
```
### Return Type
Recall that executing the `DeleteMaintenancePlan` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteMaintenancePlanData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteMaintenancePlanData {
  maintenancePlan_deleteMany: number;
  auditLog_insert: AuditLog_Key;
}
```
### Using `DeleteMaintenancePlan`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteMaintenancePlan, DeleteMaintenancePlanVariables } from '@firebasegen/default-connector';

// The `DeleteMaintenancePlan` mutation requires an argument of type `DeleteMaintenancePlanVariables`:
const deleteMaintenancePlanVars: DeleteMaintenancePlanVariables = {
  companyId: ..., 
  id: ..., 
};

// Call the `deleteMaintenancePlan()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteMaintenancePlan(deleteMaintenancePlanVars);
// Variables can be defined inline as well.
const { data } = await deleteMaintenancePlan({ companyId: ..., id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteMaintenancePlan(dataConnect, deleteMaintenancePlanVars);

console.log(data.maintenancePlan_deleteMany);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
deleteMaintenancePlan(deleteMaintenancePlanVars).then((response) => {
  const data = response.data;
  console.log(data.maintenancePlan_deleteMany);
  console.log(data.auditLog_insert);
});
```

### Using `DeleteMaintenancePlan`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteMaintenancePlanRef, DeleteMaintenancePlanVariables } from '@firebasegen/default-connector';

// The `DeleteMaintenancePlan` mutation requires an argument of type `DeleteMaintenancePlanVariables`:
const deleteMaintenancePlanVars: DeleteMaintenancePlanVariables = {
  companyId: ..., 
  id: ..., 
};

// Call the `deleteMaintenancePlanRef()` function to get a reference to the mutation.
const ref = deleteMaintenancePlanRef(deleteMaintenancePlanVars);
// Variables can be defined inline as well.
const ref = deleteMaintenancePlanRef({ companyId: ..., id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteMaintenancePlanRef(dataConnect, deleteMaintenancePlanVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.maintenancePlan_deleteMany);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.maintenancePlan_deleteMany);
  console.log(data.auditLog_insert);
});
```

## SetVehicleDevice
You can execute the `SetVehicleDevice` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
setVehicleDevice(vars: SetVehicleDeviceVariables): MutationPromise<SetVehicleDeviceData, SetVehicleDeviceVariables>;

interface SetVehicleDeviceRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: SetVehicleDeviceVariables): MutationRef<SetVehicleDeviceData, SetVehicleDeviceVariables>;
}
export const setVehicleDeviceRef: SetVehicleDeviceRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
setVehicleDevice(dc: DataConnect, vars: SetVehicleDeviceVariables): MutationPromise<SetVehicleDeviceData, SetVehicleDeviceVariables>;

interface SetVehicleDeviceRef {
  ...
  (dc: DataConnect, vars: SetVehicleDeviceVariables): MutationRef<SetVehicleDeviceData, SetVehicleDeviceVariables>;
}
export const setVehicleDeviceRef: SetVehicleDeviceRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the setVehicleDeviceRef:
```typescript
const name = setVehicleDeviceRef.operationName;
console.log(name);
```

### Variables
The `SetVehicleDevice` mutation requires an argument of type `SetVehicleDeviceVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface SetVehicleDeviceVariables {
  companyId: UUIDString;
  id: UUIDString;
  deviceId?: string | null;
}
```
### Return Type
Recall that executing the `SetVehicleDevice` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `SetVehicleDeviceData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface SetVehicleDeviceData {
  vehicle_updateMany: number;
  auditLog_insert: AuditLog_Key;
}
```
### Using `SetVehicleDevice`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, setVehicleDevice, SetVehicleDeviceVariables } from '@firebasegen/default-connector';

// The `SetVehicleDevice` mutation requires an argument of type `SetVehicleDeviceVariables`:
const setVehicleDeviceVars: SetVehicleDeviceVariables = {
  companyId: ..., 
  id: ..., 
  deviceId: ..., // optional
};

// Call the `setVehicleDevice()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await setVehicleDevice(setVehicleDeviceVars);
// Variables can be defined inline as well.
const { data } = await setVehicleDevice({ companyId: ..., id: ..., deviceId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await setVehicleDevice(dataConnect, setVehicleDeviceVars);

console.log(data.vehicle_updateMany);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
setVehicleDevice(setVehicleDeviceVars).then((response) => {
  const data = response.data;
  console.log(data.vehicle_updateMany);
  console.log(data.auditLog_insert);
});
```

### Using `SetVehicleDevice`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, setVehicleDeviceRef, SetVehicleDeviceVariables } from '@firebasegen/default-connector';

// The `SetVehicleDevice` mutation requires an argument of type `SetVehicleDeviceVariables`:
const setVehicleDeviceVars: SetVehicleDeviceVariables = {
  companyId: ..., 
  id: ..., 
  deviceId: ..., // optional
};

// Call the `setVehicleDeviceRef()` function to get a reference to the mutation.
const ref = setVehicleDeviceRef(setVehicleDeviceVars);
// Variables can be defined inline as well.
const ref = setVehicleDeviceRef({ companyId: ..., id: ..., deviceId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = setVehicleDeviceRef(dataConnect, setVehicleDeviceVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.vehicle_updateMany);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.vehicle_updateMany);
  console.log(data.auditLog_insert);
});
```

## AddTrip
You can execute the `AddTrip` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
addTrip(vars: AddTripVariables): MutationPromise<AddTripData, AddTripVariables>;

interface AddTripRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddTripVariables): MutationRef<AddTripData, AddTripVariables>;
}
export const addTripRef: AddTripRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
addTrip(dc: DataConnect, vars: AddTripVariables): MutationPromise<AddTripData, AddTripVariables>;

interface AddTripRef {
  ...
  (dc: DataConnect, vars: AddTripVariables): MutationRef<AddTripData, AddTripVariables>;
}
export const addTripRef: AddTripRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the addTripRef:
```typescript
const name = addTripRef.operationName;
console.log(name);
```

### Variables
The `AddTrip` mutation requires an argument of type `AddTripVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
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
```
### Return Type
Recall that executing the `AddTrip` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AddTripData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AddTripData {
  trip_insert: Trip_Key;
  auditLog_insert: AuditLog_Key;
}
```
### Using `AddTrip`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addTrip, AddTripVariables } from '@firebasegen/default-connector';

// The `AddTrip` mutation requires an argument of type `AddTripVariables`:
const addTripVars: AddTripVariables = {
  companyId: ..., 
  origin: ..., 
  destination: ..., 
  date: ..., 
  cargo: ..., // optional
  status: ..., 
  distanceKm: ..., 
  odometerStart: ..., // optional
  odometerEnd: ..., // optional
  freightValue: ..., 
  tollCost: ..., // optional
  otherCost: ..., // optional
  vehicleId: ..., // optional
  driverId: ..., // optional
};

// Call the `addTrip()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addTrip(addTripVars);
// Variables can be defined inline as well.
const { data } = await addTrip({ companyId: ..., origin: ..., destination: ..., date: ..., cargo: ..., status: ..., distanceKm: ..., odometerStart: ..., odometerEnd: ..., freightValue: ..., tollCost: ..., otherCost: ..., vehicleId: ..., driverId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addTrip(dataConnect, addTripVars);

console.log(data.trip_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
addTrip(addTripVars).then((response) => {
  const data = response.data;
  console.log(data.trip_insert);
  console.log(data.auditLog_insert);
});
```

### Using `AddTrip`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addTripRef, AddTripVariables } from '@firebasegen/default-connector';

// The `AddTrip` mutation requires an argument of type `AddTripVariables`:
const addTripVars: AddTripVariables = {
  companyId: ..., 
  origin: ..., 
  destination: ..., 
  date: ..., 
  cargo: ..., // optional
  status: ..., 
  distanceKm: ..., 
  odometerStart: ..., // optional
  odometerEnd: ..., // optional
  freightValue: ..., 
  tollCost: ..., // optional
  otherCost: ..., // optional
  vehicleId: ..., // optional
  driverId: ..., // optional
};

// Call the `addTripRef()` function to get a reference to the mutation.
const ref = addTripRef(addTripVars);
// Variables can be defined inline as well.
const ref = addTripRef({ companyId: ..., origin: ..., destination: ..., date: ..., cargo: ..., status: ..., distanceKm: ..., odometerStart: ..., odometerEnd: ..., freightValue: ..., tollCost: ..., otherCost: ..., vehicleId: ..., driverId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addTripRef(dataConnect, addTripVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.trip_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.trip_insert);
  console.log(data.auditLog_insert);
});
```

## AddMyTrip
You can execute the `AddMyTrip` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
addMyTrip(vars: AddMyTripVariables): MutationPromise<AddMyTripData, AddMyTripVariables>;

interface AddMyTripRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddMyTripVariables): MutationRef<AddMyTripData, AddMyTripVariables>;
}
export const addMyTripRef: AddMyTripRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
addMyTrip(dc: DataConnect, vars: AddMyTripVariables): MutationPromise<AddMyTripData, AddMyTripVariables>;

interface AddMyTripRef {
  ...
  (dc: DataConnect, vars: AddMyTripVariables): MutationRef<AddMyTripData, AddMyTripVariables>;
}
export const addMyTripRef: AddMyTripRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the addMyTripRef:
```typescript
const name = addMyTripRef.operationName;
console.log(name);
```

### Variables
The `AddMyTrip` mutation requires an argument of type `AddMyTripVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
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
```
### Return Type
Recall that executing the `AddMyTrip` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AddMyTripData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AddMyTripData {
  trip_insert: Trip_Key;
  auditLog_insert: AuditLog_Key;
}
```
### Using `AddMyTrip`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addMyTrip, AddMyTripVariables } from '@firebasegen/default-connector';

// The `AddMyTrip` mutation requires an argument of type `AddMyTripVariables`:
const addMyTripVars: AddMyTripVariables = {
  companyId: ..., 
  origin: ..., 
  destination: ..., 
  date: ..., 
  cargo: ..., // optional
  status: ..., 
  distanceKm: ..., 
  odometerStart: ..., // optional
  odometerEnd: ..., // optional
  freightValue: ..., 
  tollCost: ..., // optional
  otherCost: ..., // optional
  vehicleId: ..., // optional
  driverId: ..., // optional
};

// Call the `addMyTrip()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addMyTrip(addMyTripVars);
// Variables can be defined inline as well.
const { data } = await addMyTrip({ companyId: ..., origin: ..., destination: ..., date: ..., cargo: ..., status: ..., distanceKm: ..., odometerStart: ..., odometerEnd: ..., freightValue: ..., tollCost: ..., otherCost: ..., vehicleId: ..., driverId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addMyTrip(dataConnect, addMyTripVars);

console.log(data.trip_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
addMyTrip(addMyTripVars).then((response) => {
  const data = response.data;
  console.log(data.trip_insert);
  console.log(data.auditLog_insert);
});
```

### Using `AddMyTrip`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addMyTripRef, AddMyTripVariables } from '@firebasegen/default-connector';

// The `AddMyTrip` mutation requires an argument of type `AddMyTripVariables`:
const addMyTripVars: AddMyTripVariables = {
  companyId: ..., 
  origin: ..., 
  destination: ..., 
  date: ..., 
  cargo: ..., // optional
  status: ..., 
  distanceKm: ..., 
  odometerStart: ..., // optional
  odometerEnd: ..., // optional
  freightValue: ..., 
  tollCost: ..., // optional
  otherCost: ..., // optional
  vehicleId: ..., // optional
  driverId: ..., // optional
};

// Call the `addMyTripRef()` function to get a reference to the mutation.
const ref = addMyTripRef(addMyTripVars);
// Variables can be defined inline as well.
const ref = addMyTripRef({ companyId: ..., origin: ..., destination: ..., date: ..., cargo: ..., status: ..., distanceKm: ..., odometerStart: ..., odometerEnd: ..., freightValue: ..., tollCost: ..., otherCost: ..., vehicleId: ..., driverId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addMyTripRef(dataConnect, addMyTripVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.trip_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.trip_insert);
  console.log(data.auditLog_insert);
});
```

## AddFuelEntry
You can execute the `AddFuelEntry` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
addFuelEntry(vars: AddFuelEntryVariables): MutationPromise<AddFuelEntryData, AddFuelEntryVariables>;

interface AddFuelEntryRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddFuelEntryVariables): MutationRef<AddFuelEntryData, AddFuelEntryVariables>;
}
export const addFuelEntryRef: AddFuelEntryRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
addFuelEntry(dc: DataConnect, vars: AddFuelEntryVariables): MutationPromise<AddFuelEntryData, AddFuelEntryVariables>;

interface AddFuelEntryRef {
  ...
  (dc: DataConnect, vars: AddFuelEntryVariables): MutationRef<AddFuelEntryData, AddFuelEntryVariables>;
}
export const addFuelEntryRef: AddFuelEntryRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the addFuelEntryRef:
```typescript
const name = addFuelEntryRef.operationName;
console.log(name);
```

### Variables
The `AddFuelEntry` mutation requires an argument of type `AddFuelEntryVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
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
```
### Return Type
Recall that executing the `AddFuelEntry` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AddFuelEntryData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AddFuelEntryData {
  fuelEntry_insert: FuelEntry_Key;
  auditLog_insert: AuditLog_Key;
}
```
### Using `AddFuelEntry`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addFuelEntry, AddFuelEntryVariables } from '@firebasegen/default-connector';

// The `AddFuelEntry` mutation requires an argument of type `AddFuelEntryVariables`:
const addFuelEntryVars: AddFuelEntryVariables = {
  companyId: ..., 
  date: ..., 
  liters: ..., 
  pricePerLiter: ..., 
  totalCost: ..., 
  odometerKm: ..., // optional
  station: ..., // optional
  vehicleId: ..., // optional
  tripId: ..., // optional
};

// Call the `addFuelEntry()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addFuelEntry(addFuelEntryVars);
// Variables can be defined inline as well.
const { data } = await addFuelEntry({ companyId: ..., date: ..., liters: ..., pricePerLiter: ..., totalCost: ..., odometerKm: ..., station: ..., vehicleId: ..., tripId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addFuelEntry(dataConnect, addFuelEntryVars);

console.log(data.fuelEntry_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
addFuelEntry(addFuelEntryVars).then((response) => {
  const data = response.data;
  console.log(data.fuelEntry_insert);
  console.log(data.auditLog_insert);
});
```

### Using `AddFuelEntry`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addFuelEntryRef, AddFuelEntryVariables } from '@firebasegen/default-connector';

// The `AddFuelEntry` mutation requires an argument of type `AddFuelEntryVariables`:
const addFuelEntryVars: AddFuelEntryVariables = {
  companyId: ..., 
  date: ..., 
  liters: ..., 
  pricePerLiter: ..., 
  totalCost: ..., 
  odometerKm: ..., // optional
  station: ..., // optional
  vehicleId: ..., // optional
  tripId: ..., // optional
};

// Call the `addFuelEntryRef()` function to get a reference to the mutation.
const ref = addFuelEntryRef(addFuelEntryVars);
// Variables can be defined inline as well.
const ref = addFuelEntryRef({ companyId: ..., date: ..., liters: ..., pricePerLiter: ..., totalCost: ..., odometerKm: ..., station: ..., vehicleId: ..., tripId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addFuelEntryRef(dataConnect, addFuelEntryVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.fuelEntry_insert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.fuelEntry_insert);
  console.log(data.auditLog_insert);
});
```

## UpdateVehicleOdometer
You can execute the `UpdateVehicleOdometer` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateVehicleOdometer(vars: UpdateVehicleOdometerVariables): MutationPromise<UpdateVehicleOdometerData, UpdateVehicleOdometerVariables>;

interface UpdateVehicleOdometerRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateVehicleOdometerVariables): MutationRef<UpdateVehicleOdometerData, UpdateVehicleOdometerVariables>;
}
export const updateVehicleOdometerRef: UpdateVehicleOdometerRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateVehicleOdometer(dc: DataConnect, vars: UpdateVehicleOdometerVariables): MutationPromise<UpdateVehicleOdometerData, UpdateVehicleOdometerVariables>;

interface UpdateVehicleOdometerRef {
  ...
  (dc: DataConnect, vars: UpdateVehicleOdometerVariables): MutationRef<UpdateVehicleOdometerData, UpdateVehicleOdometerVariables>;
}
export const updateVehicleOdometerRef: UpdateVehicleOdometerRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateVehicleOdometerRef:
```typescript
const name = updateVehicleOdometerRef.operationName;
console.log(name);
```

### Variables
The `UpdateVehicleOdometer` mutation requires an argument of type `UpdateVehicleOdometerVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateVehicleOdometerVariables {
  companyId: UUIDString;
  id: UUIDString;
  odometerKm: number;
}
```
### Return Type
Recall that executing the `UpdateVehicleOdometer` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateVehicleOdometerData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateVehicleOdometerData {
  vehicle_updateMany: number;
  auditLog_insert: AuditLog_Key;
}
```
### Using `UpdateVehicleOdometer`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateVehicleOdometer, UpdateVehicleOdometerVariables } from '@firebasegen/default-connector';

// The `UpdateVehicleOdometer` mutation requires an argument of type `UpdateVehicleOdometerVariables`:
const updateVehicleOdometerVars: UpdateVehicleOdometerVariables = {
  companyId: ..., 
  id: ..., 
  odometerKm: ..., 
};

// Call the `updateVehicleOdometer()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateVehicleOdometer(updateVehicleOdometerVars);
// Variables can be defined inline as well.
const { data } = await updateVehicleOdometer({ companyId: ..., id: ..., odometerKm: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateVehicleOdometer(dataConnect, updateVehicleOdometerVars);

console.log(data.vehicle_updateMany);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
updateVehicleOdometer(updateVehicleOdometerVars).then((response) => {
  const data = response.data;
  console.log(data.vehicle_updateMany);
  console.log(data.auditLog_insert);
});
```

### Using `UpdateVehicleOdometer`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateVehicleOdometerRef, UpdateVehicleOdometerVariables } from '@firebasegen/default-connector';

// The `UpdateVehicleOdometer` mutation requires an argument of type `UpdateVehicleOdometerVariables`:
const updateVehicleOdometerVars: UpdateVehicleOdometerVariables = {
  companyId: ..., 
  id: ..., 
  odometerKm: ..., 
};

// Call the `updateVehicleOdometerRef()` function to get a reference to the mutation.
const ref = updateVehicleOdometerRef(updateVehicleOdometerVars);
// Variables can be defined inline as well.
const ref = updateVehicleOdometerRef({ companyId: ..., id: ..., odometerKm: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateVehicleOdometerRef(dataConnect, updateVehicleOdometerVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.vehicle_updateMany);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.vehicle_updateMany);
  console.log(data.auditLog_insert);
});
```

## ReportOdometer
You can execute the `ReportOdometer` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
reportOdometer(vars: ReportOdometerVariables): MutationPromise<ReportOdometerData, ReportOdometerVariables>;

interface ReportOdometerRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ReportOdometerVariables): MutationRef<ReportOdometerData, ReportOdometerVariables>;
}
export const reportOdometerRef: ReportOdometerRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
reportOdometer(dc: DataConnect, vars: ReportOdometerVariables): MutationPromise<ReportOdometerData, ReportOdometerVariables>;

interface ReportOdometerRef {
  ...
  (dc: DataConnect, vars: ReportOdometerVariables): MutationRef<ReportOdometerData, ReportOdometerVariables>;
}
export const reportOdometerRef: ReportOdometerRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the reportOdometerRef:
```typescript
const name = reportOdometerRef.operationName;
console.log(name);
```

### Variables
The `ReportOdometer` mutation requires an argument of type `ReportOdometerVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ReportOdometerVariables {
  companyId: UUIDString;
  id: UUIDString;
  odometerKm: number;
}
```
### Return Type
Recall that executing the `ReportOdometer` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ReportOdometerData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ReportOdometerData {
  vehicle_updateMany: number;
  auditLog_insert: AuditLog_Key;
}
```
### Using `ReportOdometer`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, reportOdometer, ReportOdometerVariables } from '@firebasegen/default-connector';

// The `ReportOdometer` mutation requires an argument of type `ReportOdometerVariables`:
const reportOdometerVars: ReportOdometerVariables = {
  companyId: ..., 
  id: ..., 
  odometerKm: ..., 
};

// Call the `reportOdometer()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await reportOdometer(reportOdometerVars);
// Variables can be defined inline as well.
const { data } = await reportOdometer({ companyId: ..., id: ..., odometerKm: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await reportOdometer(dataConnect, reportOdometerVars);

console.log(data.vehicle_updateMany);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
reportOdometer(reportOdometerVars).then((response) => {
  const data = response.data;
  console.log(data.vehicle_updateMany);
  console.log(data.auditLog_insert);
});
```

### Using `ReportOdometer`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, reportOdometerRef, ReportOdometerVariables } from '@firebasegen/default-connector';

// The `ReportOdometer` mutation requires an argument of type `ReportOdometerVariables`:
const reportOdometerVars: ReportOdometerVariables = {
  companyId: ..., 
  id: ..., 
  odometerKm: ..., 
};

// Call the `reportOdometerRef()` function to get a reference to the mutation.
const ref = reportOdometerRef(reportOdometerVars);
// Variables can be defined inline as well.
const ref = reportOdometerRef({ companyId: ..., id: ..., odometerKm: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = reportOdometerRef(dataConnect, reportOdometerVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.vehicle_updateMany);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.vehicle_updateMany);
  console.log(data.auditLog_insert);
});
```

## UpdateVehiclePosition
You can execute the `UpdateVehiclePosition` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateVehiclePosition(vars: UpdateVehiclePositionVariables): MutationPromise<UpdateVehiclePositionData, UpdateVehiclePositionVariables>;

interface UpdateVehiclePositionRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateVehiclePositionVariables): MutationRef<UpdateVehiclePositionData, UpdateVehiclePositionVariables>;
}
export const updateVehiclePositionRef: UpdateVehiclePositionRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateVehiclePosition(dc: DataConnect, vars: UpdateVehiclePositionVariables): MutationPromise<UpdateVehiclePositionData, UpdateVehiclePositionVariables>;

interface UpdateVehiclePositionRef {
  ...
  (dc: DataConnect, vars: UpdateVehiclePositionVariables): MutationRef<UpdateVehiclePositionData, UpdateVehiclePositionVariables>;
}
export const updateVehiclePositionRef: UpdateVehiclePositionRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateVehiclePositionRef:
```typescript
const name = updateVehiclePositionRef.operationName;
console.log(name);
```

### Variables
The `UpdateVehiclePosition` mutation requires an argument of type `UpdateVehiclePositionVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateVehiclePositionVariables {
  companyId: UUIDString;
  id: UUIDString;
  lat: number;
  lng: number;
  speedKmh?: number | null;
  at: TimestampString;
}
```
### Return Type
Recall that executing the `UpdateVehiclePosition` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateVehiclePositionData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateVehiclePositionData {
  vehicle_updateMany: number;
}
```
### Using `UpdateVehiclePosition`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateVehiclePosition, UpdateVehiclePositionVariables } from '@firebasegen/default-connector';

// The `UpdateVehiclePosition` mutation requires an argument of type `UpdateVehiclePositionVariables`:
const updateVehiclePositionVars: UpdateVehiclePositionVariables = {
  companyId: ..., 
  id: ..., 
  lat: ..., 
  lng: ..., 
  speedKmh: ..., // optional
  at: ..., 
};

// Call the `updateVehiclePosition()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateVehiclePosition(updateVehiclePositionVars);
// Variables can be defined inline as well.
const { data } = await updateVehiclePosition({ companyId: ..., id: ..., lat: ..., lng: ..., speedKmh: ..., at: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateVehiclePosition(dataConnect, updateVehiclePositionVars);

console.log(data.vehicle_updateMany);

// Or, you can use the `Promise` API.
updateVehiclePosition(updateVehiclePositionVars).then((response) => {
  const data = response.data;
  console.log(data.vehicle_updateMany);
});
```

### Using `UpdateVehiclePosition`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateVehiclePositionRef, UpdateVehiclePositionVariables } from '@firebasegen/default-connector';

// The `UpdateVehiclePosition` mutation requires an argument of type `UpdateVehiclePositionVariables`:
const updateVehiclePositionVars: UpdateVehiclePositionVariables = {
  companyId: ..., 
  id: ..., 
  lat: ..., 
  lng: ..., 
  speedKmh: ..., // optional
  at: ..., 
};

// Call the `updateVehiclePositionRef()` function to get a reference to the mutation.
const ref = updateVehiclePositionRef(updateVehiclePositionVars);
// Variables can be defined inline as well.
const ref = updateVehiclePositionRef({ companyId: ..., id: ..., lat: ..., lng: ..., speedKmh: ..., at: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateVehiclePositionRef(dataConnect, updateVehiclePositionVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.vehicle_updateMany);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.vehicle_updateMany);
});
```

## IngestByDevice
You can execute the `IngestByDevice` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
ingestByDevice(vars: IngestByDeviceVariables): MutationPromise<IngestByDeviceData, IngestByDeviceVariables>;

interface IngestByDeviceRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: IngestByDeviceVariables): MutationRef<IngestByDeviceData, IngestByDeviceVariables>;
}
export const ingestByDeviceRef: IngestByDeviceRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
ingestByDevice(dc: DataConnect, vars: IngestByDeviceVariables): MutationPromise<IngestByDeviceData, IngestByDeviceVariables>;

interface IngestByDeviceRef {
  ...
  (dc: DataConnect, vars: IngestByDeviceVariables): MutationRef<IngestByDeviceData, IngestByDeviceVariables>;
}
export const ingestByDeviceRef: IngestByDeviceRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the ingestByDeviceRef:
```typescript
const name = ingestByDeviceRef.operationName;
console.log(name);
```

### Variables
The `IngestByDevice` mutation requires an argument of type `IngestByDeviceVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface IngestByDeviceVariables {
  imei: string;
  lat: number;
  lng: number;
  speedKmh?: number | null;
  at: TimestampString;
}
```
### Return Type
Recall that executing the `IngestByDevice` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `IngestByDeviceData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface IngestByDeviceData {
  vehicle_updateMany: number;
}
```
### Using `IngestByDevice`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, ingestByDevice, IngestByDeviceVariables } from '@firebasegen/default-connector';

// The `IngestByDevice` mutation requires an argument of type `IngestByDeviceVariables`:
const ingestByDeviceVars: IngestByDeviceVariables = {
  imei: ..., 
  lat: ..., 
  lng: ..., 
  speedKmh: ..., // optional
  at: ..., 
};

// Call the `ingestByDevice()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await ingestByDevice(ingestByDeviceVars);
// Variables can be defined inline as well.
const { data } = await ingestByDevice({ imei: ..., lat: ..., lng: ..., speedKmh: ..., at: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await ingestByDevice(dataConnect, ingestByDeviceVars);

console.log(data.vehicle_updateMany);

// Or, you can use the `Promise` API.
ingestByDevice(ingestByDeviceVars).then((response) => {
  const data = response.data;
  console.log(data.vehicle_updateMany);
});
```

### Using `IngestByDevice`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, ingestByDeviceRef, IngestByDeviceVariables } from '@firebasegen/default-connector';

// The `IngestByDevice` mutation requires an argument of type `IngestByDeviceVariables`:
const ingestByDeviceVars: IngestByDeviceVariables = {
  imei: ..., 
  lat: ..., 
  lng: ..., 
  speedKmh: ..., // optional
  at: ..., 
};

// Call the `ingestByDeviceRef()` function to get a reference to the mutation.
const ref = ingestByDeviceRef(ingestByDeviceVars);
// Variables can be defined inline as well.
const ref = ingestByDeviceRef({ imei: ..., lat: ..., lng: ..., speedKmh: ..., at: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = ingestByDeviceRef(dataConnect, ingestByDeviceVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.vehicle_updateMany);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.vehicle_updateMany);
});
```

## LogEvent
You can execute the `LogEvent` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
logEvent(vars: LogEventVariables): MutationPromise<LogEventData, LogEventVariables>;

interface LogEventRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: LogEventVariables): MutationRef<LogEventData, LogEventVariables>;
}
export const logEventRef: LogEventRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
logEvent(dc: DataConnect, vars: LogEventVariables): MutationPromise<LogEventData, LogEventVariables>;

interface LogEventRef {
  ...
  (dc: DataConnect, vars: LogEventVariables): MutationRef<LogEventData, LogEventVariables>;
}
export const logEventRef: LogEventRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the logEventRef:
```typescript
const name = logEventRef.operationName;
console.log(name);
```

### Variables
The `LogEvent` mutation requires an argument of type `LogEventVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface LogEventVariables {
  companyId: UUIDString;
  action: string;
  target: string;
  detail: string;
  platform: string;
  appVersion: string;
}
```
### Return Type
Recall that executing the `LogEvent` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `LogEventData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface LogEventData {
  auditLog_insert: AuditLog_Key;
}
```
### Using `LogEvent`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, logEvent, LogEventVariables } from '@firebasegen/default-connector';

// The `LogEvent` mutation requires an argument of type `LogEventVariables`:
const logEventVars: LogEventVariables = {
  companyId: ..., 
  action: ..., 
  target: ..., 
  detail: ..., 
  platform: ..., 
  appVersion: ..., 
};

// Call the `logEvent()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await logEvent(logEventVars);
// Variables can be defined inline as well.
const { data } = await logEvent({ companyId: ..., action: ..., target: ..., detail: ..., platform: ..., appVersion: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await logEvent(dataConnect, logEventVars);

console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
logEvent(logEventVars).then((response) => {
  const data = response.data;
  console.log(data.auditLog_insert);
});
```

### Using `LogEvent`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, logEventRef, LogEventVariables } from '@firebasegen/default-connector';

// The `LogEvent` mutation requires an argument of type `LogEventVariables`:
const logEventVars: LogEventVariables = {
  companyId: ..., 
  action: ..., 
  target: ..., 
  detail: ..., 
  platform: ..., 
  appVersion: ..., 
};

// Call the `logEventRef()` function to get a reference to the mutation.
const ref = logEventRef(logEventVars);
// Variables can be defined inline as well.
const ref = logEventRef({ companyId: ..., action: ..., target: ..., detail: ..., platform: ..., appVersion: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = logEventRef(dataConnect, logEventVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.auditLog_insert);
});
```

## AcceptPrivacy
You can execute the `AcceptPrivacy` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
acceptPrivacy(vars: AcceptPrivacyVariables): MutationPromise<AcceptPrivacyData, AcceptPrivacyVariables>;

interface AcceptPrivacyRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: AcceptPrivacyVariables): MutationRef<AcceptPrivacyData, AcceptPrivacyVariables>;
}
export const acceptPrivacyRef: AcceptPrivacyRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
acceptPrivacy(dc: DataConnect, vars: AcceptPrivacyVariables): MutationPromise<AcceptPrivacyData, AcceptPrivacyVariables>;

interface AcceptPrivacyRef {
  ...
  (dc: DataConnect, vars: AcceptPrivacyVariables): MutationRef<AcceptPrivacyData, AcceptPrivacyVariables>;
}
export const acceptPrivacyRef: AcceptPrivacyRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the acceptPrivacyRef:
```typescript
const name = acceptPrivacyRef.operationName;
console.log(name);
```

### Variables
The `AcceptPrivacy` mutation requires an argument of type `AcceptPrivacyVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface AcceptPrivacyVariables {
  companyId: UUIDString;
  version: string;
}
```
### Return Type
Recall that executing the `AcceptPrivacy` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AcceptPrivacyData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AcceptPrivacyData {
  member_update?: Member_Key | null;
  auditLog_insert: AuditLog_Key;
}
```
### Using `AcceptPrivacy`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, acceptPrivacy, AcceptPrivacyVariables } from '@firebasegen/default-connector';

// The `AcceptPrivacy` mutation requires an argument of type `AcceptPrivacyVariables`:
const acceptPrivacyVars: AcceptPrivacyVariables = {
  companyId: ..., 
  version: ..., 
};

// Call the `acceptPrivacy()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await acceptPrivacy(acceptPrivacyVars);
// Variables can be defined inline as well.
const { data } = await acceptPrivacy({ companyId: ..., version: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await acceptPrivacy(dataConnect, acceptPrivacyVars);

console.log(data.member_update);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
acceptPrivacy(acceptPrivacyVars).then((response) => {
  const data = response.data;
  console.log(data.member_update);
  console.log(data.auditLog_insert);
});
```

### Using `AcceptPrivacy`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, acceptPrivacyRef, AcceptPrivacyVariables } from '@firebasegen/default-connector';

// The `AcceptPrivacy` mutation requires an argument of type `AcceptPrivacyVariables`:
const acceptPrivacyVars: AcceptPrivacyVariables = {
  companyId: ..., 
  version: ..., 
};

// Call the `acceptPrivacyRef()` function to get a reference to the mutation.
const ref = acceptPrivacyRef(acceptPrivacyVars);
// Variables can be defined inline as well.
const ref = acceptPrivacyRef({ companyId: ..., version: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = acceptPrivacyRef(dataConnect, acceptPrivacyVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.member_update);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.member_update);
  console.log(data.auditLog_insert);
});
```

