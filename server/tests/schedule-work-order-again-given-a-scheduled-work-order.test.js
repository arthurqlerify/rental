import path from 'path';
import { fileURLToPath } from 'url';
import request from 'supertest';
import { loadFeature, defineFeature } from 'jest-cucumber';
import app from '../src/bootstrap/app.js';
import { createScheduledWorkOrder, scheduleWorkOrder, findWorkOrder } from './support/workOrderFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(path.resolve(__dirname, 'schedule-work-order-again-given-a-scheduled-work-order.feature'));

// Each scenario uses its own crew, so the work orders of one scenario do not clash with those of another.
defineFeature(feature, test => {
  test(
    'Given a work order scheduled from 2025-10-05 to 2025-10-10, When the ConstrDept schedules it again from 2025-10-08 to 2025-10-14, Then the work order has the new dates and does not clash with itself.',
    ({ given, when, then }) => {
      let workOrder;
      let response;

      given('a work order scheduled from 2025-10-05 to 2025-10-10', async () => {
        workOrder = await createScheduledWorkOrder({ crewName: 'Crew Juliet', startDate: '2025-10-05', endDate: '2025-10-10' });
      });

      when('the ConstrDept schedules it again from 2025-10-08 to 2025-10-14', async () => {
        response = await scheduleWorkOrder(workOrder, { crewName: 'Crew Juliet', startDate: '2025-10-08', endDate: '2025-10-14' });
      });

      then('the work order has the new dates and does not clash with itself', async () => {
        expect(response.statusCode).toBe(200);
        expect(response.body.id).toBe(workOrder.id);
        expect(response.body.startDate).toBe('2025-10-08');
        expect(response.body.endDate).toBe('2025-10-14');
        expect(response.body.crewName).toBe('Crew Juliet');

        // The same work order is updated, so no second one appears.
        const list = await request(app).get('/api/v1/get-all-work-orders');
        expect(list.statusCode).toBe(200);
        const juliet = list.body.filter((w) => w.crewName === 'Crew Juliet');
        expect(juliet).toHaveLength(1);
        expect(juliet[0].id).toBe(workOrder.id);
        expect(juliet[0].startDate).toBe('2025-10-08');
        expect(juliet[0].endDate).toBe('2025-10-14');
      });
    }
  );

  test(
    'Given a scheduled work order and a later work order of the same crew, When the ConstrDept schedules the first one again in the days of the later one, Then it is refused and the work order keeps its old dates.',
    ({ given, when, then }) => {
      let workOrder;
      let later;
      let response;

      given('a scheduled work order and a later work order of the same crew', async () => {
        workOrder = await createScheduledWorkOrder({ crewName: 'Crew Kilo', startDate: '2025-10-05', endDate: '2025-10-10' });
        later = await createScheduledWorkOrder({ crewName: 'Crew Kilo', startDate: '2025-10-20', endDate: '2025-10-24' });
      });

      when('the ConstrDept schedules the first one again in the days of the later one', async () => {
        response = await scheduleWorkOrder(workOrder, { crewName: 'Crew Kilo', startDate: '2025-10-18', endDate: '2025-10-21' });
      });

      then('it is refused and the work order keeps its old dates', async () => {
        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
          `Crew Kilo already has work order ${later.id} (apartment ${later.apartmentId}, 2025-10-20 to 2025-10-24) in those days.`
        );

        const saved = await findWorkOrder(workOrder.id);
        expect(saved.startDate).toBe('2025-10-05');
        expect(saved.endDate).toBe('2025-10-10');
      });
    }
  );
});
