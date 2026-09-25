const { queryRef, executeQuery, validateArgsWithOptions, mutationRef, executeMutation, validateArgs } = require('firebase/data-connect');

const connectorConfig = {
  connector: 'default',
  service: 'trackwise',
  location: 'southamerica-east1'
};
exports.connectorConfig = connectorConfig;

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

const listDocumentsRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListDocuments');
}
listDocumentsRef.operationName = 'ListDocuments';
exports.listDocumentsRef = listDocumentsRef;

exports.listDocuments = function listDocuments(dcOrOptions, options) {
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(listDocumentsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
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

const listMaintenancePlansRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListMaintenancePlans');
}
listMaintenancePlansRef.operationName = 'ListMaintenancePlans';
exports.listMaintenancePlansRef = listMaintenancePlansRef;

exports.listMaintenancePlans = function listMaintenancePlans(dcOrOptions, options) {
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(listMaintenancePlansRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listMaintenanceOrdersRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListMaintenanceOrders', inputVars);
}
listMaintenanceOrdersRef.operationName = 'ListMaintenanceOrders';
exports.listMaintenanceOrdersRef = listMaintenanceOrdersRef;

exports.listMaintenanceOrders = function listMaintenanceOrders(dcOrVars, varsOrOptions, options) {
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(listMaintenanceOrdersRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listVehiclesRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListVehicles');
}
listVehiclesRef.operationName = 'ListVehicles';
exports.listVehiclesRef = listVehiclesRef;

exports.listVehicles = function listVehicles(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(listVehiclesRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listVehiclePositionsRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListVehiclePositions');
}
listVehiclePositionsRef.operationName = 'ListVehiclePositions';
exports.listVehiclePositionsRef = listVehiclePositionsRef;

exports.listVehiclePositions = function listVehiclePositions(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(listVehiclePositionsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listDriversRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListDrivers');
}
listDriversRef.operationName = 'ListDrivers';
exports.listDriversRef = listDriversRef;

exports.listDrivers = function listDrivers(dcOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(listDriversRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listFinanceEntriesRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListFinanceEntries', inputVars);
}
listFinanceEntriesRef.operationName = 'ListFinanceEntries';
exports.listFinanceEntriesRef = listFinanceEntriesRef;

exports.listFinanceEntries = function listFinanceEntries(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(listFinanceEntriesRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listTripsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListTrips', inputVars);
}
listTripsRef.operationName = 'ListTrips';
exports.listTripsRef = listTripsRef;

exports.listTrips = function listTrips(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(listTripsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listFuelEntriesRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListFuelEntries', inputVars);
}
listFuelEntriesRef.operationName = 'ListFuelEntries';
exports.listFuelEntriesRef = listFuelEntriesRef;

exports.listFuelEntries = function listFuelEntries(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(listFuelEntriesRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listTelemetryAlertsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListTelemetryAlerts', inputVars);
}
listTelemetryAlertsRef.operationName = 'ListTelemetryAlerts';
exports.listTelemetryAlertsRef = listTelemetryAlertsRef;

exports.listTelemetryAlerts = function listTelemetryAlerts(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(listTelemetryAlertsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listPayablesRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListPayables', inputVars);
}
listPayablesRef.operationName = 'ListPayables';
exports.listPayablesRef = listPayablesRef;

exports.listPayables = function listPayables(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(listPayablesRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;
