const { queryRef, executeQuery, validateArgsWithOptions, mutationRef, executeMutation, validateArgs } = require('firebase/data-connect');

const connectorConfig = {
  connector: 'default',
  service: 'trackwise',
  location: 'southamerica-east1'
};
exports.connectorConfig = connectorConfig;

const createCompanyRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateCompany', inputVars);
}
createCompanyRef.operationName = 'CreateCompany';
exports.createCompanyRef = createCompanyRef;

exports.createCompany = function createCompany(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(createCompanyRef(dcInstance, inputVars));
}
;

const issueLicenseRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'IssueLicense', inputVars);
}
issueLicenseRef.operationName = 'IssueLicense';
exports.issueLicenseRef = issueLicenseRef;

exports.issueLicense = function issueLicense(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(issueLicenseRef(dcInstance, inputVars));
}
;

const claimFoundingCompanyRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'ClaimFoundingCompany');
}
claimFoundingCompanyRef.operationName = 'ClaimFoundingCompany';
exports.claimFoundingCompanyRef = claimFoundingCompanyRef;

exports.claimFoundingCompany = function claimFoundingCompany(dc) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dc, undefined);
  return executeMutation(claimFoundingCompanyRef(dcInstance, inputVars));
}
;

const upsertMemberRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpsertMember', inputVars);
}
upsertMemberRef.operationName = 'UpsertMember';
exports.upsertMemberRef = upsertMemberRef;

exports.upsertMember = function upsertMember(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(upsertMemberRef(dcInstance, inputVars));
}
;

const deleteMemberRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'DeleteMember', inputVars);
}
deleteMemberRef.operationName = 'DeleteMember';
exports.deleteMemberRef = deleteMemberRef;

exports.deleteMember = function deleteMember(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(deleteMemberRef(dcInstance, inputVars));
}
;

const deleteMemberAsGestorRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'DeleteMemberAsGestor', inputVars);
}
deleteMemberAsGestorRef.operationName = 'DeleteMemberAsGestor';
exports.deleteMemberAsGestorRef = deleteMemberAsGestorRef;

exports.deleteMemberAsGestor = function deleteMemberAsGestor(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(deleteMemberAsGestorRef(dcInstance, inputVars));
}
;

const upsertMemberAsGestorRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpsertMemberAsGestor', inputVars);
}
upsertMemberAsGestorRef.operationName = 'UpsertMemberAsGestor';
exports.upsertMemberAsGestorRef = upsertMemberAsGestorRef;

exports.upsertMemberAsGestor = function upsertMemberAsGestor(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(upsertMemberAsGestorRef(dcInstance, inputVars));
}
;

const addFinanceEntryRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AddFinanceEntry', inputVars);
}
addFinanceEntryRef.operationName = 'AddFinanceEntry';
exports.addFinanceEntryRef = addFinanceEntryRef;

exports.addFinanceEntry = function addFinanceEntry(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(addFinanceEntryRef(dcInstance, inputVars));
}
;

const addPayableRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AddPayable', inputVars);
}
addPayableRef.operationName = 'AddPayable';
exports.addPayableRef = addPayableRef;

exports.addPayable = function addPayable(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(addPayableRef(dcInstance, inputVars));
}
;

const markPayablePaidRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'MarkPayablePaid', inputVars);
}
markPayablePaidRef.operationName = 'MarkPayablePaid';
exports.markPayablePaidRef = markPayablePaidRef;

exports.markPayablePaid = function markPayablePaid(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(markPayablePaidRef(dcInstance, inputVars));
}
;

const addVehicleRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AddVehicle', inputVars);
}
addVehicleRef.operationName = 'AddVehicle';
exports.addVehicleRef = addVehicleRef;

exports.addVehicle = function addVehicle(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(addVehicleRef(dcInstance, inputVars));
}
;

const addDriverRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AddDriver', inputVars);
}
addDriverRef.operationName = 'AddDriver';
exports.addDriverRef = addDriverRef;

exports.addDriver = function addDriver(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(addDriverRef(dcInstance, inputVars));
}
;

const linkDriverEmailRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'LinkDriverEmail', inputVars);
}
linkDriverEmailRef.operationName = 'LinkDriverEmail';
exports.linkDriverEmailRef = linkDriverEmailRef;

exports.linkDriverEmail = function linkDriverEmail(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(linkDriverEmailRef(dcInstance, inputVars));
}
;

const ensureMyDriverRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'EnsureMyDriver', inputVars);
}
ensureMyDriverRef.operationName = 'EnsureMyDriver';
exports.ensureMyDriverRef = ensureMyDriverRef;

exports.ensureMyDriver = function ensureMyDriver(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(ensureMyDriverRef(dcInstance, inputVars));
}
;

const addTelemetryAlertRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AddTelemetryAlert', inputVars);
}
addTelemetryAlertRef.operationName = 'AddTelemetryAlert';
exports.addTelemetryAlertRef = addTelemetryAlertRef;

exports.addTelemetryAlert = function addTelemetryAlert(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(addTelemetryAlertRef(dcInstance, inputVars));
}
;

const addDocumentRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AddDocument', inputVars);
}
addDocumentRef.operationName = 'AddDocument';
exports.addDocumentRef = addDocumentRef;

exports.addDocument = function addDocument(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(addDocumentRef(dcInstance, inputVars));
}
;

const deleteDocumentRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'DeleteDocument', inputVars);
}
deleteDocumentRef.operationName = 'DeleteDocument';
exports.deleteDocumentRef = deleteDocumentRef;

exports.deleteDocument = function deleteDocument(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(deleteDocumentRef(dcInstance, inputVars));
}
;

const addMaintenancePlanRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AddMaintenancePlan', inputVars);
}
addMaintenancePlanRef.operationName = 'AddMaintenancePlan';
exports.addMaintenancePlanRef = addMaintenancePlanRef;

exports.addMaintenancePlan = function addMaintenancePlan(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(addMaintenancePlanRef(dcInstance, inputVars));
}
;

const addMaintenanceOrderRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AddMaintenanceOrder', inputVars);
}
addMaintenanceOrderRef.operationName = 'AddMaintenanceOrder';
exports.addMaintenanceOrderRef = addMaintenanceOrderRef;

exports.addMaintenanceOrder = function addMaintenanceOrder(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(addMaintenanceOrderRef(dcInstance, inputVars));
}
;

const deleteMaintenancePlanRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'DeleteMaintenancePlan', inputVars);
}
deleteMaintenancePlanRef.operationName = 'DeleteMaintenancePlan';
exports.deleteMaintenancePlanRef = deleteMaintenancePlanRef;

exports.deleteMaintenancePlan = function deleteMaintenancePlan(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(deleteMaintenancePlanRef(dcInstance, inputVars));
}
;

const setVehicleDeviceRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'SetVehicleDevice', inputVars);
}
setVehicleDeviceRef.operationName = 'SetVehicleDevice';
exports.setVehicleDeviceRef = setVehicleDeviceRef;

exports.setVehicleDevice = function setVehicleDevice(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(setVehicleDeviceRef(dcInstance, inputVars));
}
;

const addTripRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AddTrip', inputVars);
}
addTripRef.operationName = 'AddTrip';
exports.addTripRef = addTripRef;

exports.addTrip = function addTrip(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(addTripRef(dcInstance, inputVars));
}
;

const addMyTripRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AddMyTrip', inputVars);
}
addMyTripRef.operationName = 'AddMyTrip';
exports.addMyTripRef = addMyTripRef;

exports.addMyTrip = function addMyTrip(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(addMyTripRef(dcInstance, inputVars));
}
;

const addFuelEntryRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AddFuelEntry', inputVars);
}
addFuelEntryRef.operationName = 'AddFuelEntry';
exports.addFuelEntryRef = addFuelEntryRef;

exports.addFuelEntry = function addFuelEntry(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(addFuelEntryRef(dcInstance, inputVars));
}
;

const updateVehicleOdometerRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdateVehicleOdometer', inputVars);
}
updateVehicleOdometerRef.operationName = 'UpdateVehicleOdometer';
exports.updateVehicleOdometerRef = updateVehicleOdometerRef;

exports.updateVehicleOdometer = function updateVehicleOdometer(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(updateVehicleOdometerRef(dcInstance, inputVars));
}
;

const reportOdometerRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'ReportOdometer', inputVars);
}
reportOdometerRef.operationName = 'ReportOdometer';
exports.reportOdometerRef = reportOdometerRef;

exports.reportOdometer = function reportOdometer(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(reportOdometerRef(dcInstance, inputVars));
}
;

const updateVehiclePositionRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdateVehiclePosition', inputVars);
}
updateVehiclePositionRef.operationName = 'UpdateVehiclePosition';
exports.updateVehiclePositionRef = updateVehiclePositionRef;

exports.updateVehiclePosition = function updateVehiclePosition(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(updateVehiclePositionRef(dcInstance, inputVars));
}
;

const ingestByDeviceRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'IngestByDevice', inputVars);
}
ingestByDeviceRef.operationName = 'IngestByDevice';
exports.ingestByDeviceRef = ingestByDeviceRef;

exports.ingestByDevice = function ingestByDevice(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(ingestByDeviceRef(dcInstance, inputVars));
}
;

const logEventRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'LogEvent', inputVars);
}
logEventRef.operationName = 'LogEvent';
exports.logEventRef = logEventRef;

exports.logEvent = function logEvent(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(logEventRef(dcInstance, inputVars));
}
;

const acceptPrivacyRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AcceptPrivacy', inputVars);
}
acceptPrivacyRef.operationName = 'AcceptPrivacy';
exports.acceptPrivacyRef = acceptPrivacyRef;

exports.acceptPrivacy = function acceptPrivacy(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(acceptPrivacyRef(dcInstance, inputVars));
}
;

const myMembershipsRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'MyMemberships');
}
myMembershipsRef.operationName = 'MyMemberships';
exports.myMembershipsRef = myMembershipsRef;

exports.myMemberships = function myMemberships(dcOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(myMembershipsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listLicensesRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListLicenses', inputVars);
}
listLicensesRef.operationName = 'ListLicenses';
exports.listLicensesRef = listLicensesRef;

exports.listLicenses = function listLicenses(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(listLicensesRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listMembersRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListMembers', inputVars);
}
listMembersRef.operationName = 'ListMembers';
exports.listMembersRef = listMembersRef;

exports.listMembers = function listMembers(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listMembersRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listVehiclesRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListVehicles', inputVars);
}
listVehiclesRef.operationName = 'ListVehicles';
exports.listVehiclesRef = listVehiclesRef;

exports.listVehicles = function listVehicles(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listVehiclesRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listVehiclePositionsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListVehiclePositions', inputVars);
}
listVehiclePositionsRef.operationName = 'ListVehiclePositions';
exports.listVehiclePositionsRef = listVehiclePositionsRef;

exports.listVehiclePositions = function listVehiclePositions(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listVehiclePositionsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listDriversRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListDrivers', inputVars);
}
listDriversRef.operationName = 'ListDrivers';
exports.listDriversRef = listDriversRef;

exports.listDrivers = function listDrivers(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listDriversRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listFinanceEntriesRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListFinanceEntries', inputVars);
}
listFinanceEntriesRef.operationName = 'ListFinanceEntries';
exports.listFinanceEntriesRef = listFinanceEntriesRef;

exports.listFinanceEntries = function listFinanceEntries(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listFinanceEntriesRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listTripsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListTrips', inputVars);
}
listTripsRef.operationName = 'ListTrips';
exports.listTripsRef = listTripsRef;

exports.listTrips = function listTrips(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listTripsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const myDriverRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'MyDriver', inputVars);
}
myDriverRef.operationName = 'MyDriver';
exports.myDriverRef = myDriverRef;

exports.myDriver = function myDriver(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(myDriverRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const myTripsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'MyTrips', inputVars);
}
myTripsRef.operationName = 'MyTrips';
exports.myTripsRef = myTripsRef;

exports.myTrips = function myTrips(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(myTripsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listFuelEntriesRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListFuelEntries', inputVars);
}
listFuelEntriesRef.operationName = 'ListFuelEntries';
exports.listFuelEntriesRef = listFuelEntriesRef;

exports.listFuelEntries = function listFuelEntries(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listFuelEntriesRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listTelemetryAlertsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListTelemetryAlerts', inputVars);
}
listTelemetryAlertsRef.operationName = 'ListTelemetryAlerts';
exports.listTelemetryAlertsRef = listTelemetryAlertsRef;

exports.listTelemetryAlerts = function listTelemetryAlerts(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listTelemetryAlertsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listDocumentsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListDocuments', inputVars);
}
listDocumentsRef.operationName = 'ListDocuments';
exports.listDocumentsRef = listDocumentsRef;

exports.listDocuments = function listDocuments(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listDocumentsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listMaintenancePlansRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListMaintenancePlans', inputVars);
}
listMaintenancePlansRef.operationName = 'ListMaintenancePlans';
exports.listMaintenancePlansRef = listMaintenancePlansRef;

exports.listMaintenancePlans = function listMaintenancePlans(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listMaintenancePlansRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listMaintenanceOrdersRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListMaintenanceOrders', inputVars);
}
listMaintenanceOrdersRef.operationName = 'ListMaintenanceOrders';
exports.listMaintenanceOrdersRef = listMaintenanceOrdersRef;

exports.listMaintenanceOrders = function listMaintenanceOrders(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listMaintenanceOrdersRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listPayablesRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListPayables', inputVars);
}
listPayablesRef.operationName = 'ListPayables';
exports.listPayablesRef = listPayablesRef;

exports.listPayables = function listPayables(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listPayablesRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listAuditLogsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListAuditLogs', inputVars);
}
listAuditLogsRef.operationName = 'ListAuditLogs';
exports.listAuditLogsRef = listAuditLogsRef;

exports.listAuditLogs = function listAuditLogs(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listAuditLogsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;
