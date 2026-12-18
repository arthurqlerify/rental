import path from 'path';
import { fileURLToPath } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import request from 'supertest';
import app from '../src/bootstrap/app.js';
import {
  createCompletedWorkOrder,
  createEstimatedRenovationCase,
  createOpenWorkOrder,
  createRenovationCaseWithEstimate
} from './support/renovationCostFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(
  path.resolve(__dirname, 'get-renovation-cost-summary-given-renovation-cases-over-and-within-budget.feature')
);

defineFeature(feature, test => {
  let overBudgetCaseIds;
  let emptySummary;
  let response;

  test(
    'Given renovation cases over budget with work still open, over budget with all work finished, within budget, exactly 10% over, without an estimate and without costs, When the PropertyMgr views the rental overview, Then it shows how many renovation cases are over budget.',
    ({ given, when, then }) => {
      given('renovation cases over budget with work still open, over budget with all work finished, within budget, exactly 10% over, without an estimate and without costs', async () => {
        // With no renovation case at all, none is over budget.
        emptySummary = await request(app).get('/api/v1/get-renovation-cost-summary');

        const overWithWorkOpen = await createRenovationCaseWithEstimate({ selectedLevel: 'good', costGood: '1000' });
        await createCompletedWorkOrder(overWithWorkOpen, { labourCost: '1000', materialsCost: '200' });
        await createOpenWorkOrder(overWithWorkOpen);

        const overWithWorkFinished = await createRenovationCaseWithEstimate({ selectedLevel: 'premium', costPremium: '3000' });
        await createCompletedWorkOrder(overWithWorkFinished, { labourCost: '2500', materialsCost: '900' });

        const withinBudget = await createRenovationCaseWithEstimate({ selectedLevel: 'better', costBetter: '2000' });
        await createCompletedWorkOrder(withinBudget, { labourCost: '1800', materialsCost: '300' });

        const exactlyTenPercentOver = await createRenovationCaseWithEstimate({ selectedLevel: 'good', costGood: '1000' });
        await createCompletedWorkOrder(exactlyTenPercentOver, { labourCost: '1000', materialsCost: '100' });

        const withoutEstimate = await createRenovationCaseWithEstimate({ selectedLevel: 'premium', costGood: '1000' });
        await createCompletedWorkOrder(withoutEstimate, { labourCost: '5000', materialsCost: '5000' });

        await createRenovationCaseWithEstimate({ selectedLevel: 'good', costGood: '1000' });
        await createEstimatedRenovationCase({ costGood: '1000' });

        overBudgetCaseIds = [overWithWorkOpen.id, overWithWorkFinished.id];
      });

      when('the PropertyMgr views the rental overview', async () => {
        response = await request(app).get('/api/v1/get-renovation-cost-summary');
      });

      then('it shows how many renovation cases are over budget', async () => {
        expect(emptySummary.statusCode).toBe(200);
        expect(emptySummary.body).toEqual({ overBudgetCasesCount: 0 });

        expect(response.statusCode).toBe(200);
        expect(response.body).toEqual({ overBudgetCasesCount: 2 });

        // The same cases Get All Renovation Cases marks as over budget.
        const renovationCases = await request(app).get('/api/v1/get-all-renovation-cases');
        expect(renovationCases.body.filter((renovationCase) => renovationCase.overBudget).map(({ id }) => id).sort()).toEqual(
          [...overBudgetCaseIds].sort()
        );
      });
    }
  );
});
