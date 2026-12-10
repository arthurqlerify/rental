import { v4 as uuidv4 } from 'uuid';
import WorkOrder from '../entity/WorkOrder.js';
import db from '../../infrastructure/db/index.js';

// The levels a renovation plan can be selected at. Select Renovation Plan stores the level as given, so
// upper and lower case and spaces at either end do not matter. No level, or any other value such as
// 'none' for no renovation, means no plan requiring work has been selected.
const PLAN_LEVELS = ['good', 'better', 'premium'];

const hasSelectedPlan = (renovationCase) =>
  typeof renovationCase.selectedLevel === 'string' &&
  PLAN_LEVELS.includes(renovationCase.selectedLevel.trim().toLowerCase());

class CreateWorkOrderCommand {
  static async execute({ renovationCaseId, turnoverId, apartmentId, scopeSummary, accessDetails, materialsList, nextActorEmail }) {
    // GWT: "Given a renovation plan requiring work has been selected"
    const renovationCase = await db.findById('Renovation Case', renovationCaseId);

    if (!renovationCase) {
      throw new Error(`Renovation case ${renovationCaseId} not found.`);
    }

    // A work order carries out the selected renovation plan. While no plan is selected, or when the PropertyMgr
    // chose no renovation ('none'), there is no planned work to order, so the work order is refused.
    if (!hasSelectedPlan(renovationCase)) {
      throw new Error(`Renovation case ${renovationCaseId} has no plan selected yet.`);
    }

    // The work order is linked to the turnover and apartment of its renovation case. An older case stored
    // without a turnover or an apartment matches none, so a work order cannot be checked against it.
    if (renovationCase.turnoverId !== turnoverId) {
      throw new Error(`Turnover ${turnoverId} is not the turnover of renovation case ${renovationCaseId}.`);
    }

    if (renovationCase.apartmentId !== apartmentId) {
      throw new Error(`Apartment ${apartmentId} is not the apartment of renovation case ${renovationCaseId}.`);
    }

    const workOrder = new WorkOrder({
      id: uuidv4(), // Generate a unique ID for the new Work Order
      renovationCaseId,
      turnoverId,
      apartmentId,
      scopeSummary,
      accessDetails,
      materialsList,
      nextActorEmail,
    });

    await db.insert('Work Order', workOrder.toJSON());
    return workOrder.toJSON();
  }
}

export default CreateWorkOrderCommand;
