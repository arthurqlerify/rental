import path from 'path';
import { fileURLToPath } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import { createActiveTurnover } from './support/inspectionFixtures.js';
import {
  createRenovationCaseWithPlan,
  sendCreateWorkOrder,
  findWorkOrdersOfRenovationCase,
} from './support/workOrderFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(path.resolve(__dirname, 'create-work-order-given-a-plan-level-written-in-capitals-or-with-spaces.feature'));

defineFeature(feature, test => {
  test(
    'Given renovation cases whose plans were selected as Good, BETTER and Premium with spaces around it, When the ConstrDept creates a work order for each, Then Work Order Created is recorded for each, linked to its turnover and renovation case.',
    ({ given, when, then }) => {
      let renovationCases;
      let responses;

      given('renovation cases whose plans were selected as Good, BETTER and Premium with spaces around it', async () => {
        renovationCases = [];
        // Select Renovation Plan stores the level as given.
        for (const selectedLevel of ['Good', 'BETTER', '  Premium ']) {
          renovationCases.push(await createRenovationCaseWithPlan({ ...(await createActiveTurnover()), selectedLevel }));
        }
      });

      when('the ConstrDept creates a work order for each', async () => {
        responses = [];
        for (const renovationCase of renovationCases) {
          responses.push(await sendCreateWorkOrder(renovationCase));
        }
      });

      then('Work Order Created is recorded for each, linked to its turnover and renovation case', async () => {
        for (const [index, renovationCase] of renovationCases.entries()) {
          expect(responses[index].statusCode).toBe(200);
          expect(responses[index].body.renovationCaseId).toBe(renovationCase.id);
          expect(responses[index].body.turnoverId).toBe(renovationCase.turnoverId);
          expect(responses[index].body.apartmentId).toBe(renovationCase.apartmentId);

          const saved = await findWorkOrdersOfRenovationCase(renovationCase.id);
          expect(saved).toHaveLength(1);
          expect(saved[0].id).toBe(responses[index].body.id);
        }
      });
    }
  );
});
