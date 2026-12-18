import db from '../../infrastructure/db/index.js';
import { formatCents } from '../service/RentLedger.js';
import { toCostCents } from '../service/RenovationBudget.js';

class CompleteWorkOrderCommand {
  static async execute({
    id,
    actualStartDate,
    actualEndDate,
    completionNotes,
    photosUrl,
    varianceNotes,
    labourCost,
    materialsCost,
    nextActorEmail,
  }) {
    const workOrder = await db.findById('Work Order', id);

    if (!workOrder) {
      throw new Error(`Work Order with ID ${id} not found.`);
    }

    // What the work cost, so the renovation case can be held against its estimate. Each cost is 0 or more,
    // with at most two decimals, and is kept with two decimals ('450.00'). Completing a work order again
    // replaces its costs rather than adding to them.
    const labourCents = toCostCents(labourCost);

    if (Number.isNaN(labourCents)) {
      throw new Error('Labour cost must be an amount of 0 or more.');
    }

    const materialsCents = toCostCents(materialsCost);

    if (Number.isNaN(materialsCents)) {
      throw new Error('Materials cost must be an amount of 0 or more.');
    }

    // Update the work order with completion details and new next actor
    const updatedFields = {
      actualStartDate,
      actualEndDate,
      completionNotes,
      photosUrl,
      varianceNotes,
      labourCost: formatCents(labourCents),
      materialsCost: formatCents(materialsCents),
      nextActorEmail, // Update nextActorEmail as it's provided in the completion report
    };

    const updatedWorkOrder = await db.update('Work Order', id, updatedFields);
    return updatedWorkOrder;
  }
}

export default CompleteWorkOrderCommand;
