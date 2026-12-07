// Setup shared by the schedule work order scenarios: work orders created, scheduled and completed.
import request from 'supertest';
import app from '../../src/bootstrap/app.js';

let workOrderCount = 0;

// Creates a work order without dates or a crew.
export async function createWorkOrder() {
  workOrderCount += 1;
  const response = await request(app)
    .post('/api/v1/create-work-order')
    .send({
      renovationCaseId: `reno-${workOrderCount}`,
      turnoverId: `to-${workOrderCount}`,
      apartmentId: `apt-${workOrderCount}`,
      scopeSummary: 'Paint walls, reseal bath',
      materialsList: 'Paint, caulk',
      nextActorEmail: 'crew@rentco.com'
    });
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

// Records the work order as done, with its actual end date.
export async function completeWorkOrder(workOrder) {
  const response = await request(app)
    .post('/api/v1/complete-work-order')
    .send({
      id: workOrder.id,
      apartmentId: workOrder.apartmentId,
      actualStartDate: workOrder.startDate,
      actualEndDate: workOrder.endDate,
      completionNotes: 'Done as planned',
      nextActorEmail: 'pm@rentco.com'
    });
  expect(response.statusCode).toBe(200);
  expect(response.body.actualEndDate).toBe(workOrder.endDate);
}

export async function findWorkOrder(id) {
  const response = await request(app).get('/api/v1/get-all-work-orders');
  expect(response.statusCode).toBe(200);
  return response.body.find((workOrder) => workOrder.id === id);
}
