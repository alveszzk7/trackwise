# Generated TypeScript README
This README will guide you through the process of using the generated JavaScript SDK package for the connector `default`. It will also provide examples on how to use your generated SDK to call your Data Connect queries and mutations.

***NOTE:** This README is generated alongside the generated SDK. If you make changes to this file, they will be overwritten when the SDK is regenerated.*

# Table of Contents
- [**Overview**](#generated-javascript-readme)
- [**Accessing the connector**](#accessing-the-connector)
  - [*Connecting to the local Emulator*](#connecting-to-the-local-emulator)
- [**Queries**](#queries)
  - [*ListVehicles*](#listvehicles)
  - [*ListDrivers*](#listdrivers)
  - [*ListFinanceEntries*](#listfinanceentries)
  - [*ListTrips*](#listtrips)
  - [*ListFuelEntries*](#listfuelentries)
  - [*ListTelemetryAlerts*](#listtelemetryalerts)
  - [*ListPayables*](#listpayables)
- [**Mutations**](#mutations)
  - [*AddFinanceEntry*](#addfinanceentry)
  - [*AddTelemetryAlert*](#addtelemetryalert)
  - [*AddVehicle*](#addvehicle)
  - [*AddDriver*](#adddriver)
  - [*AddTrip*](#addtrip)
  - [*AddFuelEntry*](#addfuelentry)
  - [*AddPayable*](#addpayable)
  - [*MarkPayablePaid*](#markpayablepaid)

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

## ListVehicles
You can execute the `ListVehicles` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listVehicles(options?: ExecuteQueryOptions): QueryPromise<ListVehiclesData, undefined>;

interface ListVehiclesRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListVehiclesData, undefined>;
}
export const listVehiclesRef: ListVehiclesRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listVehicles(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListVehiclesData, undefined>;

interface ListVehiclesRef {
  ...
  (dc: DataConnect): QueryRef<ListVehiclesData, undefined>;
}
export const listVehiclesRef: ListVehiclesRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listVehiclesRef:
```typescript
const name = listVehiclesRef.operationName;
console.log(name);
```

### Variables
The `ListVehicles` query has no variables.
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
  } & Vehicle_Key)[];
}
```
### Using `ListVehicles`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listVehicles } from '@firebasegen/default-connector';


// Call the `listVehicles()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listVehicles();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listVehicles(dataConnect);

console.log(data.vehicles);

// Or, you can use the `Promise` API.
listVehicles().then((response) => {
  const data = response.data;
  console.log(data.vehicles);
});
```

### Using `ListVehicles`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listVehiclesRef } from '@firebasegen/default-connector';


// Call the `listVehiclesRef()` function to get a reference to the query.
const ref = listVehiclesRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listVehiclesRef(dataConnect);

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
listDrivers(options?: ExecuteQueryOptions): QueryPromise<ListDriversData, undefined>;

interface ListDriversRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListDriversData, undefined>;
}
export const listDriversRef: ListDriversRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listDrivers(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListDriversData, undefined>;

interface ListDriversRef {
  ...
  (dc: DataConnect): QueryRef<ListDriversData, undefined>;
}
export const listDriversRef: ListDriversRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listDriversRef:
```typescript
const name = listDriversRef.operationName;
console.log(name);
```

### Variables
The `ListDrivers` query has no variables.
### Return Type
Recall that executing the `ListDrivers` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListDriversData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListDrivers`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listDrivers } from '@firebasegen/default-connector';


// Call the `listDrivers()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listDrivers();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listDrivers(dataConnect);

console.log(data.drivers);

// Or, you can use the `Promise` API.
listDrivers().then((response) => {
  const data = response.data;
  console.log(data.drivers);
});
```

### Using `ListDrivers`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listDriversRef } from '@firebasegen/default-connector';


// Call the `listDriversRef()` function to get a reference to the query.
const ref = listDriversRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listDriversRef(dataConnect);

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
listFinanceEntries(vars?: ListFinanceEntriesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFinanceEntriesData, ListFinanceEntriesVariables>;

interface ListFinanceEntriesRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars?: ListFinanceEntriesVariables): QueryRef<ListFinanceEntriesData, ListFinanceEntriesVariables>;
}
export const listFinanceEntriesRef: ListFinanceEntriesRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listFinanceEntries(dc: DataConnect, vars?: ListFinanceEntriesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFinanceEntriesData, ListFinanceEntriesVariables>;

interface ListFinanceEntriesRef {
  ...
  (dc: DataConnect, vars?: ListFinanceEntriesVariables): QueryRef<ListFinanceEntriesData, ListFinanceEntriesVariables>;
}
export const listFinanceEntriesRef: ListFinanceEntriesRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listFinanceEntriesRef:
```typescript
const name = listFinanceEntriesRef.operationName;
console.log(name);
```

### Variables
The `ListFinanceEntries` query has an optional argument of type `ListFinanceEntriesVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListFinanceEntriesVariables {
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
  } & FinanceEntry_Key)[];
}
```
### Using `ListFinanceEntries`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listFinanceEntries, ListFinanceEntriesVariables } from '@firebasegen/default-connector';

// The `ListFinanceEntries` query has an optional argument of type `ListFinanceEntriesVariables`:
const listFinanceEntriesVars: ListFinanceEntriesVariables = {
  limit: ..., // optional
};

// Call the `listFinanceEntries()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listFinanceEntries(listFinanceEntriesVars);
// Variables can be defined inline as well.
const { data } = await listFinanceEntries({ limit: ..., });
// Since all variables are optional for this query, you can omit the `ListFinanceEntriesVariables` argument.
const { data } = await listFinanceEntries();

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

// The `ListFinanceEntries` query has an optional argument of type `ListFinanceEntriesVariables`:
const listFinanceEntriesVars: ListFinanceEntriesVariables = {
  limit: ..., // optional
};

// Call the `listFinanceEntriesRef()` function to get a reference to the query.
const ref = listFinanceEntriesRef(listFinanceEntriesVars);
// Variables can be defined inline as well.
const ref = listFinanceEntriesRef({ limit: ..., });
// Since all variables are optional for this query, you can omit the `ListFinanceEntriesVariables` argument.
const ref = listFinanceEntriesRef();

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
listTrips(vars?: ListTripsVariables, options?: ExecuteQueryOptions): QueryPromise<ListTripsData, ListTripsVariables>;

interface ListTripsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars?: ListTripsVariables): QueryRef<ListTripsData, ListTripsVariables>;
}
export const listTripsRef: ListTripsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listTrips(dc: DataConnect, vars?: ListTripsVariables, options?: ExecuteQueryOptions): QueryPromise<ListTripsData, ListTripsVariables>;

interface ListTripsRef {
  ...
  (dc: DataConnect, vars?: ListTripsVariables): QueryRef<ListTripsData, ListTripsVariables>;
}
export const listTripsRef: ListTripsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listTripsRef:
```typescript
const name = listTripsRef.operationName;
console.log(name);
```

### Variables
The `ListTrips` query has an optional argument of type `ListTripsVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListTripsVariables {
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

// The `ListTrips` query has an optional argument of type `ListTripsVariables`:
const listTripsVars: ListTripsVariables = {
  limit: ..., // optional
};

// Call the `listTrips()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listTrips(listTripsVars);
// Variables can be defined inline as well.
const { data } = await listTrips({ limit: ..., });
// Since all variables are optional for this query, you can omit the `ListTripsVariables` argument.
const { data } = await listTrips();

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

// The `ListTrips` query has an optional argument of type `ListTripsVariables`:
const listTripsVars: ListTripsVariables = {
  limit: ..., // optional
};

// Call the `listTripsRef()` function to get a reference to the query.
const ref = listTripsRef(listTripsVars);
// Variables can be defined inline as well.
const ref = listTripsRef({ limit: ..., });
// Since all variables are optional for this query, you can omit the `ListTripsVariables` argument.
const ref = listTripsRef();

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

## ListFuelEntries
You can execute the `ListFuelEntries` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listFuelEntries(vars?: ListFuelEntriesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFuelEntriesData, ListFuelEntriesVariables>;

interface ListFuelEntriesRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars?: ListFuelEntriesVariables): QueryRef<ListFuelEntriesData, ListFuelEntriesVariables>;
}
export const listFuelEntriesRef: ListFuelEntriesRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listFuelEntries(dc: DataConnect, vars?: ListFuelEntriesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFuelEntriesData, ListFuelEntriesVariables>;

interface ListFuelEntriesRef {
  ...
  (dc: DataConnect, vars?: ListFuelEntriesVariables): QueryRef<ListFuelEntriesData, ListFuelEntriesVariables>;
}
export const listFuelEntriesRef: ListFuelEntriesRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listFuelEntriesRef:
```typescript
const name = listFuelEntriesRef.operationName;
console.log(name);
```

### Variables
The `ListFuelEntries` query has an optional argument of type `ListFuelEntriesVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListFuelEntriesVariables {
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

// The `ListFuelEntries` query has an optional argument of type `ListFuelEntriesVariables`:
const listFuelEntriesVars: ListFuelEntriesVariables = {
  limit: ..., // optional
};

// Call the `listFuelEntries()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listFuelEntries(listFuelEntriesVars);
// Variables can be defined inline as well.
const { data } = await listFuelEntries({ limit: ..., });
// Since all variables are optional for this query, you can omit the `ListFuelEntriesVariables` argument.
const { data } = await listFuelEntries();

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

// The `ListFuelEntries` query has an optional argument of type `ListFuelEntriesVariables`:
const listFuelEntriesVars: ListFuelEntriesVariables = {
  limit: ..., // optional
};

// Call the `listFuelEntriesRef()` function to get a reference to the query.
const ref = listFuelEntriesRef(listFuelEntriesVars);
// Variables can be defined inline as well.
const ref = listFuelEntriesRef({ limit: ..., });
// Since all variables are optional for this query, you can omit the `ListFuelEntriesVariables` argument.
const ref = listFuelEntriesRef();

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
listTelemetryAlerts(vars?: ListTelemetryAlertsVariables, options?: ExecuteQueryOptions): QueryPromise<ListTelemetryAlertsData, ListTelemetryAlertsVariables>;

interface ListTelemetryAlertsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars?: ListTelemetryAlertsVariables): QueryRef<ListTelemetryAlertsData, ListTelemetryAlertsVariables>;
}
export const listTelemetryAlertsRef: ListTelemetryAlertsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listTelemetryAlerts(dc: DataConnect, vars?: ListTelemetryAlertsVariables, options?: ExecuteQueryOptions): QueryPromise<ListTelemetryAlertsData, ListTelemetryAlertsVariables>;

interface ListTelemetryAlertsRef {
  ...
  (dc: DataConnect, vars?: ListTelemetryAlertsVariables): QueryRef<ListTelemetryAlertsData, ListTelemetryAlertsVariables>;
}
export const listTelemetryAlertsRef: ListTelemetryAlertsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listTelemetryAlertsRef:
```typescript
const name = listTelemetryAlertsRef.operationName;
console.log(name);
```

### Variables
The `ListTelemetryAlerts` query has an optional argument of type `ListTelemetryAlertsVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListTelemetryAlertsVariables {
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

// The `ListTelemetryAlerts` query has an optional argument of type `ListTelemetryAlertsVariables`:
const listTelemetryAlertsVars: ListTelemetryAlertsVariables = {
  limit: ..., // optional
};

// Call the `listTelemetryAlerts()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listTelemetryAlerts(listTelemetryAlertsVars);
// Variables can be defined inline as well.
const { data } = await listTelemetryAlerts({ limit: ..., });
// Since all variables are optional for this query, you can omit the `ListTelemetryAlertsVariables` argument.
const { data } = await listTelemetryAlerts();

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

// The `ListTelemetryAlerts` query has an optional argument of type `ListTelemetryAlertsVariables`:
const listTelemetryAlertsVars: ListTelemetryAlertsVariables = {
  limit: ..., // optional
};

// Call the `listTelemetryAlertsRef()` function to get a reference to the query.
const ref = listTelemetryAlertsRef(listTelemetryAlertsVars);
// Variables can be defined inline as well.
const ref = listTelemetryAlertsRef({ limit: ..., });
// Since all variables are optional for this query, you can omit the `ListTelemetryAlertsVariables` argument.
const ref = listTelemetryAlertsRef();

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

## ListPayables
You can execute the `ListPayables` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listPayables(vars?: ListPayablesVariables, options?: ExecuteQueryOptions): QueryPromise<ListPayablesData, ListPayablesVariables>;

interface ListPayablesRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars?: ListPayablesVariables): QueryRef<ListPayablesData, ListPayablesVariables>;
}
export const listPayablesRef: ListPayablesRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listPayables(dc: DataConnect, vars?: ListPayablesVariables, options?: ExecuteQueryOptions): QueryPromise<ListPayablesData, ListPayablesVariables>;

interface ListPayablesRef {
  ...
  (dc: DataConnect, vars?: ListPayablesVariables): QueryRef<ListPayablesData, ListPayablesVariables>;
}
export const listPayablesRef: ListPayablesRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listPayablesRef:
```typescript
const name = listPayablesRef.operationName;
console.log(name);
```

### Variables
The `ListPayables` query has an optional argument of type `ListPayablesVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListPayablesVariables {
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

// The `ListPayables` query has an optional argument of type `ListPayablesVariables`:
const listPayablesVars: ListPayablesVariables = {
  limit: ..., // optional
};

// Call the `listPayables()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listPayables(listPayablesVars);
// Variables can be defined inline as well.
const { data } = await listPayables({ limit: ..., });
// Since all variables are optional for this query, you can omit the `ListPayablesVariables` argument.
const { data } = await listPayables();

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

// The `ListPayables` query has an optional argument of type `ListPayablesVariables`:
const listPayablesVars: ListPayablesVariables = {
  limit: ..., // optional
};

// Call the `listPayablesRef()` function to get a reference to the query.
const ref = listPayablesRef(listPayablesVars);
// Variables can be defined inline as well.
const ref = listPayablesRef({ limit: ..., });
// Since all variables are optional for this query, you can omit the `ListPayablesVariables` argument.
const ref = listPayablesRef();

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
}
```
### Using `AddFinanceEntry`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addFinanceEntry, AddFinanceEntryVariables } from '@firebasegen/default-connector';

// The `AddFinanceEntry` mutation requires an argument of type `AddFinanceEntryVariables`:
const addFinanceEntryVars: AddFinanceEntryVariables = {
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
const { data } = await addFinanceEntry({ kind: ..., category: ..., amount: ..., date: ..., note: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addFinanceEntry(dataConnect, addFinanceEntryVars);

console.log(data.financeEntry_insert);

// Or, you can use the `Promise` API.
addFinanceEntry(addFinanceEntryVars).then((response) => {
  const data = response.data;
  console.log(data.financeEntry_insert);
});
```

### Using `AddFinanceEntry`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addFinanceEntryRef, AddFinanceEntryVariables } from '@firebasegen/default-connector';

// The `AddFinanceEntry` mutation requires an argument of type `AddFinanceEntryVariables`:
const addFinanceEntryVars: AddFinanceEntryVariables = {
  kind: ..., 
  category: ..., 
  amount: ..., 
  date: ..., 
  note: ..., // optional
};

// Call the `addFinanceEntryRef()` function to get a reference to the mutation.
const ref = addFinanceEntryRef(addFinanceEntryVars);
// Variables can be defined inline as well.
const ref = addFinanceEntryRef({ kind: ..., category: ..., amount: ..., date: ..., note: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addFinanceEntryRef(dataConnect, addFinanceEntryVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.financeEntry_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.financeEntry_insert);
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
}
```
### Using `AddTelemetryAlert`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addTelemetryAlert, AddTelemetryAlertVariables } from '@firebasegen/default-connector';

// The `AddTelemetryAlert` mutation requires an argument of type `AddTelemetryAlertVariables`:
const addTelemetryAlertVars: AddTelemetryAlertVariables = {
  level: ..., 
  title: ..., 
  description: ..., // optional
  vehicleId: ..., // optional
};

// Call the `addTelemetryAlert()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addTelemetryAlert(addTelemetryAlertVars);
// Variables can be defined inline as well.
const { data } = await addTelemetryAlert({ level: ..., title: ..., description: ..., vehicleId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addTelemetryAlert(dataConnect, addTelemetryAlertVars);

console.log(data.telemetryAlert_insert);

// Or, you can use the `Promise` API.
addTelemetryAlert(addTelemetryAlertVars).then((response) => {
  const data = response.data;
  console.log(data.telemetryAlert_insert);
});
```

### Using `AddTelemetryAlert`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addTelemetryAlertRef, AddTelemetryAlertVariables } from '@firebasegen/default-connector';

// The `AddTelemetryAlert` mutation requires an argument of type `AddTelemetryAlertVariables`:
const addTelemetryAlertVars: AddTelemetryAlertVariables = {
  level: ..., 
  title: ..., 
  description: ..., // optional
  vehicleId: ..., // optional
};

// Call the `addTelemetryAlertRef()` function to get a reference to the mutation.
const ref = addTelemetryAlertRef(addTelemetryAlertVars);
// Variables can be defined inline as well.
const ref = addTelemetryAlertRef({ level: ..., title: ..., description: ..., vehicleId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addTelemetryAlertRef(dataConnect, addTelemetryAlertVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.telemetryAlert_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.telemetryAlert_insert);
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
}
```
### Using `AddVehicle`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addVehicle, AddVehicleVariables } from '@firebasegen/default-connector';

// The `AddVehicle` mutation requires an argument of type `AddVehicleVariables`:
const addVehicleVars: AddVehicleVariables = {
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
const { data } = await addVehicle({ plate: ..., model: ..., year: ..., status: ..., odometerKm: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addVehicle(dataConnect, addVehicleVars);

console.log(data.vehicle_insert);

// Or, you can use the `Promise` API.
addVehicle(addVehicleVars).then((response) => {
  const data = response.data;
  console.log(data.vehicle_insert);
});
```

### Using `AddVehicle`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addVehicleRef, AddVehicleVariables } from '@firebasegen/default-connector';

// The `AddVehicle` mutation requires an argument of type `AddVehicleVariables`:
const addVehicleVars: AddVehicleVariables = {
  plate: ..., 
  model: ..., 
  year: ..., // optional
  status: ..., 
  odometerKm: ..., // optional
};

// Call the `addVehicleRef()` function to get a reference to the mutation.
const ref = addVehicleRef(addVehicleVars);
// Variables can be defined inline as well.
const ref = addVehicleRef({ plate: ..., model: ..., year: ..., status: ..., odometerKm: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addVehicleRef(dataConnect, addVehicleVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.vehicle_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.vehicle_insert);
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
  name: string;
  initials?: string | null;
  score?: number | null;
  vehicleId?: UUIDString | null;
}
```
### Return Type
Recall that executing the `AddDriver` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AddDriverData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AddDriverData {
  driver_insert: Driver_Key;
}
```
### Using `AddDriver`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addDriver, AddDriverVariables } from '@firebasegen/default-connector';

// The `AddDriver` mutation requires an argument of type `AddDriverVariables`:
const addDriverVars: AddDriverVariables = {
  name: ..., 
  initials: ..., // optional
  score: ..., // optional
  vehicleId: ..., // optional
};

// Call the `addDriver()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addDriver(addDriverVars);
// Variables can be defined inline as well.
const { data } = await addDriver({ name: ..., initials: ..., score: ..., vehicleId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addDriver(dataConnect, addDriverVars);

console.log(data.driver_insert);

// Or, you can use the `Promise` API.
addDriver(addDriverVars).then((response) => {
  const data = response.data;
  console.log(data.driver_insert);
});
```

### Using `AddDriver`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addDriverRef, AddDriverVariables } from '@firebasegen/default-connector';

// The `AddDriver` mutation requires an argument of type `AddDriverVariables`:
const addDriverVars: AddDriverVariables = {
  name: ..., 
  initials: ..., // optional
  score: ..., // optional
  vehicleId: ..., // optional
};

// Call the `addDriverRef()` function to get a reference to the mutation.
const ref = addDriverRef(addDriverVars);
// Variables can be defined inline as well.
const ref = addDriverRef({ name: ..., initials: ..., score: ..., vehicleId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addDriverRef(dataConnect, addDriverVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.driver_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.driver_insert);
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
}
```
### Using `AddTrip`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addTrip, AddTripVariables } from '@firebasegen/default-connector';

// The `AddTrip` mutation requires an argument of type `AddTripVariables`:
const addTripVars: AddTripVariables = {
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
const { data } = await addTrip({ origin: ..., destination: ..., date: ..., cargo: ..., status: ..., distanceKm: ..., odometerStart: ..., odometerEnd: ..., freightValue: ..., tollCost: ..., otherCost: ..., vehicleId: ..., driverId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addTrip(dataConnect, addTripVars);

console.log(data.trip_insert);

// Or, you can use the `Promise` API.
addTrip(addTripVars).then((response) => {
  const data = response.data;
  console.log(data.trip_insert);
});
```

### Using `AddTrip`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addTripRef, AddTripVariables } from '@firebasegen/default-connector';

// The `AddTrip` mutation requires an argument of type `AddTripVariables`:
const addTripVars: AddTripVariables = {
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
const ref = addTripRef({ origin: ..., destination: ..., date: ..., cargo: ..., status: ..., distanceKm: ..., odometerStart: ..., odometerEnd: ..., freightValue: ..., tollCost: ..., otherCost: ..., vehicleId: ..., driverId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addTripRef(dataConnect, addTripVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.trip_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.trip_insert);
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
}
```
### Using `AddFuelEntry`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addFuelEntry, AddFuelEntryVariables } from '@firebasegen/default-connector';

// The `AddFuelEntry` mutation requires an argument of type `AddFuelEntryVariables`:
const addFuelEntryVars: AddFuelEntryVariables = {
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
const { data } = await addFuelEntry({ date: ..., liters: ..., pricePerLiter: ..., totalCost: ..., odometerKm: ..., station: ..., vehicleId: ..., tripId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addFuelEntry(dataConnect, addFuelEntryVars);

console.log(data.fuelEntry_insert);

// Or, you can use the `Promise` API.
addFuelEntry(addFuelEntryVars).then((response) => {
  const data = response.data;
  console.log(data.fuelEntry_insert);
});
```

### Using `AddFuelEntry`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addFuelEntryRef, AddFuelEntryVariables } from '@firebasegen/default-connector';

// The `AddFuelEntry` mutation requires an argument of type `AddFuelEntryVariables`:
const addFuelEntryVars: AddFuelEntryVariables = {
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
const ref = addFuelEntryRef({ date: ..., liters: ..., pricePerLiter: ..., totalCost: ..., odometerKm: ..., station: ..., vehicleId: ..., tripId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addFuelEntryRef(dataConnect, addFuelEntryVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.fuelEntry_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.fuelEntry_insert);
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
}
```
### Using `AddPayable`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addPayable, AddPayableVariables } from '@firebasegen/default-connector';

// The `AddPayable` mutation requires an argument of type `AddPayableVariables`:
const addPayableVars: AddPayableVariables = {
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
const { data } = await addPayable({ kind: ..., description: ..., counterparty: ..., category: ..., amount: ..., dueDate: ..., vehicleId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addPayable(dataConnect, addPayableVars);

console.log(data.payable_insert);

// Or, you can use the `Promise` API.
addPayable(addPayableVars).then((response) => {
  const data = response.data;
  console.log(data.payable_insert);
});
```

### Using `AddPayable`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addPayableRef, AddPayableVariables } from '@firebasegen/default-connector';

// The `AddPayable` mutation requires an argument of type `AddPayableVariables`:
const addPayableVars: AddPayableVariables = {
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
const ref = addPayableRef({ kind: ..., description: ..., counterparty: ..., category: ..., amount: ..., dueDate: ..., vehicleId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addPayableRef(dataConnect, addPayableVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.payable_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.payable_insert);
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
}
```
### Using `MarkPayablePaid`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, markPayablePaid, MarkPayablePaidVariables } from '@firebasegen/default-connector';

// The `MarkPayablePaid` mutation requires an argument of type `MarkPayablePaidVariables`:
const markPayablePaidVars: MarkPayablePaidVariables = {
  id: ..., 
  paidAt: ..., 
};

// Call the `markPayablePaid()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await markPayablePaid(markPayablePaidVars);
// Variables can be defined inline as well.
const { data } = await markPayablePaid({ id: ..., paidAt: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await markPayablePaid(dataConnect, markPayablePaidVars);

console.log(data.payable_updateMany);

// Or, you can use the `Promise` API.
markPayablePaid(markPayablePaidVars).then((response) => {
  const data = response.data;
  console.log(data.payable_updateMany);
});
```

### Using `MarkPayablePaid`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, markPayablePaidRef, MarkPayablePaidVariables } from '@firebasegen/default-connector';

// The `MarkPayablePaid` mutation requires an argument of type `MarkPayablePaidVariables`:
const markPayablePaidVars: MarkPayablePaidVariables = {
  id: ..., 
  paidAt: ..., 
};

// Call the `markPayablePaidRef()` function to get a reference to the mutation.
const ref = markPayablePaidRef(markPayablePaidVars);
// Variables can be defined inline as well.
const ref = markPayablePaidRef({ id: ..., paidAt: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = markPayablePaidRef(dataConnect, markPayablePaidVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.payable_updateMany);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.payable_updateMany);
});
```

