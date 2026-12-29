import path from 'path';
import { fileURLToPath } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import request from 'supertest';
import app from '../src/bootstrap/app.js';
import db from '../src/infrastructure/db/index.js';
import {
  createCompletedWorkOrder,
  createOpenWorkOrder,
  createRenovationCaseWithEstimate
} from './support/renovationCostFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(
  path.resolve(__dirname, 'get-all-renovation-cases-shows-the-estimate-the-cost-of-its-work-orders-and-the-difference.feature')
);

const ESTIMATES = { costGood: '1200', costBetter: '1800', costPremium: '3000' };

defineFeature(feature, test => {
  let overEstimate;
  let underEstimate;
  let onEstimate;
  let response;

  test(
    'Given renovation cases with a plan selected and work orders completed with their costs, When the PropertyMgr views the renovation cases, Then each case shows the estimate of its selected plan, the total cost of its completed work orders and the difference.',
    ({ given, when, then }) => {
      given('renovation cases with a plan selected and work orders completed with their costs', async () => {
        // The better plan, written as Select Renovation Plan stores it, with two completed work orders, one
        // still open and one completed before costs were recorded.
        overEstimate = await createRenovationCaseWithEstimate({ selectedLevel: ' Better ', ...ESTIMATES });
        await createCompletedWorkOrder(overEstimate, { labourCost: '900', materialsCost: '300' });
        await createCompletedWorkOrder(overEstimate, { labourCost: '500', materialsCost: '250.50' });
        await createOpenWorkOrder(overEstimate);
        const older = await createCompletedWorkOrder(overEstimate, { labourCost: '9999', materialsCost: '9999' });
        await db.update('Work Order', older.id, { labourCost: undefined, materialsCost: undefined });

        underEstimate = await createRenovationCaseWithEstimate({ selectedLevel: 'good', ...ESTIMATES });
        await createCompletedWorkOrder(underEstimate, { labourCost: '700', materialsCost: '200' });

        // An estimate stored with one decimal, met to the cent.
        onEstimate = await createRenovationCaseWithEstimate({ selectedLevel: 'premium', ...ESTIMATES, costPremium: '2500.5' });
        await createCompletedWorkOrder(onEstimate, { labourCost: '2000', materialsCost: '500.50' });
      });

      when('the PropertyMgr views the renovation cases', async () => {
        response = await request(app).get('/api/v1/get-all-renovation-cases');
      });

      then('each case shows the estimate of its selected plan, the total cost of its completed work orders and the difference', async () => {
        expect(response.statusCode).toBe(200);
        const shown = (id) => response.body.find((renovationCase) => renovationCase.id === id);

        expect(shown(overEstimate.id)).toMatchObject({
          ...ESTIMATES,
          selectedLevel: ' Better ',
          estimatedCost: '1800.00',
          workOrdersCost: '1950.50',
          costDifference: '150.50',
          overBudget: false
        });
        expect(shown(underEstimate.id)).toMatchObject({
          estimatedCost: '1200.00',
          workOrdersCost: '900.00',
          costDifference: '-300.00',
          overBudget: false
        });
        expect(shown(onEstimate.id)).toMatchObject({
          estimatedCost: '2500.50',
          workOrdersCost: '2500.50',
          costDifference: '0.00',
          overBudget: false
        });
      });
    }
  );
});
