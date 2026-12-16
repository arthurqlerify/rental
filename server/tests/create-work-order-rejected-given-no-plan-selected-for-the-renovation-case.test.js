import path from 'path';
import { fileURLToPath } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import { createActiveTurnover } from './support/inspectionFixtures.js';
import {
  requestRenovationEstimate,
  selectRenovationPlan,
  sendCreateWorkOrder,
  findWorkOrdersOfRenovationCase,
} from './support/workOrderFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(path.resolve(__dirname, 'create-work-order-rejected-given-no-plan-selected-for-the-renovation-case.feature'));

const noPlanMessage = (renovationCase) => `Renovation case ${renovationCase.id} has no plan selected yet.`;

defineFeature(feature, test => {
  test(
    'Given a renovation case whose estimate was requested but no plan selected yet, When the ConstrDept creates a work order for it, Then the request is refused and no Work Order Created is recorded.',
    ({ given, when, then }) => {
      let renovationCase;
      let response;

      given('a renovation case whose estimate was requested but no plan selected yet', async () => {
        renovationCase = await requestRenovationEstimate(await createActiveTurnover());
        expect(renovationCase.selectedLevel).toBeUndefined();
      });

      when('the ConstrDept creates a work order for it', async () => {
        response = await sendCreateWorkOrder(renovationCase);
      });

      then('the request is refused and no Work Order Created is recorded', async () => {
        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(noPlanMessage(renovationCase));
        expect(await findWorkOrdersOfRenovationCase(renovationCase.id)).toHaveLength(0);
      });
    }
  );

  test(
    'Given renovation cases whose plan was selected with an empty level, a level of only spaces or the level none, When the ConstrDept creates a work order for each, Then each request is refused and no Work Order Created is recorded.',
    ({ given, when, then }) => {
      let renovationCases;
      let responses;

      given('renovation cases whose plan was selected with an empty level, a level of only spaces or the level none', async () => {
        renovationCases = [];
        // 'none' is how a choice of no renovation would be written; it is not a plan requiring work.
        for (const selectedLevel of ['', '   ', 'none', 'None']) {
          const renovationCase = await requestRenovationEstimate(await createActiveTurnover());
          renovationCases.push(await selectRenovationPlan(renovationCase, selectedLevel));
        }
      });

      when('the ConstrDept creates a work order for each', async () => {
        responses = [];
        for (const renovationCase of renovationCases) {
          responses.push(await sendCreateWorkOrder(renovationCase));
        }
      });

      then('each request is refused and no Work Order Created is recorded', async () => {
        for (const [index, renovationCase] of renovationCases.entries()) {
          expect(responses[index].statusCode).toBe(400);
          expect(responses[index].body.message).toBe(noPlanMessage(renovationCase));
          expect(await findWorkOrdersOfRenovationCase(renovationCase.id)).toHaveLength(0);
        }
      });
    }
  );
});
