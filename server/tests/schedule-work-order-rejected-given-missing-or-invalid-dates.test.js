import path from 'path';
import { fileURLToPath } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import { createWorkOrder, scheduleWorkOrder, findWorkOrder } from './support/workOrderFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(path.resolve(__dirname, 'schedule-work-order-rejected-given-missing-or-invalid-dates.feature'));

const VALID = { crewName: 'Crew Mike', startDate: '2025-10-05', endDate: '2025-10-10' };
const MISSING = 'Missing required fields: id, startDate, endDate and crewName are required.';

defineFeature(feature, test => {
  test(
    'Given a work order without dates, When the ConstrDept schedules it without a start date, an end date or a crew name, Then each request is refused and the work order still has no dates.',
    ({ given, when, then }) => {
      let workOrder;
      let responses;

      given('a work order without dates', async () => {
        workOrder = await createWorkOrder();
      });

      when('the ConstrDept schedules it without a start date, an end date or a crew name', async () => {
        const { startDate, ...withoutStart } = VALID;
        const { endDate, ...withoutEnd } = VALID;
        const { crewName, ...withoutCrew } = VALID;
        responses = [
          await scheduleWorkOrder(workOrder, withoutStart),
          await scheduleWorkOrder(workOrder, withoutEnd),
          await scheduleWorkOrder(workOrder, withoutCrew),
          // A crew name of only spaces names no crew.
          await scheduleWorkOrder(workOrder, { ...VALID, crewName: '   ' })
        ];
      });

      then('each request is refused and the work order still has no dates', async () => {
        for (const response of responses) {
          expect(response.statusCode).toBe(400);
          expect(response.body.message).toBe(MISSING);
        }

        const saved = await findWorkOrder(workOrder.id);
        expect(saved.startDate).toBeUndefined();
        expect(saved.endDate).toBeUndefined();
        expect(saved.crewName).toBeUndefined();
      });
    }
  );

  test(
    'Given a work order without dates, When the ConstrDept schedules it with a date that is not in the calendar or not in the form YYYY-MM-DD, Then each request is refused and the work order still has no dates.',
    ({ given, when, then }) => {
      let workOrder;
      let responses;

      given('a work order without dates', async () => {
        workOrder = await createWorkOrder();
      });

      when('the ConstrDept schedules it with a date that is not in the calendar or not in the form YYYY-MM-DD', async () => {
        responses = [
          [await scheduleWorkOrder(workOrder, { ...VALID, startDate: '2025-02-30' }), 'Start date 2025-02-30 is not a valid date in the form YYYY-MM-DD.'],
          [await scheduleWorkOrder(workOrder, { ...VALID, endDate: '10/10/2025' }), 'End date 10/10/2025 is not a valid date in the form YYYY-MM-DD.'],
          [await scheduleWorkOrder(workOrder, { ...VALID, startDate: '2025-10-05T09:00:00Z' }), 'Start date 2025-10-05T09:00:00Z is not a valid date in the form YYYY-MM-DD.']
        ];
      });

      then('each request is refused and the work order still has no dates', async () => {
        for (const [response, message] of responses) {
          expect(response.statusCode).toBe(400);
          expect(response.body.message).toBe(message);
        }

        const saved = await findWorkOrder(workOrder.id);
        expect(saved.startDate).toBeUndefined();
        expect(saved.endDate).toBeUndefined();
        expect(saved.crewName).toBeUndefined();
      });
    }
  );
});
