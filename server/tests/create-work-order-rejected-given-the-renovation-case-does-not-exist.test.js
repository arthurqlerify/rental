import path from 'path';
import { fileURLToPath } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import request from 'supertest';
import app from '../src/bootstrap/app.js';
import { createActiveTurnover } from './support/inspectionFixtures.js';
import { sendCreateWorkOrder, findWorkOrdersOfRenovationCase } from './support/workOrderFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(path.resolve(__dirname, 'create-work-order-rejected-given-the-renovation-case-does-not-exist.feature'));

const MISSING_RENOVATION_CASE_ID = 'renovation-case-that-does-not-exist';

defineFeature(feature, test => {
  test(
    'Given no renovation case exists with the given id, When the ConstrDept creates a work order for that renovation case, Then the request is refused and no Work Order Created is recorded.',
    ({ given, when, then }) => {
      let turnover;
      let response;

      given('no renovation case exists with the given id', async () => {
        turnover = await createActiveTurnover();

        const casesResponse = await request(app).get('/api/v1/get-all-renovation-cases');
        expect(casesResponse.statusCode).toBe(200);
        expect(casesResponse.body.find((c) => c.id === MISSING_RENOVATION_CASE_ID)).toBeUndefined();
      });

      when('the ConstrDept creates a work order for that renovation case', async () => {
        response = await sendCreateWorkOrder({ id: MISSING_RENOVATION_CASE_ID, ...turnover });
      });

      then('the request is refused and no Work Order Created is recorded', async () => {
        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(`Renovation case ${MISSING_RENOVATION_CASE_ID} not found.`);
        expect(await findWorkOrdersOfRenovationCase(MISSING_RENOVATION_CASE_ID)).toHaveLength(0);
      });
    }
  );
});
