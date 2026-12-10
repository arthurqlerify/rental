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

const feature = loadFeature(path.resolve(__dirname, 'create-work-order-rejected-given-an-apartment-not-of-the-renovation-case.feature'));

const notItsApartmentMessage = (apartmentId, renovationCase) =>
  `Apartment ${apartmentId} is not the apartment of renovation case ${renovationCase.id}.`;

defineFeature(feature, test => {
  test(
    'Given renovation cases with a selected plan for two turnovers, When the ConstrDept creates a work order for the first renovation case with the apartment of the second, Then the request is refused and no Work Order Created is recorded.',
    ({ given, when, then }) => {
      let first;
      let second;
      let response;

      given('renovation cases with a selected plan for two turnovers', async () => {
        first = await createRenovationCaseWithPlan(await createActiveTurnover());
        second = await createRenovationCaseWithPlan(await createActiveTurnover());
      });

      when('the ConstrDept creates a work order for the first renovation case with the apartment of the second', async () => {
        response = await sendCreateWorkOrder(first, { apartmentId: second.apartmentId });
      });

      then('the request is refused and no Work Order Created is recorded', async () => {
        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(notItsApartmentMessage(second.apartmentId, first));
        expect(await findWorkOrdersOfRenovationCase(first.id)).toHaveLength(0);
      });
    }
  );

  test(
    'Given an older renovation case with a selected plan stored without an apartment, When the ConstrDept creates a work order for it with an apartment, Then the request is refused and no Work Order Created is recorded.',
    ({ given, when, then }) => {
      let turnover;
      let renovationCase;
      let response;

      given('an older renovation case with a selected plan stored without an apartment', async () => {
        turnover = await createActiveTurnover();
        renovationCase = await createRenovationCaseWithPlan(turnover);
        // A case saved before it kept its apartment has none, so it can't be told apart from any other.
        await db.update('Renovation Case', renovationCase.id, { apartmentId: undefined });
      });

      when('the ConstrDept creates a work order for it with an apartment', async () => {
        response = await sendCreateWorkOrder(renovationCase, { apartmentId: turnover.apartmentId });
      });

      then('the request is refused and no Work Order Created is recorded', async () => {
        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(notItsApartmentMessage(turnover.apartmentId, renovationCase));
        expect(await findWorkOrdersOfRenovationCase(renovationCase.id)).toHaveLength(0);
      });
    }
  );
});
