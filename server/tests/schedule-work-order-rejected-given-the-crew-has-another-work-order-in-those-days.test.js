import path from 'path';
import { fileURLToPath } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import {
  createWorkOrder,
  createScheduledWorkOrder,
  scheduleWorkOrder,
  findWorkOrder
} from './support/workOrderFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(path.resolve(__dirname, 'schedule-work-order-rejected-given-the-crew-has-another-work-order-in-those-days.feature'));

// The refused work order is not scheduled: it still has no dates and no crew.
const expectNotScheduled = async (workOrder) => {
  const saved = await findWorkOrder(workOrder.id);
  expect(saved.startDate).toBeUndefined();
  expect(saved.endDate).toBeUndefined();
  expect(saved.crewName).toBeUndefined();
};

// Each scenario uses its own crew, so the work orders of one scenario do not clash with those of another.
defineFeature(feature, test => {
  test(
    "Given a crew with a work order from 2025-10-05 to 2025-10-10, When the ConstrDept schedules another work order for that crew from 2025-10-08 to 2025-10-12, Then it is refused with a message that names the crew's work order.",
    ({ given, when, then }) => {
      let existing;
      let workOrder;
      let response;

      given('a crew with a work order from 2025-10-05 to 2025-10-10', async () => {
        existing = await createScheduledWorkOrder({ crewName: 'Crew Bravo', startDate: '2025-10-05', endDate: '2025-10-10' });
      });

      when('the ConstrDept schedules another work order for that crew from 2025-10-08 to 2025-10-12', async () => {
        workOrder = await createWorkOrder();
        response = await scheduleWorkOrder(workOrder, { crewName: 'Crew Bravo', startDate: '2025-10-08', endDate: '2025-10-12' });
      });

      then("it is refused with a message that names the crew's work order", async () => {
        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
          `Crew Bravo already has work order ${existing.id} (apartment ${existing.apartmentId}, 2025-10-05 to 2025-10-10) in those days.`
        );
        await expectNotScheduled(workOrder);
      });
    }
  );

  test(
    'Given a crew with a work order ending on 2025-10-10, When the ConstrDept schedules another work order for that crew starting on 2025-10-10, Then it is refused because both work orders have 2025-10-10.',
    ({ given, when, then }) => {
      let existing;
      let workOrder;
      let response;

      given('a crew with a work order ending on 2025-10-10', async () => {
        existing = await createScheduledWorkOrder({ crewName: 'Crew Charlie', startDate: '2025-10-05', endDate: '2025-10-10' });
      });

      when('the ConstrDept schedules another work order for that crew starting on 2025-10-10', async () => {
        workOrder = await createWorkOrder();
        response = await scheduleWorkOrder(workOrder, { crewName: 'Crew Charlie', startDate: '2025-10-10', endDate: '2025-10-10' });
      });

      then('it is refused because both work orders have 2025-10-10', async () => {
        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
          `Crew Charlie already has work order ${existing.id} (apartment ${existing.apartmentId}, 2025-10-05 to 2025-10-10) in those days.`
        );
        await expectNotScheduled(workOrder);
      });
    }
  );

  test(
    'Given a work order for "Crew Delta", When the ConstrDept schedules another work order in those days for " crew DELTA ", Then it is refused because it is the same crew.',
    ({ given, when, then }) => {
      let existing;
      let workOrder;
      let response;

      given('a work order for "Crew Delta"', async () => {
        existing = await createScheduledWorkOrder({ crewName: 'Crew Delta', startDate: '2025-10-05', endDate: '2025-10-10' });
      });

      when('the ConstrDept schedules another work order in those days for " crew DELTA "', async () => {
        workOrder = await createWorkOrder();
        response = await scheduleWorkOrder(workOrder, { crewName: ' crew DELTA ', startDate: '2025-10-01', endDate: '2025-10-05' });
      });

      then('it is refused because it is the same crew', async () => {
        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
          `crew DELTA already has work order ${existing.id} (apartment ${existing.apartmentId}, 2025-10-05 to 2025-10-10) in those days.`
        );
        await expectNotScheduled(workOrder);
      });
    }
  );

  test(
    'Given a crew with two work orders, When the ConstrDept schedules a third work order for that crew in the days of both, Then it is refused with a message that names both work orders.',
    ({ given, when, then }) => {
      let first;
      let second;
      let workOrder;
      let response;

      given('a crew with two work orders', async () => {
        // Created later but starting earlier, so the message lists it first.
        second = await createScheduledWorkOrder({ crewName: 'Crew Echo', startDate: '2025-11-10', endDate: '2025-11-14' });
        first = await createScheduledWorkOrder({ crewName: 'Crew Echo', startDate: '2025-11-03', endDate: '2025-11-07' });
      });

      when('the ConstrDept schedules a third work order for that crew in the days of both', async () => {
        workOrder = await createWorkOrder();
        response = await scheduleWorkOrder(workOrder, { crewName: 'Crew Echo', startDate: '2025-11-06', endDate: '2025-11-11' });
      });

      then('it is refused with a message that names both work orders', async () => {
        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
          `Crew Echo already has work orders ${first.id} (apartment ${first.apartmentId}, 2025-11-03 to 2025-11-07)` +
            ` and ${second.id} (apartment ${second.apartmentId}, 2025-11-10 to 2025-11-14) in those days.`
        );
        await expectNotScheduled(workOrder);
      });
    }
  );
});
