import path from 'path';
import { fileURLToPath } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import { findWorkOrder, sendCompleteWorkOrder } from './support/workOrderFixtures.js';
import {
  costsOfRenovationCase,
  createCompletedWorkOrder,
  createRenovationCaseWithEstimate
} from './support/renovationCostFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(path.resolve(__dirname, 'complete-work-order-again-replaces-its-costs.feature'));

defineFeature(feature, test => {
  let renovationCase;
  let workOrder;
  let response;

  test(
    'Given a work order completed with its costs, When the ConstrWorker completes it again with other costs, Then the new costs replace the old ones and its renovation case counts them once.',
    ({ given, when, then }) => {
      given('a work order completed with its costs', async () => {
        renovationCase = await createRenovationCaseWithEstimate({ selectedLevel: 'good', costGood: '1000' });
        workOrder = await createCompletedWorkOrder(renovationCase, { labourCost: '900', materialsCost: '250' });
        expect(await costsOfRenovationCase(renovationCase.id)).toEqual({
          estimatedCost: '1000.00',
          workOrdersCost: '1150.00',
          costDifference: '150.00',
          overBudget: true
        });
      });

      when('the ConstrWorker completes it again with other costs', async () => {
        response = await sendCompleteWorkOrder(workOrder, { labourCost: '700', materialsCost: '250' });
      });

      then('the new costs replace the old ones and its renovation case counts them once', async () => {
        expect(response.statusCode).toBe(200);
        expect(await findWorkOrder(workOrder.id)).toMatchObject({ labourCost: '700.00', materialsCost: '250.00' });
        expect(await costsOfRenovationCase(renovationCase.id)).toEqual({
          estimatedCost: '1000.00',
          workOrdersCost: '950.00',
          costDifference: '-50.00',
          overBudget: false
        });
      });
    }
  );
});
