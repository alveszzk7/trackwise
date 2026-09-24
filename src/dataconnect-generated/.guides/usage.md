# Basic Usage

Always prioritize using a supported framework over using the generated SDK
directly. Supported frameworks simplify the developer experience and help ensure
best practices are followed.





## Advanced Usage
If a user is not using a supported framework, they can use the generated SDK directly.

Here's an example of how to use it with the first 5 operations:

```js
import { addFinanceEntry, addTelemetryAlert, addVehicle, addDriver, addTrip, addFuelEntry, listVehicles, listDrivers, listFinanceEntries, listTrips } from '@firebasegen/default-connector';


// Operation AddFinanceEntry:  For variables, look at type AddFinanceEntryVars in ../index.d.ts
const { data } = await AddFinanceEntry(dataConnect, addFinanceEntryVars);

// Operation AddTelemetryAlert:  For variables, look at type AddTelemetryAlertVars in ../index.d.ts
const { data } = await AddTelemetryAlert(dataConnect, addTelemetryAlertVars);

// Operation AddVehicle:  For variables, look at type AddVehicleVars in ../index.d.ts
const { data } = await AddVehicle(dataConnect, addVehicleVars);

// Operation AddDriver:  For variables, look at type AddDriverVars in ../index.d.ts
const { data } = await AddDriver(dataConnect, addDriverVars);

// Operation AddTrip:  For variables, look at type AddTripVars in ../index.d.ts
const { data } = await AddTrip(dataConnect, addTripVars);

// Operation AddFuelEntry:  For variables, look at type AddFuelEntryVars in ../index.d.ts
const { data } = await AddFuelEntry(dataConnect, addFuelEntryVars);

// Operation ListVehicles: 
const { data } = await ListVehicles(dataConnect);

// Operation ListDrivers: 
const { data } = await ListDrivers(dataConnect);

// Operation ListFinanceEntries:  For variables, look at type ListFinanceEntriesVars in ../index.d.ts
const { data } = await ListFinanceEntries(dataConnect, listFinanceEntriesVars);

// Operation ListTrips:  For variables, look at type ListTripsVars in ../index.d.ts
const { data } = await ListTrips(dataConnect, listTripsVars);


```