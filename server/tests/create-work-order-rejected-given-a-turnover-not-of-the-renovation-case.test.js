import path from 'path';
import { fileURLToPath } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import db from '../src/infrastructure/db/index.js';
import { createActiveTurnover } from './support/inspectionFixtures.js';
import {
  createRenovationCaseWithPlan,
  sendCreateWorkOrder,
  findWorkOrdersOfRenovationCase,
} from './support/workOrderFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(path.resolve(__dirname, 'create-work-order-rejected-given-a-turnover-not-of-the-renovation-case.feature'));

const notItsTurnoverMessage = (turnoverId, renovationCase) =>
  `Turnover ${turnoverId} is not the turnover of renovation case ${renovationCase.id}.`;

const createTwoRenovationCasesWithPlan = async () => [
  await createRenovationCaseWithPlan(await createActiveTurnover()),
  await createRenovationCaseWithPlan(await createActiveTurnover()),
];

defineFeature(feature, test => {
  test(
    'Given renovation cases with a selected plan for two turnovers, When the ConstrDept creates a work order for the first renovation case with the turnover of the second, Then the request is refused and no Work Order Created is recorded.',
    ({ given, when, then }) => {
      let first;
      let second;
      let response;

      given('renovation cases with a selected plan for two turnovers', async () => {
        [first, second] = await createTwoRenovationCasesWithPlan();
      });

      when('the ConstrDept creates a work order for the first renovation case with the turnover of the second', async () => {
        response = await sendCreateWorkOrder(first, { turnoverId: second.turnoverId });
      });

      then('the request is refused and no Work Order Created is recorded', async () => {
        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(notItsTurnoverMessage(second.turnoverId, first));
        expect(await findWorkOrdersOfRenovationCase(first.id)).toHaveLength(0);
      });
    }
  );

  test(
    'Given renovation cases with a selected plan for two turnovers, When the ConstrDept creates a work order for the first renovation case with the turnover and the apartment of the second, Then the request is refused for the turnover and no Work Order Created is recorded.',
    ({ given, when, then }) => {
      let first;
      let second;
      let response;

      given('renovation cases with a selected plan for two turnovers', async () => {
        [first, second] = await createTwoRenovationCasesWithPlan();
      });

      when('the ConstrDept creates a work order for the first renovation case with the turnover and the apartment of the second', async () => {
        response = await sendCreateWorkOrder(first, { turnoverId: second.turnoverId, apartmentId: second.apartmentId });
      });

      then('the request is refused for the turnover and no Work Order Created is recorded', async () => {
        // Only the first broken rule is reported, and the turnover is checked before the apartment.
        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(notItsTurnoverMessage(second.turnoverId, first));
        expect(await findWorkOrdersOfRenovationCase(first.id)).toHaveLength(0);
      });
    }
  );

  test(
    'Given an older renovation case with a selected plan stored without a turnover, When the ConstrDept creates a work order for it with a turnover, Then the request is refused and no Work Order Created is recorded.',
    ({ given, when, then }) => {
      let turnover;
      let renovationCase;
      let response;

      given('an older renovation case with a selected plan stored without a turnover', async () => {
        turnover = await createActiveTurnover();
        renovationCase = await createRenovationCaseWithPlan(turnover);
        // A case saved before it kept its turnover has none, so it can't be told apart from any other.
        await db.update('Renovation Case', renovationCase.id, { turnoverId: undefined });
      });

      when('the ConstrDept creates a work order for it with a turnover', async () => {
        response = await sendCreateWorkOrder(renovationCase, { turnoverId: turnover.turnoverId });
      });

      then('the request is refused and no Work Order Created is recorded', async () => {
        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(notItsTurnoverMessage(turnover.turnoverId, renovationCase));
        expect(await findWorkOrdersOfRenovationCase(renovationCase.id)).toHaveLength(0);
      });
    }
  );
});
