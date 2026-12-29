import path from 'path';
import { fileURLToPath } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import request from 'supertest';
import app from '../src/bootstrap/app.js';
import { selectRenovationPlan } from './support/workOrderFixtures.js';
import {
  createCompletedWorkOrder,
  createEstimatedRenovationCase,
  createRenovationCaseWithEstimate
} from './support/renovationCostFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(
  path.resolve(__dirname, 'renovation-case-shows-no-estimate-given-no-plan-or-no-estimate-for-the-selected-level.feature')
);

defineFeature(feature, test => {
  let noPlan;
  let noRenovation;
  let noEstimateForLevel;
  let estimateNotAnAmount;
  let planDroppedAfterWork;
  let response;

  test(
    'Given renovation cases without a plan, with no renovation chosen, or without an estimate for the selected level, When the PropertyMgr views the renovation cases, Then they show no estimate and no difference, and none is marked as over budget.',
    ({ given, when, then }) => {
      given('renovation cases without a plan, with no renovation chosen, or without an estimate for the selected level', async () => {
        noPlan = await createEstimatedRenovationCase({ costGood: '1000' });
        noRenovation = await createRenovationCaseWithEstimate({ selectedLevel: 'none', costGood: '1000' });

        // Work that costs far more than any estimate given, for a level that has none.
        noEstimateForLevel = await createRenovationCaseWithEstimate({
          selectedLevel: 'premium',
          costGood: '1000',
          costBetter: '1500'
        });
        await createCompletedWorkOrder(noEstimateForLevel, { labourCost: '4000', materialsCost: '1000' });

        // Provide Renovation Estimate keeps an estimate as given, also when it is no amount.
        estimateNotAnAmount = await createRenovationCaseWithEstimate({ selectedLevel: 'good', costGood: 'about 2000' });
        await createCompletedWorkOrder(estimateNotAnAmount, { labourCost: '3000', materialsCost: '0' });

        // Over budget until the plan is changed to no renovation after the work was done.
        planDroppedAfterWork = await createRenovationCaseWithEstimate({ selectedLevel: 'good', costGood: '1000' });
        await createCompletedWorkOrder(planDroppedAfterWork, { labourCost: '2000', materialsCost: '0' });
        await selectRenovationPlan(planDroppedAfterWork, 'none');
      });

      when('the PropertyMgr views the renovation cases', async () => {
        response = await request(app).get('/api/v1/get-all-renovation-cases');
      });

      then('they show no estimate and no difference, and none is marked as over budget', async () => {
        expect(response.statusCode).toBe(200);
        const costsOf = (id) => {
          const { estimatedCost, workOrdersCost, costDifference, overBudget } = response.body.find(
            (renovationCase) => renovationCase.id === id
          );
          return { estimatedCost, workOrdersCost, costDifference, overBudget };
        };
        const noEstimate = (workOrdersCost) => ({ estimatedCost: null, workOrdersCost, costDifference: null, overBudget: false });

        expect(costsOf(noPlan.id)).toEqual(noEstimate(null));
        expect(costsOf(noRenovation.id)).toEqual(noEstimate(null));
        expect(costsOf(noEstimateForLevel.id)).toEqual(noEstimate('5000.00'));
        expect(costsOf(estimateNotAnAmount.id)).toEqual(noEstimate('3000.00'));
        expect(costsOf(planDroppedAfterWork.id)).toEqual(noEstimate('2000.00'));
      });
    }
  );
});
