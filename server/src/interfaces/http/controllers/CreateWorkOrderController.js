import express from 'express';
import CreateWorkOrderCommand from '../../../domain/command/CreateWorkOrderCommand.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { renovationCaseId, turnoverId, apartmentId, scopeSummary, accessDetails, materialsList, nextActorEmail } = req.body;
    const ids = [renovationCaseId, turnoverId, apartmentId];

    if (ids.some((value) => !value)) {
      return res.status(400).json({ message: 'Missing required fields: renovationCaseId, turnoverId and apartmentId are required.' });
    }

    // An id that is not text, such as an object, could match another record in the store.
    if (ids.some((value) => typeof value !== 'string')) {
      return res.status(400).json({ message: 'renovationCaseId, turnoverId and apartmentId must be text.' });
    }

    const result = await CreateWorkOrderCommand.execute({
      renovationCaseId,
      turnoverId,
      apartmentId,
      scopeSummary,
      accessDetails,
      materialsList,
      nextActorEmail,
    });
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default {
  routeBase: '/create-work-order',
  router,
};