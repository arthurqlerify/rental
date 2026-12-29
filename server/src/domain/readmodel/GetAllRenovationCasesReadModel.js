import db from '../../infrastructure/db/index.js';
import { withCosts } from '../service/RenovationBudget.js';

class GetAllRenovationCasesReadModel {
  // Every renovation case, with what its work orders cost against the estimate of its selected plan:
  // estimatedCost, workOrdersCost, costDifference and overBudget (see RenovationBudget).
  static async query() {
    return withCosts(await db.findAll('Renovation Case'), await db.findAll('Work Order'));
  }
}

export default GetAllRenovationCasesReadModel;
