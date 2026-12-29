import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import request from 'supertest';
import YAML from 'yamljs';
import app from '../src/bootstrap/app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(path.resolve(__dirname, 'api-docs-describe-the-work-order-costs.feature'));

const controllersPath = path.resolve(__dirname, '../src/interfaces/http/controllers');

const resolve = (docs, ref) => ref.replace('#/', '').split('/').reduce((node, key) => node?.[key], docs);

// Every '#/components/...' reference in the document.
const refsIn = (node) => {
  if (!node || typeof node !== 'object') return [];
  return Object.entries(node).flatMap(([key, value]) => (key === '$ref' ? [value] : refsIn(value)));
};

defineFeature(feature, test => {
  let endpoints;
  let docsPageResponse;
  let docs;

  test(
    'Given the work order and renovation case cost endpoints the API serves, When a developer opens the API docs at /api/docs, Then each is described, with the work order costs, the renovation case budget and how many cases are over budget.',
    ({ given, when, then }) => {
      given('the work order and renovation case cost endpoints the API serves', async () => {
        // Read from the controllers themselves, so an endpoint added later without docs fails here.
        endpoints = [];
        for (const file of fs.readdirSync(controllersPath).filter((f) => /WorkOrder|RenovationCase|RenovationCost/.test(f))) {
          const controller = (await import(pathToFileURL(path.join(controllersPath, file)).href)).default;
          for (const layer of controller.router.stack) {
            for (const method of Object.keys(layer.route.methods)) {
              endpoints.push({ route: controller.routeBase, method });
            }
          }
        }
        expect(endpoints.map((e) => e.route).sort()).toEqual([
          '/complete-work-order',
          '/create-work-order',
          '/get-all-renovation-cases',
          '/get-all-work-orders',
          '/get-renovation-cost-summary',
          '/schedule-work-order',
        ]);
      });

      when('a developer opens the API docs at /api/docs', async () => {
        docsPageResponse = await request(app).get('/api/docs/');
        docs = YAML.load(path.resolve(__dirname, '../src/docs/swagger.yaml'));
      });

      then('each is described, with the work order costs, the renovation case budget and how many cases are over budget', async () => {
        expect(docsPageResponse.statusCode).toBe(200);

        for (const { route, method } of endpoints) {
          const operation = docs.paths[route]?.[method];
          expect({ route, method, documented: Boolean(operation) }).toEqual({ route, method, documented: true });
          expect(typeof operation.description).toBe('string');
          expect(operation.description).not.toMatch(/\.\.\.$/);
          expect(operation.responses['200'].content['application/json'].schema).toBeDefined();
          expect(operation.responses['400']).toBeDefined();

          if (method === 'post') {
            const requestSchema = resolve(docs, operation.requestBody.content['application/json'].schema.$ref);
            for (const field of requestSchema.required) {
              expect(requestSchema.properties[field]).toBeDefined();
            }
          }
        }

        // Completing a work order needs both costs, 0 or more, and the work order keeps them.
        const complete = docs.paths['/complete-work-order'].post;
        const completeRequest = resolve(docs, complete.requestBody.content['application/json'].schema.$ref);
        expect(completeRequest.required).toEqual(expect.arrayContaining(['labourCost', 'materialsCost']));
        expect(complete.description).toMatch(/0 or more, with at most two decimals/);
        expect(complete.description).toMatch(/Labour cost must be an amount of 0 or more\./);
        expect(complete.description).toMatch(/Materials cost must be an amount of 0 or more\./);
        expect(complete.description).toMatch(/replaces its costs/);
        expect(docs.components.schemas.WorkOrder.properties.labourCost.type).toBe('string');
        expect(docs.components.schemas.WorkOrder.properties.materialsCost.type).toBe('string');

        // Each renovation case shows its estimate, the cost of its work orders, the difference and whether it is
        // over budget.
        const renovationCase = docs.components.schemas.RenovationCase.properties;
        for (const field of ['estimatedCost', 'workOrdersCost', 'costDifference']) {
          expect({ field, type: renovationCase[field]?.type, nullable: renovationCase[field]?.nullable }).toEqual({
            field,
            type: 'string',
            nullable: true
          });
        }
        expect(renovationCase.overBudget.type).toBe('boolean');
        expect(docs.paths['/get-all-renovation-cases'].get.description).toMatch(/more than 10% over estimatedCost/);

        // The dashboard's count of renovation cases over budget.
        const summary = resolve(docs, docs.paths['/get-renovation-cost-summary'].get.responses['200'].content['application/json'].schema.$ref);
        expect(summary.properties.overBudgetCasesCount.type).toBe('integer');
        expect(summary.required).toEqual(['overBudgetCasesCount']);

        const unresolved = refsIn(docs).filter((ref) => resolve(docs, ref) === undefined);
        expect(unresolved).toEqual([]);
      });
    }
  );
});
