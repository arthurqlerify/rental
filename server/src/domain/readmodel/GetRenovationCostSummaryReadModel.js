import db from '../../infrastructure/db/index.js';
import { withCosts } from '../service/RenovationBudget.js';

class GetRenovationCostSummaryReadModel {
  // How many renovation cases are over budget, counting every case, also those whose work is finished.
  static async query() {
    const renovationCases = withCosts(await db.findAll('Renovation Case'), await db.findAll('Work Order'));

    return {
      overBudgetCasesCount: renovationCases.filter((renovationCase) => renovationCase.overBudget).length,
    };
  }
}

export default GetRenovationCostSummaryReadModel;
