import path from 'path';
import { fileURLToPath } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import { createWorkOrder, scheduleWorkOrder, findWorkOrder } from './support/workOrderFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(path.resolve(__dirname, 'schedule-work-order-rejected-given-the-end-date-is-before-the-start-date.feature'));

defineFeature(feature, test => {
  test(
    'Given a work order without dates, When the ConstrDept schedules it with an end date before the start date, Then it is refused and the work order still has no dates.',
    ({ given, when, then }) => {
      let workOrder;
      let response;

      given('a work order without dates', async () => {
        workOrder = await createWorkOrder();
        expect(workOrder.startDate).toBeUndefined();
      });

      when('the ConstrDept schedules it with an end date before the start date', async () => {
        response = await scheduleWorkOrder(workOrder, {
          crewName: 'Crew Alpha',
          startDate: '2025-10-10',
          endDate: '2025-10-09'
        });
      });

      then('it is refused and the work order still has no dates', async () => {
        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe('End date 2025-10-09 is before start date 2025-10-10.');

        const saved = await findWorkOrder(workOrder.id);
        expect(saved.startDate).toBeUndefined();
        expect(saved.endDate).toBeUndefined();
        expect(saved.crewName).toBeUndefined();
      });
    }
  );
});
