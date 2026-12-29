import path from 'path';
import { fileURLToPath } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import {
  createScheduledWorkOrder,
  completeWorkOrder,
  scheduleWorkOrder,
  findWorkOrder
} from './support/workOrderFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(path.resolve(__dirname, 'schedule-work-order-rejected-given-the-work-order-is-completed.feature'));

defineFeature(feature, test => {
  test(
    'Given a completed work order, When the ConstrDept schedules it again with other dates, Then it is refused and the work order keeps its dates.',
    ({ given, when, then }) => {
      let workOrder;
      let response;

      given('a completed work order', async () => {
        workOrder = await createScheduledWorkOrder({ crewName: 'Crew Lima', startDate: '2025-10-05', endDate: '2025-10-10' });
        await completeWorkOrder(workOrder);
      });

      when('the ConstrDept schedules it again with other dates', async () => {
        response = await scheduleWorkOrder(workOrder, { crewName: 'Crew Lima', startDate: '2025-11-03', endDate: '2025-11-07' });
      });

      then('it is refused and the work order keeps its dates', async () => {
        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
          `Work Order with ID ${workOrder.id} is already completed and cannot be scheduled again.`
        );

        const saved = await findWorkOrder(workOrder.id);
        expect(saved.startDate).toBe('2025-10-05');
        expect(saved.endDate).toBe('2025-10-10');
      });
    }
  );
});
