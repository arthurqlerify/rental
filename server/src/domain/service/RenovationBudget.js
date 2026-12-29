// Renovation budget rules shared by the renovation case read models and the work order commands.
// Money is handled in whole cents and written out as strings with two decimals ('1200.00'), the same way
// the rent read models write amounts.
import { formatCents, toCents } from './RentLedger.js';

// The levels a renovation plan can be selected at, each with the field that holds its estimate. Select
// Renovation Plan stores the level as given, so upper and lower case and spaces at either end do not
// matter. No level, or any other value such as 'none' for no renovation, means no plan requiring work.
const ESTIMATE_FIELDS = { good: 'costGood', better: 'costBetter', premium: 'costPremium' };

// A renovation case is over budget when its work orders cost more than its estimate plus this share of it.
export const OVER_BUDGET_MARGIN_PERCENT = 10;

// The case's selected plan level in lower case, or undefined while no plan requiring work is selected.
export function selectedPlanLevel(renovationCase) {
  const level =
    typeof renovationCase.selectedLevel === 'string' ? renovationCase.selectedLevel.trim().toLowerCase() : undefined;
  return Object.hasOwn(ESTIMATE_FIELDS, level) ? level : undefined;
}

// A cost of 0 or more with at most two decimals, given as text or a number, in cents. Anything else, such
// as a negative amount, other text, an object or a list, is NaN.
export function toCostCents(value) {
  return typeof value === 'string' || typeof value === 'number' ? toCents(value) : NaN;
}

// A work order is completed once Complete Work Order has recorded its actual end date.
const isCompleted = (workOrder) => Boolean(workOrder.actualEndDate);

// The labour and materials cost Complete Work Order recorded, in cents, or undefined when it recorded
// none, as for a work order completed before costs were kept.
function recordedCostCents(workOrder) {
  const costs = [toCostCents(workOrder.labourCost), toCostCents(workOrder.materialsCost)].filter(
    (cents) => !Number.isNaN(cents)
  );
  return costs.length > 0 ? costs.reduce((sum, cents) => sum + cents, 0) : undefined;
}

// What the case's work orders cost against the estimate of its selected plan:
// - estimatedCost: the estimate for the selected level; null without a plan or without an estimate for it.
// - workOrdersCost: the labour and materials cost of its completed work orders; null while none of them has
//   costs recorded. A work order not completed yet adds nothing.
// - costDifference: workOrdersCost minus estimatedCost, so more than 0 is over the estimate; null without both.
// - overBudget: whether workOrdersCost is more than OVER_BUDGET_MARGIN_PERCENT over estimatedCost.
function costsOf(renovationCase, workOrders) {
  const level = selectedPlanLevel(renovationCase);
  const estimateCents = level ? toCostCents(renovationCase[ESTIMATE_FIELDS[level]]) : NaN;
  const hasEstimate = !Number.isNaN(estimateCents);

  const costs = workOrders.filter(isCompleted).map(recordedCostCents).filter((cents) => cents !== undefined);
  const hasCosts = costs.length > 0;
  const costCents = costs.reduce((sum, cents) => sum + cents, 0);

  return {
    estimatedCost: hasEstimate ? formatCents(estimateCents) : null,
    workOrdersCost: hasCosts ? formatCents(costCents) : null,
    costDifference: hasEstimate && hasCosts ? formatCents(costCents - estimateCents) : null,
    overBudget: hasEstimate && hasCosts && costCents * 100 > estimateCents * (100 + OVER_BUDGET_MARGIN_PERCENT),
  };
}

// Each renovation case with estimatedCost, workOrdersCost, costDifference and overBudget, worked out from
// the work orders given. They are not stored, so they always follow the case's current plan and estimate.
export function withCosts(renovationCases, workOrders) {
  const workOrdersOfCase = new Map();
  for (const workOrder of workOrders) {
    if (!workOrdersOfCase.has(workOrder.renovationCaseId)) workOrdersOfCase.set(workOrder.renovationCaseId, []);
    workOrdersOfCase.get(workOrder.renovationCaseId).push(workOrder);
  }

  return renovationCases.map((renovationCase) => ({
    ...renovationCase,
    ...costsOf(renovationCase, workOrdersOfCase.get(renovationCase.id) ?? []),
  }));
}
