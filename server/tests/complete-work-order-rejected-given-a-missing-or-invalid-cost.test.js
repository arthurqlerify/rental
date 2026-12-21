import path from 'path';
import { fileURLToPath } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import { createScheduledWorkOrder, findWorkOrder, sendCompleteWorkOrder } from './support/workOrderFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(path.resolve(__dirname, 'complete-work-order-rejected-given-a-missing-or-invalid-cost.feature'));

const LABOUR = 'Labour cost must be an amount of 0 or more.';
const MATERIALS = 'Materials cost must be an amount of 0 or more.';

defineFeature(feature, test => {
  // Each attempt changes one or both costs of an otherwise good completion report; undefined is not sent.
  const attempts = [
    { costs: { labourCost: undefined }, message: LABOUR },
    { costs: { materialsCost: undefined }, message: MATERIALS },
    { costs: { labourCost: undefined, materialsCost: undefined }, message: LABOUR },
    { costs: { labourCost: '' }, message: LABOUR },
    { costs: { labourCost: '   ' }, message: LABOUR },
    { costs: { labourCost: null }, message: LABOUR },
    { costs: { labourCost: 'abc' }, message: LABOUR },
    { costs: { labourCost: '12.345' }, message: LABOUR },
    { costs: { labourCost: 'Infinity' }, message: LABOUR },
    { costs: { materialsCost: '1,200' }, message: MATERIALS },
    { costs: { materialsCost: '$300' }, message: MATERIALS },
    { costs: { materialsCost: true }, message: MATERIALS },
    // A list or an object is no amount, even when it holds one.
    { costs: { labourCost: ['500'] }, message: LABOUR },
    { costs: { materialsCost: { amount: '500' } }, message: MATERIALS }
  ];
  let workOrder;
  let responses;

  test(
    'Given a scheduled work order, When the ConstrWorker completes it without a cost or with a cost that is not an amount, Then the request is refused and no Work Order Completed is recorded.',
    ({ given, when, then }) => {
      given('a scheduled work order', async () => {
        workOrder = await createScheduledWorkOrder({ crewName: 'Crew Echo', startDate: '2025-10-06', endDate: '2025-10-08' });
      });

      when('the ConstrWorker completes it without a cost or with a cost that is not an amount', async () => {
        responses = [];
        for (const { costs } of attempts) {
          responses.push(await sendCompleteWorkOrder(workOrder, costs));
        }
      });

      then('the request is refused and no Work Order Completed is recorded', async () => {
        for (const [index, { costs, message }] of attempts.entries()) {
          expect({ costs, status: responses[index].statusCode, message: responses[index].body.message }).toEqual({
            costs,
            status: 400,
            message
          });
        }

        const stored = await findWorkOrder(workOrder.id);
        expect(stored.actualEndDate).toBeUndefined();
        expect(stored.labourCost).toBeUndefined();
        expect(stored.materialsCost).toBeUndefined();
      });
    }
  );
});
