import path from 'path';
import { fileURLToPath } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import request from 'supertest';
import app from '../src/bootstrap/app.js';
import { createActiveTurnover } from './support/inspectionFixtures.js';
import { createRenovationCaseWithPlan, sendCreateWorkOrder } from './support/workOrderFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(path.resolve(__dirname, 'create-work-order-rejected-given-missing-or-invalid-ids.feature'));

const MISSING = 'Missing required fields: renovationCaseId, turnoverId and apartmentId are required.';
const NOT_TEXT = 'renovationCaseId, turnoverId and apartmentId must be text.';

const allWorkOrders = async () => {
  const response = await request(app).get('/api/v1/get-all-work-orders');
  expect(response.statusCode).toBe(200);
  return response.body;
};

defineFeature(feature, test => {
  test(
    'Given a renovation case with a selected plan, When the ConstrDept creates a work order without a renovation case, a turnover or an apartment, Then each request is refused and no Work Order Created is recorded.',
    ({ given, when, then }) => {
      let renovationCase;
      let workOrdersBefore;
      let responses;

      given('a renovation case with a selected plan', async () => {
        renovationCase = await createRenovationCaseWithPlan(await createActiveTurnover());
        workOrdersBefore = await allWorkOrders();
      });

      when('the ConstrDept creates a work order without a renovation case, a turnover or an apartment', async () => {
        responses = [
          await sendCreateWorkOrder(renovationCase, { renovationCaseId: undefined }),
          await sendCreateWorkOrder(renovationCase, { turnoverId: undefined }),
          await sendCreateWorkOrder(renovationCase, { apartmentId: undefined }),
          await sendCreateWorkOrder(renovationCase, { turnoverId: '' }),
        ];
      });

      then('each request is refused and no Work Order Created is recorded', async () => {
        for (const response of responses) {
          expect(response.statusCode).toBe(400);
          expect(response.body.message).toBe(MISSING);
        }
        expect(await allWorkOrders()).toHaveLength(workOrdersBefore.length);
      });
    }
  );

  test(
    'Given a renovation case with a selected plan, When the ConstrDept creates a work order with a renovation case, turnover or apartment id that is not text, Then each request is refused and no Work Order Created is recorded.',
    ({ given, when, then }) => {
      let renovationCase;
      let workOrdersBefore;
      let responses;

      given('a renovation case with a selected plan', async () => {
        renovationCase = await createRenovationCaseWithPlan(await createActiveTurnover());
        workOrdersBefore = await allWorkOrders();
      });

      when('the ConstrDept creates a work order with a renovation case, turnover or apartment id that is not text', async () => {
        responses = [
          // A query object like this one would match any record in a document store.
          await sendCreateWorkOrder(renovationCase, { renovationCaseId: { $ne: null } }),
          await sendCreateWorkOrder(renovationCase, { turnoverId: [renovationCase.turnoverId] }),
          await sendCreateWorkOrder(renovationCase, { apartmentId: 42 }),
        ];
      });

      then('each request is refused and no Work Order Created is recorded', async () => {
        for (const response of responses) {
          expect(response.statusCode).toBe(400);
          expect(response.body.message).toBe(NOT_TEXT);
        }
        expect(await allWorkOrders()).toHaveLength(workOrdersBefore.length);
      });
    }
  );
});
