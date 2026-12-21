// Setup shared by the work order scenarios: renovation cases with a plan selected, and work orders created,
// scheduled and completed for them.
import request from 'supertest';
import app from '../../src/bootstrap/app.js';

let workOrderCount = 0;

// Requests a renovation estimate for the turnover and apartment, which opens a renovation case without a
// plan. Request Renovation Estimate takes the turnover and apartment ids as given.
export async function requestRenovationEstimate({ turnoverId, apartmentId }) {
  const response = await request(app)
    .post('/api/v1/request-renovation-estimate')
    .send({
      turnoverId,
      apartmentId,
      requestedLevels: 'good,better,premium',
      scopeNotes: 'Paint walls, reseal bath',
      targetReadyDate: '2025-10-31',
      nextActorEmail: 'constr@rentco.com'
    });
  expect(response.statusCode).toBe(200);
  return response.body;
}

// Selects the plan of the renovation case at the given level, stored as given.
export async function selectRenovationPlan(renovationCase, selectedLevel) {
  const response = await request(app)
    .post('/api/v1/select-renovation-plan')
    .send({
      id: renovationCase.id,
      apartmentId: renovationCase.apartmentId,
      selectedLevel,
      budgetApproved: 'true',
      expectedCompletionDate: '2025-10-20',
      projectedRent: '1600',
      decisionReason: 'Best value for the rent',
      nextActorEmail: 'constr@rentco.com'
    });
  expect(response.statusCode).toBe(200);
  expect(response.body.selectedLevel).toBe(selectedLevel);
  return response.body;
}

// Opens a renovation case for the turnover and apartment and selects its plan, so work orders can be
// created for it.
export async function createRenovationCaseWithPlan({ turnoverId, apartmentId, selectedLevel = 'good' }) {
  const renovationCase = await requestRenovationEstimate({ turnoverId, apartmentId });
  return selectRenovationPlan(renovationCase, selectedLevel);
}

// Sends Create Work Order for the renovation case, with its turnover and apartment unless fields say
// otherwise. A field set to undefined is not sent.
export const sendCreateWorkOrder = (renovationCase, fields) =>
  request(app)
    .post('/api/v1/create-work-order')
    .send({
      renovationCaseId: renovationCase.id,
      turnoverId: renovationCase.turnoverId,
      apartmentId: renovationCase.apartmentId,
      scopeSummary: 'Paint walls, reseal bath',
      materialsList: 'Paint, caulk',
      nextActorEmail: 'crew@rentco.com',
      ...fields
    });

// Creates a work order without dates or a crew, for a new renovation case with a plan selected.
export async function createWorkOrder() {
  workOrderCount += 1;
  const renovationCase = await createRenovationCaseWithPlan({
    turnoverId: `to-${workOrderCount}`,
    apartmentId: `apt-${workOrderCount}`
  });
  const response = await sendCreateWorkOrder(renovationCase);
  expect(response.statusCode).toBe(200);
  return response.body;
}

// Sends Schedule Work Order for the work order with the given fields. A field left out is not sent.
export const scheduleWorkOrder = (workOrder, fields) =>
  request(app)
    .post('/api/v1/schedule-work-order')
    .send({
      id: workOrder.id,
      apartmentId: workOrder.apartmentId,
      assignedToEmail: 'lead@rentco.com',
      materialsReady: 'true',
      nextActorEmail: 'crew@rentco.com',
      ...fields
    });

// Creates a work order and schedules it for the crew from startDate to endDate.
export async function createScheduledWorkOrder({ crewName, startDate, endDate }) {
  const workOrder = await createWorkOrder();
  const response = await scheduleWorkOrder(workOrder, { crewName, startDate, endDate });
  expect(response.statusCode).toBe(200);
  return response.body;
}

// Sends Complete Work Order for the work order, done on its scheduled dates with a labour cost of 400 and a
// materials cost of 100 unless fields say otherwise. A field set to undefined is not sent.
export const sendCompleteWorkOrder = (workOrder, fields) =>
  request(app)
    .post('/api/v1/complete-work-order')
    .send({
      id: workOrder.id,
      apartmentId: workOrder.apartmentId,
      actualStartDate: workOrder.startDate,
      actualEndDate: workOrder.endDate,
      completionNotes: 'Done as planned',
      labourCost: '400',
      materialsCost: '100',
      nextActorEmail: 'pm@rentco.com',
      ...fields
    });

// Records the work order as done, with its actual end date and, unless costs say otherwise, the default costs.
export async function completeWorkOrder(workOrder, costs) {
  const response = await sendCompleteWorkOrder(workOrder, costs);
  expect(response.statusCode).toBe(200);
  expect(response.body.actualEndDate).toBe(workOrder.endDate);
  return response.body;
}

export async function findWorkOrder(id) {
  const response = await request(app).get('/api/v1/get-all-work-orders');
  expect(response.statusCode).toBe(200);
  return response.body.find((workOrder) => workOrder.id === id);
}

export async function findWorkOrdersOfRenovationCase(renovationCaseId) {
  const response = await request(app).get('/api/v1/get-all-work-orders');
  expect(response.statusCode).toBe(200);
  return response.body.filter((workOrder) => workOrder.renovationCaseId === renovationCaseId);
}
