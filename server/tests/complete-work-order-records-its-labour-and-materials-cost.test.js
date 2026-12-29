import path from 'path';
import { fileURLToPath } from 'url';
import { loadFeature, defineFeature } from 'jest-cucumber';
import { createScheduledWorkOrder, findWorkOrder, sendCompleteWorkOrder } from './support/workOrderFixtures.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(path.resolve(__dirname, 'complete-work-order-records-its-labour-and-materials-cost.feature'));

defineFeature(feature, test => {
  // The costs sent, as text or a number, and how they are kept.
  const completions = [
    { sent: { labourCost: '900', materialsCost: '300.5' }, kept: { labourCost: '900.00', materialsCost: '300.50' } },
    { sent: { labourCost: 1250.75, materialsCost: 80 }, kept: { labourCost: '1250.75', materialsCost: '80.00' } },
    { sent: { labourCost: '0', materialsCost: 0 }, kept: { labourCost: '0.00', materialsCost: '0.00' } }
  ];
  let workOrders;
  let responses;

  test(
    'Given scheduled work orders, When the ConstrWorker completes each with its labour cost and its materials cost, Then Work Order Completed is recorded with both costs written with two decimals, and a cost of 0 is accepted.',
    ({ given, when, then }) => {
      given('scheduled work orders', async () => {
        workOrders = [];
        for (let crew = 1; crew <= completions.length; crew += 1) {
          workOrders.push(await createScheduledWorkOrder({ crewName: `Crew ${crew}`, startDate: '2025-10-06', endDate: '2025-10-08' }));
        }
      });

      when('the ConstrWorker completes each with its labour cost and its materials cost', async () => {
        responses = [];
        for (const [index, { sent }] of completions.entries()) {
          responses.push(await sendCompleteWorkOrder(workOrders[index], sent));
        }
      });

      then('Work Order Completed is recorded with both costs written with two decimals, and a cost of 0 is accepted', async () => {
        for (const [index, { kept }] of completions.entries()) {
          expect(responses[index].statusCode).toBe(200);
          expect(responses[index].body).toMatchObject({ id: workOrders[index].id, actualEndDate: '2025-10-08', ...kept });

          const stored = await findWorkOrder(workOrders[index].id);
          expect(stored).toMatchObject({ actualEndDate: '2025-10-08', ...kept });
        }
      });
    }
  );
});
