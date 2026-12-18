import path from 'path';
import { fileURLToPath } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import request from 'supertest';
import app from '../src/bootstrap/app.js';
import {
  createCompletedWorkOrder,
  createOpenWorkOrder,
  createRenovationCaseWithEstimate
} from './support/renovationCostFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(
  path.resolve(__dirname, 'renovation-case-over-budget-given-work-orders-cost-more-than-10-percent-over-the-estimate.feature')
);

defineFeature(feature, test => {
  let exactlyTenPercentOver;
  let justOverTenPercent;
  let overWithWorkStillOpen;
  let overAnEstimateOfZero;
  let response;

  test(
    'Given renovation cases whose work orders cost exactly 10% over the estimate and more than 10% over it, When the PropertyMgr views the renovation cases, Then only the cases more than 10% over the estimate are marked as over budget.',
    ({ given, when, then }) => {
      given('renovation cases whose work orders cost exactly 10% over the estimate and more than 10% over it', async () => {
        exactlyTenPercentOver = await createRenovationCaseWithEstimate({ selectedLevel: 'good', costGood: '1000' });
        await createCompletedWorkOrder(exactlyTenPercentOver, { labourCost: '800', materialsCost: '300' });

        justOverTenPercent = await createRenovationCaseWithEstimate({ selectedLevel: 'good', costGood: '1000' });
        await createCompletedWorkOrder(justOverTenPercent, { labourCost: '800', materialsCost: '300.01' });

        // A case is held against its estimate while work is still open; open work adds nothing yet.
        overWithWorkStillOpen = await createRenovationCaseWithEstimate({ selectedLevel: 'better', costBetter: '2000' });
        await createCompletedWorkOrder(overWithWorkStillOpen, { labourCost: '1500', materialsCost: '400' });
        await createCompletedWorkOrder(overWithWorkStillOpen, { labourCost: '300', materialsCost: '100' });
        await createOpenWorkOrder(overWithWorkStillOpen);

        overAnEstimateOfZero = await createRenovationCaseWithEstimate({ selectedLevel: 'good', costGood: '0' });
        await createCompletedWorkOrder(overAnEstimateOfZero, { labourCost: '0', materialsCost: '50' });
      });

      when('the PropertyMgr views the renovation cases', async () => {
        response = await request(app).get('/api/v1/get-all-renovation-cases');
      });

      then('only the cases more than 10% over the estimate are marked as over budget', async () => {
        expect(response.statusCode).toBe(200);
        const shown = (id) => response.body.find((renovationCase) => renovationCase.id === id);

        expect(shown(exactlyTenPercentOver.id)).toMatchObject({
          estimatedCost: '1000.00',
          workOrdersCost: '1100.00',
          costDifference: '100.00',
          overBudget: false
        });
        expect(shown(justOverTenPercent.id)).toMatchObject({
          estimatedCost: '1000.00',
          workOrdersCost: '1100.01',
          costDifference: '100.01',
          overBudget: true
        });
        expect(shown(overWithWorkStillOpen.id)).toMatchObject({
          estimatedCost: '2000.00',
          workOrdersCost: '2300.00',
          costDifference: '300.00',
          overBudget: true
        });
        expect(shown(overAnEstimateOfZero.id)).toMatchObject({
          estimatedCost: '0.00',
          workOrdersCost: '50.00',
          costDifference: '50.00',
          overBudget: true
        });
      });
    }
  );
});
