import path from 'path';
import { fileURLToPath } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import {
  createWorkOrder,
  createScheduledWorkOrder,
  completeWorkOrder,
  scheduleWorkOrder,
  findWorkOrder
} from './support/workOrderFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(path.resolve(__dirname, 'schedule-work-order-given-the-crew-is-free-in-those-days.feature'));

const expectScheduled = async (response, workOrder, { crewName, startDate, endDate }) => {
  expect(response.statusCode).toBe(200);
  expect(response.body.id).toBe(workOrder.id);
  expect(response.body.crewName).toBe(crewName);
  expect(response.body.startDate).toBe(startDate);
  expect(response.body.endDate).toBe(endDate);

  const saved = await findWorkOrder(workOrder.id);
  expect(saved.crewName).toBe(crewName);
  expect(saved.startDate).toBe(startDate);
  expect(saved.endDate).toBe(endDate);
};

// Each scenario uses its own crew, so the work orders of one scenario do not clash with those of another.
defineFeature(feature, test => {
  test(
    'Given a crew with a work order ending on 2025-10-10, When the ConstrDept schedules a one-day work order for that crew on 2025-10-11, Then Work Order Scheduled is recorded with that day as both start and end date.',
    ({ given, when, then }) => {
      const schedule = { crewName: 'Crew Foxtrot', startDate: '2025-10-11', endDate: '2025-10-11' };
      let workOrder;
      let response;

      given('a crew with a work order ending on 2025-10-10', async () => {
        await createScheduledWorkOrder({ crewName: 'Crew Foxtrot', startDate: '2025-10-05', endDate: '2025-10-10' });
      });

      when('the ConstrDept schedules a one-day work order for that crew on 2025-10-11', async () => {
        workOrder = await createWorkOrder();
        response = await scheduleWorkOrder(workOrder, schedule);
      });

      then('Work Order Scheduled is recorded with that day as both start and end date', async () => {
        await expectScheduled(response, workOrder, schedule);
      });
    }
  );

  test(
    'Given a crew whose work order in those days is completed, When the ConstrDept schedules another work order for that crew in those days, Then Work Order Scheduled is recorded.',
    ({ given, when, then }) => {
      const schedule = { crewName: 'Crew Golf', startDate: '2025-10-08', endDate: '2025-10-12' };
      let workOrder;
      let response;

      given('a crew whose work order in those days is completed', async () => {
        const done = await createScheduledWorkOrder({ crewName: 'Crew Golf', startDate: '2025-10-05', endDate: '2025-10-10' });
        await completeWorkOrder(done);
      });

      when('the ConstrDept schedules another work order for that crew in those days', async () => {
        workOrder = await createWorkOrder();
        response = await scheduleWorkOrder(workOrder, schedule);
      });

      then('Work Order Scheduled is recorded', async () => {
        await expectScheduled(response, workOrder, schedule);
      });
    }
  );

  test(
    'Given another crew with a work order in those days, When the ConstrDept schedules a work order for this crew in those days, Then Work Order Scheduled is recorded.',
    ({ given, when, then }) => {
      const schedule = { crewName: 'Crew India', startDate: '2025-10-05', endDate: '2025-10-10' };
      let workOrder;
      let response;

      given('another crew with a work order in those days', async () => {
        await createScheduledWorkOrder({ crewName: 'Crew Hotel', startDate: '2025-10-05', endDate: '2025-10-10' });
      });

      when('the ConstrDept schedules a work order for this crew in those days', async () => {
        workOrder = await createWorkOrder();
        response = await scheduleWorkOrder(workOrder, schedule);
      });

      then('Work Order Scheduled is recorded', async () => {
        await expectScheduled(response, workOrder, schedule);
      });
    }
  );
});
