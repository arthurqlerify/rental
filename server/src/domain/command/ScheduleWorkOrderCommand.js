import WorkOrder from '../entity/WorkOrder.js';
import db from '../../infrastructure/db/index.js';

// A date is a whole day, written YYYY-MM-DD, and must exist in the calendar (2025-02-30 does not).
const isDay = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

// The day a stored date falls on. Older records may hold a full timestamp, and a date that cannot be
// read counts as no date.
const dayOf = (value) => {
  const day = typeof value === 'string' ? value.slice(0, 10) : undefined;
  return isDay(day) ? day : undefined;
};

// The same crew may be written with other upper and lower case, or with spaces at either end.
const sameCrew = (a, b) =>
  typeof a === 'string' && typeof b === 'string' && a.trim().toLowerCase() === b.trim().toLowerCase();

const describeWorkOrder = (workOrder) =>
  `${workOrder.id} (apartment ${workOrder.apartmentId}, ${dayOf(workOrder.startDate)} to ${dayOf(workOrder.endDate)})`;

class ScheduleWorkOrderCommand {
  static async execute({
    id,
    apartmentId,
    startDate,
    endDate,
    crewName,
    assignedToEmail,
    materialsReady,
    nextActorEmail,
  }) {
    const existingWorkOrder = await db.findById('Work Order', id);

    if (!existingWorkOrder) {
      throw new Error(`Work Order with ID ${id} not found.`);
    }

    // A work order is completed once Complete Work Order has recorded its actual end date.
    if (existingWorkOrder.actualEndDate) {
      throw new Error(`Work Order with ID ${id} is already completed and cannot be scheduled again.`);
    }

    if (!isDay(startDate)) {
      throw new Error(`Start date ${startDate} is not a valid date in the form YYYY-MM-DD.`);
    }

    if (!isDay(endDate)) {
      throw new Error(`End date ${endDate} is not a valid date in the form YYYY-MM-DD.`);
    }

    // A work order may start and end on the same day.
    if (endDate < startDate) {
      throw new Error(`End date ${endDate} is before start date ${startDate}.`);
    }

    // A crew works on one work order at a time. Both the start and the end day are working days, so two
    // work orders clash when they share at least one day. A completed work order no longer holds the crew,
    // nor does one without dates, and a work order scheduled again does not clash with itself.
    const clashes = (await db.findAll('Work Order'))
      .filter(
        (other) =>
          other.id !== id &&
          !other.actualEndDate &&
          sameCrew(other.crewName, crewName) &&
          dayOf(other.startDate) &&
          dayOf(other.endDate) &&
          dayOf(other.startDate) <= endDate &&
          startDate <= dayOf(other.endDate)
      )
      .sort((a, b) => (dayOf(a.startDate) < dayOf(b.startDate) ? -1 : 1));

    if (clashes.length > 0) {
      const names = clashes.map(describeWorkOrder);
      const list =
        names.length === 1
          ? `work order ${names[0]}`
          : `work orders ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
      throw new Error(`${String(crewName).trim()} already has ${list} in those days.`);
    }

    // GWT: When the ConstrDept assigns a crew and sets start and end dates,
    // Then Work Order Scheduled is recorded with dates and assigned team.
    // Also including other fields from the requestBody as per OpenAPI.
    const updatedWorkOrderData = {
      ...existingWorkOrder, // Keep existing fields
      apartmentId, // apartmentId is part of the request, so potentially update/set
      startDate,
      endDate,
      crewName,
      assignedToEmail,
      materialsReady,
      nextActorEmail,
    };

    const updatedWorkOrder = await db.update('Work Order', id, updatedWorkOrderData);

    if (!updatedWorkOrder) {
      throw new Error(`Failed to update Work Order with ID ${id}.`);
    }

    // The command should return the updated WorkOrder entity.
    return new WorkOrder(updatedWorkOrder).toJSON();
  }
}

export default ScheduleWorkOrderCommand;
