# Basic Usage

Always prioritize using a supported framework over using the generated SDK
directly. Supported frameworks simplify the developer experience and help ensure
best practices are followed.





## Advanced Usage
If a user is not using a supported framework, they can use the generated SDK directly.

Here's an example of how to use it with the first 5 operations:

```js
import { addFinanceEntry, addTelemetryAlert, addVehicle, addDriver, clearAll, listVehicles, listDrivers, listFinanceEntries, listTelemetryAlerts } from '@firebasegen/default-connector';


// Operation AddFinanceEntry:  For variables, look at type AddFinanceEntryVars in ../index.d.ts
const { data } = await AddFinanceEntry(dataConnect, addFinanceEntryVars);

// Operation AddTelemetryAlert:  For variables, look at type AddTelemetryAlertVars in ../index.d.ts
const { data } = await AddTelemetryAlert(dataConnect, addTelemetryAlertVars);

// Operation AddVehicle:  For variables, look at type AddVehicleVars in ../index.d.ts
const { data } = await AddVehicle(dataConnect, addVehicleVars);

// Operation AddDriver:  For variables, look at type AddDriverVars in ../index.d.ts
const { data } = await AddDriver(dataConnect, addDriverVars);

// Operation ClearAll: 
const { data } = await ClearAll(dataConnect);

// Operation ListVehicles: 
const { data } = await ListVehicles(dataConnect);

// Operation ListDrivers: 
const { data } = await ListDrivers(dataConnect);

// Operation ListFinanceEntries:  For variables, look at type ListFinanceEntriesVars in ../index.d.ts
const { data } = await ListFinanceEntries(dataConnect, listFinanceEntriesVars);

// Operation ListTelemetryAlerts:  For variables, look at type ListTelemetryAlertsVars in ../index.d.ts
const { data } = await ListTelemetryAlerts(dataConnect, listTelemetryAlertsVars);


```