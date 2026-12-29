import express from 'express';
import ScheduleWorkOrderCommand from '../../../domain/command/ScheduleWorkOrderCommand.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const {
      id,
      apartmentId,
      startDate,
      endDate,
      crewName,
      assignedToEmail,
      materialsReady,
      nextActorEmail,
    } = req.body;

    // The dates are checked by the command; a crew name of only spaces counts as none.
    if (!id || !startDate || !endDate || !crewName || !String(crewName).trim()) {
      return res.status(400).json({ message: 'Missing required fields: id, startDate, endDate and crewName are required.' });
    }

    const result = await ScheduleWorkOrderCommand.execute({
      id,
      apartmentId,
      startDate,
      endDate,
      crewName,
      assignedToEmail,
      materialsReady,
      nextActorEmail,
    });
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default {
  routeBase: '/schedule-work-order',
  router,
};