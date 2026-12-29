import path from 'path';
import { fileURLToPath } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import request from 'supertest';
import app from '../src/bootstrap/app.js';
import db from '../src/infrastructure/db/index.js';
import { sendCompleteWorkOrder } from './support/workOrderFixtures.js';
import {
  createCompletedWorkOrder,
  createOpenWorkOrder,
  createRenovationCaseWithEstimate
} from './support/renovationCostFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(
  path.resolve(__dirname, 'renovation-case-shows-no-cost-given-no-work-order-with-costs-recorded.feature')
);

defineFeature(feature, test => {
  let noWorkOrder;
  let onlyOpenWorkOrders;
  let completedBeforeCosts;
  let response;

  test(
    'Given renovation cases with an estimate but no work order, only work orders not completed yet, or a work order completed before costs were recorded, When the PropertyMgr views the renovation cases, Then they show the estimate but no cost and no difference, and none is marked as over budget.',
    ({ given, when, then }) => {
      given('renovation cases with an estimate but no work order, only work orders not completed yet, or a work order completed before costs were recorded', async () => {
        noWorkOrder = await createRenovationCaseWithEstimate({ selectedLevel: 'good', costGood: '1000' });

        onlyOpenWorkOrders = await createRenovationCaseWithEstimate({ selectedLevel: 'good', costGood: '1000' });
        await createOpenWorkOrder(onlyOpenWorkOrders);
        // A completion report without an actual end date records the costs, but the work order is not completed.
        const reportedWithoutEndDate = await createOpenWorkOrder(onlyOpenWorkOrders);
        const report = await sendCompleteWorkOrder(reportedWithoutEndDate, {
          actualEndDate: undefined,
          labourCost: '5000',
          materialsCost: '5000'
        });
        expect(report.statusCode).toBe(200);
        expect(report.body).toMatchObject({ labourCost: '5000.00', materialsCost: '5000.00' });
        expect(report.body.actualEndDate).toBeUndefined();

        // A work order completed by an older version of the app has an actual end date but no costs.
        completedBeforeCosts = await createRenovationCaseWithEstimate({ selectedLevel: 'good', costGood: '1000' });
        const older = await createCompletedWorkOrder(completedBeforeCosts, { labourCost: '5000', materialsCost: '5000' });
        await db.update('Work Order', older.id, { labourCost: undefined, materialsCost: undefined });
      });

      when('the PropertyMgr views the renovation cases', async () => {
        response = await request(app).get('/api/v1/get-all-renovation-cases');
      });

      then('they show the estimate but no cost and no difference, and none is marked as over budget', async () => {
        expect(response.statusCode).toBe(200);

        for (const { id } of [noWorkOrder, onlyOpenWorkOrders, completedBeforeCosts]) {
          const { estimatedCost, workOrdersCost, costDifference, overBudget } = response.body.find(
            (renovationCase) => renovationCase.id === id
          );
          expect({ id, estimatedCost, workOrdersCost, costDifference, overBudget }).toEqual({
            id,
            estimatedCost: '1000.00',
            workOrdersCost: null,
            costDifference: null,
            overBudget: false
          });
        }
      });
    }
  );
});
