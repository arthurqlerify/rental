import express from 'express';
import GetRenovationCostSummaryReadModel from '../../../domain/readmodel/GetRenovationCostSummaryReadModel.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const summary = await GetRenovationCostSummaryReadModel.query();
    res.status(200).json(summary);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default {
  routeBase: '/get-renovation-cost-summary',
  router,
};
