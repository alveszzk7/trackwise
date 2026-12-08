# Basic Usage

Always prioritize using a supported framework over using the generated SDK
directly. Supported frameworks simplify the developer experience and help ensure
best practices are followed.





## Advanced Usage
If a user is not using a supported framework, they can use the generated SDK directly.

Here's an example of how to use it with the first 5 operations:

```js
import { createCompany, issueLicense, claimFoundingCompany, upsertMember, upsertMemberAsGestor, addFinanceEntry, addPayable, markPayablePaid, addVehicle, addDriver } from '@firebasegen/default-connector';


// Operation CreateCompany:  For variables, look at type CreateCompanyVars in ../index.d.ts
const { data } = await CreateCompany(dataConnect, createCompanyVars);

// Operation IssueLicense:  For variables, look at type IssueLicenseVars in ../index.d.ts
const { data } = await IssueLicense(dataConnect, issueLicenseVars);

// Operation ClaimFoundingCompany: 
const { data } = await ClaimFoundingCompany(dataConnect);

// Operation UpsertMember:  For variables, look at type UpsertMemberVars in ../index.d.ts
const { data } = await UpsertMember(dataConnect, upsertMemberVars);

// Operation UpsertMemberAsGestor:  For variables, look at type UpsertMemberAsGestorVars in ../index.d.ts
const { data } = await UpsertMemberAsGestor(dataConnect, upsertMemberAsGestorVars);

// Operation AddFinanceEntry:  For variables, look at type AddFinanceEntryVars in ../index.d.ts
const { data } = await AddFinanceEntry(dataConnect, addFinanceEntryVars);

// Operation AddPayable:  For variables, look at type AddPayableVars in ../index.d.ts
const { data } = await AddPayable(dataConnect, addPayableVars);

// Operation MarkPayablePaid:  For variables, look at type MarkPayablePaidVars in ../index.d.ts
const { data } = await MarkPayablePaid(dataConnect, markPayablePaidVars);

// Operation AddVehicle:  For variables, look at type AddVehicleVars in ../index.d.ts
const { data } = await AddVehicle(dataConnect, addVehicleVars);

// Operation AddDriver:  For variables, look at type AddDriverVars in ../index.d.ts
const { data } = await AddDriver(dataConnect, addDriverVars);


```