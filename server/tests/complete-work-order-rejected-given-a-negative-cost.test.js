import path from 'path';
import { fileURLToPath } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import { createScheduledWorkOrder, findWorkOrder, sendCompleteWorkOrder } from './support/workOrderFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(path.resolve(__dirname, 'complete-work-order-rejected-given-a-negative-cost.feature'));

const LABOUR = 'Labour cost must be an amount of 0 or more.';
const MATERIALS = 'Materials cost must be an amount of 0 or more.';

defineFeature(feature, test => {
  // Each attempt changes one or both costs of an otherwise good completion report.
  const attempts = [
    { costs: { labourCost: '-1' }, message: LABOUR },
    { costs: { labourCost: -250 }, message: LABOUR },
    { costs: { materialsCost: '-0.01' }, message: MATERIALS },
    { costs: { materialsCost: -5 }, message: MATERIALS },
    // Only the first broken rule is reported.
    { costs: { labourCost: '-100', materialsCost: '-100' }, message: LABOUR }
  ];
  let workOrder;
  let responses;

  test(
    'Given a scheduled work order, When the ConstrWorker completes it with a negative labour cost or a negative materials cost, Then the request is refused and no Work Order Completed is recorded.',
    ({ given, when, then }) => {
      given('a scheduled work order', async () => {
        workOrder = await createScheduledWorkOrder({ crewName: 'Crew Delta', startDate: '2025-10-06', endDate: '2025-10-08' });
      });

      when('the ConstrWorker completes it with a negative labour cost or a negative materials cost', async () => {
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
