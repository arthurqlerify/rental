// Setup shared by the renovation cost scenarios: renovation cases with an estimate and a plan selected, and
// work orders completed for them with their costs.
import request from 'supertest';
import app from '../../src/bootstrap/app.js';
import {
  completeWorkOrder,
  requestRenovationEstimate,
  scheduleWorkOrder,
  selectRenovationPlan,
  sendCreateWorkOrder
} from './workOrderFixtures.js';

let renovationCaseCount = 0;
let workOrderCount = 0;

// Opens a renovation case with the estimates given, as text, for each level. A level left out has no estimate.
export async function createEstimatedRenovationCase(estimates) {
  renovationCaseCount += 1;
  const renovationCase = await requestRenovationEstimate({
    turnoverId: `to-cost-${renovationCaseCount}`,
    apartmentId: `apt-cost-${renovationCaseCount}`
  });

  const response = await request(app)
    .post('/api/v1/provide-renovation-estimate')
    .send({
      id: renovationCase.id,
      leadDaysGood: '5',
      leadDaysBetter: '8',
      leadDaysPremium: '12',
      nextActorEmail: 'pm@rentco.com',
      ...estimates
    });
  expect(response.statusCode).toBe(200);
  return response.body;
}

// Opens a renovation case with the estimates given and selects its plan at the given level.
export async function createRenovationCaseWithEstimate({ selectedLevel, ...estimates }) {
  return selectRenovationPlan(await createEstimatedRenovationCase(estimates), selectedLevel);
}

// Creates a work order for the renovation case and schedules it with a crew of its own.
export async function createOpenWorkOrder(renovationCase) {
  workOrderCount += 1;
  const created = await sendCreateWorkOrder(renovationCase);
  expect(created.statusCode).toBe(200);

  const scheduled = await scheduleWorkOrder(created.body, {
    crewName: `Cost Crew ${workOrderCount}`,
    startDate: '2025-10-06',
    endDate: '2025-10-08'
  });
  expect(scheduled.statusCode).toBe(200);
  return scheduled.body;
}

// Creates, schedules and completes a work order for the renovation case with the labour and materials cost given.
export async function createCompletedWorkOrder(renovationCase, { labourCost, materialsCost }) {
  return completeWorkOrder(await createOpenWorkOrder(renovationCase), { labourCost, materialsCost });
}

export async function findRenovationCase(id) {
  const response = await request(app).get('/api/v1/get-all-renovation-cases');
  expect(response.statusCode).toBe(200);
  return response.body.find((renovationCase) => renovationCase.id === id);
}

// The renovation case's cost fields, as Get All Renovation Cases shows them.
export async function costsOfRenovationCase(id) {
  const { estimatedCost, workOrdersCost, costDifference, overBudget } = await findRenovationCase(id);
  return { estimatedCost, workOrdersCost, costDifference, overBudget };
}
