import { z } from "zod";

// --- Base Schemas ---

export const errorSchema = z.object({
  message: z.string(),
});
export type Error = z.infer<typeof errorSchema>;

export const leaseSchema = z.object({
  id: z.string().min(1, "ID is required"),
  apartmentId: z.string().min(1, "Apartment ID is required"),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Start date must be YYYY-MM-DD").optional(), // Leases created before start dates were recorded have none
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "End date must be YYYY-MM-DD"),
  noticeDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Notice date must be YYYY-MM-DD"),
  currentRent: z.string().regex(/^\d+(\.\d{1,2})?$/, "Current rent must be a valid number string"),
  propertyId: z.string().min(1, "Property ID is required"),
  nextActorEmail: z.string().email("Invalid email format").optional(),
  moveOutConfirmedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "This field must be a valid datetime").optional(),
  turnoverId: z.string().min(1, "Turnover ID is required"),
  tenantName: z.string().min(1, "Tenant name is required"),
});
export type Lease = z.infer<typeof leaseSchema>;

export const turnoverSchema = z.object({
  id: z.string().min(1, "ID is required"),
  leaseId: z.string().min(1, "Lease ID is required"),
  apartmentId: z.string().min(1, "Apartment ID is required"),
  targetReadyDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Target ready date must be YYYY-MM-DD"),
  propertyId: z.string().min(1, "Property ID is required"),
  nextActorEmail: z.string().email("Invalid email format").optional(),
  vacatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "This field must be a valid datetime").optional(),
  keysReturned: z.string().regex(/^(true|false)$/i, "Keys returned must be 'true' or 'false'").optional(),
  notes: z.string().optional(),
  readyToRentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ready to rent date must be YYYY-MM-DD").optional(),
  listingReady: z.string().regex(/^(true|false)$/i, "Listing ready must be 'true' or 'false'").optional(),
  marketingEmail: z.string().email("Invalid email format").optional(),
  finalInspectionPassedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "This field must be a valid datetime").optional(),
  openWorkOrdersCount: z.string().regex(/^\d+$/, "Open work orders count must be a number string").optional(),
  leaseEndDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Lease end date must be YYYY-MM-DD").optional(),
  checklist: z.string().optional(),
});
export type Turnover = z.infer<typeof turnoverSchema>;

export const inspectionSchema = z.object({
  id: z.string().min(1, "ID is required"),
  turnoverId: z.string().min(1, "Turnover ID is required"),
  apartmentId: z.string().min(1, "Apartment ID is required"),
  scheduledAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "This field must be a valid datetime"),
  previousScheduledAt: z.string().optional(), // The time the inspection had before it was last moved
  moveCount: z.number().optional(), // How many times it was moved to another time; not set while never moved
  assignedToEmail: z.string().email("Invalid email format").optional(),
  inspectorName: z.string().min(1, "Inspector name is required"),
  locationNotes: z.string().optional(),
  nextActorEmail: z.string().email("Invalid email format").optional(),
  completedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "This field must be a valid datetime").optional(),
  findingsSummary: z.string().min(1, "Findings summary is required").optional(), // Mark optional due to spec ambiguity in required for POST vs GET
  hasDamages: z.string().regex(/^(true|false)$/i, "Has damages must be 'true' or 'false'").optional(), // Mark optional due to spec ambiguity
  photosUrl: z.string().url("Photos URL must be a valid URL").optional(),
  passedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "This field must be a valid datetime").optional(), // Mark optional due to spec ambiguity
  certificateUrl: z.string().url("Certificate URL must be a valid URL").optional(),
  checklist: z.string().optional(),
  cancelledAt: z.string().optional(), // Set when the inspection is cancelled
  cancellationReason: z.string().optional(),
});
export type Inspection = z.infer<typeof inspectionSchema>;

export const renovationReportSchema = z.object({
  id: z.string().min(1, "ID is required"),
  turnoverId: z.string().min(1, "Turnover ID is required"),
  inspectionId: z.string().min(1, "Inspection ID is required"),
  apartmentId: z.string().min(1, "Apartment ID is required"),
  damageSeverity: z.string().min(1, "Damage severity is required"),
  estimatedRepairCost: z.string().regex(/^\d+(\.\d{1,2})?$/, "Estimated repair cost must be a valid number string"),
  damageSummary: z.string().min(1, "Damage summary is required"),
  nextActorEmail: z.string().email("Invalid email format").optional(),
});
export type RenovationReport = z.infer<typeof renovationReportSchema>;

export const renovationCaseSchema = z.object({
  id: z.string().min(1, "ID is required"),
  turnoverId: z.string().min(1, "Turnover ID is required"),
  apartmentId: z.string().min(1, "Apartment ID is required"),
  requestedLevels: z.string().optional(),
  scopeNotes: z.string().optional(),
  targetReadyDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Target ready date must be YYYY-MM-DD").optional(),
  nextActorEmail: z.string().email("Invalid email format").optional(),
  costGood: z.string().regex(/^\d+(\.\d{1,2})?$/, "Cost good must be a valid number string").optional(),
  costBetter: z.string().regex(/^\d+(\.\d{1,2})?$/, "Cost better must be a valid number string").optional(),
  costPremium: z.string().regex(/^\d+(\.\d{1,2})?$/, "Cost premium must be a valid number string").optional(),
  leadDaysGood: z.string().regex(/^\d+$/, "Lead days good must be a number string").optional(),
  leadDaysBetter: z.string().regex(/^\d+$/, "Lead days better must be a number string").optional(),
  leadDaysPremium: z.string().regex(/^\d+$/, "Lead days premium must be a number string").optional(),
  selectedLevel: z.string().optional(),
  budgetApproved: z.string().regex(/^(true|false)$/i, "Budget approved must be 'true' or 'false'").optional(),
  expectedCompletionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected completion date must be YYYY-MM-DD").optional(),
  currentRent: z.string().regex(/^\d+(\.\d{1,2})?$/, "Current rent must be a valid number string").optional(),
  projectedRent: z.string().regex(/^\d+(\.\d{1,2})?$/, "Projected rent must be a valid number string").optional(),
  decisionReason: z.string().optional(),
  // Worked out by the server from the work orders: amounts with two decimals, null when not known.
  estimatedCost: z.string().nullable().optional(),
  workOrdersCost: z.string().nullable().optional(),
  costDifference: z.string().nullable().optional(),
  overBudget: z.boolean().optional(),
});
export type RenovationCase = z.infer<typeof renovationCaseSchema>;

export const workOrderSchema = z.object({
  id: z.string().min(1, "ID is required"),
  renovationCaseId: z.string().min(1, "Renovation Case ID is required"),
  turnoverId: z.string().min(1, "Turnover ID is required"),
  apartmentId: z.string().min(1, "Apartment ID is required"),
  scopeSummary: z.string().min(1, "Scope summary is required"),
  accessDetails: z.string().optional(),
  materialsList: z.string().min(1, "Materials list is required"),
  nextActorEmail: z.string().email("Invalid email format").optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Start date must be YYYY-MM-DD").optional(), // Made optional due to ambiguity in spec between creation and update
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "End date must be YYYY-MM-DD").optional(), // Made optional due to ambiguity in spec between creation and update
  crewName: z.string().min(1, "Crew name is required").optional(), // Made optional due to ambiguity
  assignedToEmail: z.string().email("Invalid email format").optional(), // Made optional due to ambiguity
  materialsReady: z.string().regex(/^(true|false)$/i, "Materials ready must be 'true' or 'false'").optional(),
  actualStartDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Actual start date must be YYYY-MM-DD").optional(),
  actualEndDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Actual end date must be YYYY-MM-DD").optional(),
  completionNotes: z.string().optional(),
  photosUrl: z.string().url("Photos URL must be a valid URL").optional(),
  varianceNotes: z.string().optional(),
  labourCost: z.string().optional(), // Recorded when the work order is completed
  materialsCost: z.string().optional(),
});
export type WorkOrder = z.infer<typeof workOrderSchema>;

export const apartmentSchema = z.object({
  id: z.string().min(1, "ID is required"),
  propertyId: z.string().min(1, "Property ID is required"),
  unitNumber: z.string().min(1, "Unit number is required"),
  floorAreaSqm: z.string().regex(/^\d+(\.\d{1,2})?$/, "Floor area must be a valid number string"),
  bedrooms: z.string().regex(/^\d+$/, "Bedrooms must be a number string"),
  status: z.string().min(1, "Status is required"),
  emptySince: z.string().nullable().optional(), // When it last became empty; null while it has a tenant
  daysEmpty: z.number().nullable().optional(), // Whole days it has been empty, from the server; null while it has a tenant
  note: z.string().nullable().optional(), // What the next person should know about it; null once cleared
  noteUpdatedAt: z.string().nullable().optional(), // When the note was last saved; null once cleared
});
export type Apartment = z.infer<typeof apartmentSchema>;

export const propertySchema = z.object({
  id: z.string().min(1, "ID is required"),
  name: z.string().min(1, "Name is required"),
  address: z.string().min(1, "Address is required"),
  managerName: z.string().min(1, "Manager name is required"),
  managerEmail: z.string().email("Invalid email format"),
  unitsCount: z.string().regex(/^\d+$/, "Units count must be a number string"),
});
export type Property = z.infer<typeof propertySchema>;

// --- Rent ---
// Amounts come from the server as strings with two decimals ('1450.00').

export const rentPaymentMethods = ["Bank transfer", "Card", "Cash"] as const;

export const rentChargeSchema = z.object({
  id: z.string().min(1, "ID is required"),
  leaseId: z.string().min(1, "Lease ID is required"),
  propertyId: z.string().optional(),
  apartmentId: z.string().optional(),
  tenantName: z.string().optional(),
  month: z.string().regex(/^\d{4}-\d{2}$/, "Month must be YYYY-MM"),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Due date must be YYYY-MM-DD"),
  amount: z.string(),
  daysCharged: z.number().optional(),
  daysInMonth: z.number().optional(),
  issuedAt: z.string().optional(),
  waivedAt: z.string().nullish(),
  waiverReason: z.string().nullish(),
  // Worked out by the server when the charges are read
  amountPaid: z.string(),
  outstanding: z.string(),
  status: z.enum(["Unpaid", "Partly paid", "Paid", "Waived"]),
  overdue: z.boolean(),
  overdueFrom: z.string(),
});
export type RentCharge = z.infer<typeof rentChargeSchema>;

export const rentPaymentSchema = z.object({
  id: z.string().min(1, "ID is required"),
  leaseId: z.string().min(1, "Lease ID is required"),
  propertyId: z.string().optional(),
  apartmentId: z.string().optional(),
  tenantName: z.string().optional(),
  amount: z.string(),
  paidOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date paid must be YYYY-MM-DD"),
  method: z.enum(rentPaymentMethods),
  recordedAt: z.string().optional(),
});
export type RentPayment = z.infer<typeof rentPaymentSchema>;

export const leaseBalanceSchema = z.object({
  leaseId: z.string().min(1, "Lease ID is required"),
  tenantName: z.string().optional(),
  propertyId: z.string().optional(),
  apartmentId: z.string().optional(),
  owed: z.string(),
  overdue: z.string(),
  credit: z.string(),
  status: z.enum(["Overdue", "Owing", "In credit", "Paid up"]),
});
export type LeaseBalance = z.infer<typeof leaseBalanceSchema>;

export const rentSummarySchema = z.object({
  asOf: z.string(),
  totalOutstanding: z.string(),
  totalOverdue: z.string(),
  overdueLeasesCount: z.number(),
});
export type RentSummary = z.infer<typeof rentSummarySchema>;

export const renovationCostSummarySchema = z.object({
  overBudgetCasesCount: z.number(),
});
export type RenovationCostSummary = z.infer<typeof renovationCostSummarySchema>;

export const issueMonthlyRentChargesResultSchema = z.object({
  month: z.string(),
  charged: z.array(rentChargeSchema.pick({ id: true, leaseId: true, month: true, amount: true })),
  skipped: z.array(z.object({ leaseId: z.string(), tenantName: z.string().optional(), reason: z.string() })),
});
export type IssueMonthlyRentChargesResult = z.infer<typeof issueMonthlyRentChargesResultSchema>;

// --- Request Schemas ---

export const scheduleLeaseEndRequestSchema = leaseSchema.pick({
  id: true,
  apartmentId: true,
  endDate: true,
  noticeDate: true,
  currentRent: true,
}).extend({
  nextActorEmail: z.string().email("Invalid email format").optional(), // Explicitly allow optional for request if not explicitly required
});
export type ScheduleLeaseEndRequest = z.infer<typeof scheduleLeaseEndRequestSchema>;

export const createTurnoverRequestSchema = turnoverSchema.pick({
  leaseId: true,
  apartmentId: true,
  targetReadyDate: true,
  propertyId: true,
}).extend({
  nextActorEmail: z.string().email("Invalid email format").optional(),
});
export type CreateTurnoverRequest = z.infer<typeof createTurnoverRequestSchema>;

export const createLeaseRequestSchema = leaseSchema.pick({
  apartmentId: true,
  currentRent: true,
  tenantName: true,
  nextActorEmail: true,
  endDate: true,
}).extend({
  nextActorEmail: z.string().email("Invalid email format").optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Start date must be YYYY-MM-DD"),
}).refine((data) => data.endDate > data.startDate, {
  message: "End date must come after the start date",
  path: ["endDate"],
});
export type CreateLeaseRequest = z.infer<typeof createLeaseRequestSchema>;

export const scheduleInspectionRequestSchema = inspectionSchema.pick({
  turnoverId: true,
  apartmentId: true,
  scheduledAt: true,
}).extend({
  assignedToEmail: z.string().email("Invalid email format").optional(),
  locationNotes: z.string().optional(),
  nextActorEmail: z.string().email("Invalid email format").optional(),
});
export type ScheduleInspectionRequest = z.infer<typeof scheduleInspectionRequestSchema>;

// An inspection can be moved to another time at most this many times; the server refuses a further move.
export const MAX_INSPECTION_MOVES = 3;

// Moves an inspection to another time, gives it to another inspector, or both.
export const rescheduleInspectionRequestSchema = inspectionSchema.pick({
  id: true,
  scheduledAt: true,
}).extend({
  // Left empty, the inspection keeps its inspector
  assignedToEmail: z.string().email("Invalid email format").or(z.literal("")),
});
export type RescheduleInspectionRequest = z.infer<typeof rescheduleInspectionRequestSchema>;

export const cancelInspectionRequestSchema = z.object({
  id: z.string().min(1, "Inspection is required"),
  reason: z.string().trim().min(1, "A reason is required"),
});
export type CancelInspectionRequest = z.infer<typeof cancelInspectionRequestSchema>;

export const markLeaseEndedRequestSchema = leaseSchema.pick({
  id: true,
  apartmentId: true,
  endDate: true,
  moveOutConfirmedAt: true,
  turnoverId: true,
}).extend({
  nextActorEmail: z.string().email("Invalid email format").optional(),
});
export type MarkLeaseEndedRequest = z.infer<typeof markLeaseEndedRequestSchema>;

export const recordApartmentVacatedRequestSchema = turnoverSchema.pick({
  id: true,
  apartmentId: true,
  vacatedAt: true,
  keysReturned: true,
}).extend({
  notes: z.string().optional(),
  nextActorEmail: z.string().email("Invalid email format").optional(),
});
export type RecordApartmentVacatedRequest = z.infer<typeof recordApartmentVacatedRequestSchema>;

export const completeInspectionRequestSchema = inspectionSchema.pick({
  id: true,
  turnoverId: true,
  apartmentId: true,
  completedAt: true,
  findingsSummary: true,
  hasDamages: true,
  checklist: true,
}).extend({
  photosUrl: z.string().url("Photos URL must be a valid URL").optional(),
  nextActorEmail: z.string().email("Invalid email format").optional(),
});
export type CompleteInspectionRequest = z.infer<typeof completeInspectionRequestSchema>;

export const createRenovationReportRequestSchema = renovationReportSchema.pick({
  turnoverId: true,
  inspectionId: true,
  apartmentId: true,
  damageSeverity: true,
  estimatedRepairCost: true,
  damageSummary: true,
}).extend({
  nextActorEmail: z.string().email("Invalid email format").optional(),
});
export type CreateRenovationReportRequest = z.infer<typeof createRenovationReportRequestSchema>;

export const requestRenovationEstimateRequestSchema = renovationCaseSchema.pick({
  turnoverId: true,
  apartmentId: true,
}).extend({
  requestedLevels: z.string().optional(),
  scopeNotes: z.string().optional(),
  targetReadyDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Target ready date must be YYYY-MM-DD").optional(),
  nextActorEmail: z.string().email("Invalid email format").optional(),
});
export type RequestRenovationEstimateRequest = z.infer<typeof requestRenovationEstimateRequestSchema>;

export const provideRenovationEstimateRequestSchema = renovationCaseSchema.pick({
  id: true,
}).extend({
  costGood: z.string().regex(/^\d+(\.\d{1,2})?$/, "Cost good must be a valid number string").optional(),
  costBetter: z.string().regex(/^\d+(\.\d{1,2})?$/, "Cost better must be a valid number string").optional(),
  costPremium: z.string().regex(/^\d+(\.\d{1,2})?$/, "Cost premium must be a valid number string").optional(),
  leadDaysGood: z.string().regex(/^\d+$/, "Lead days good must be a number string").optional(),
  leadDaysBetter: z.string().regex(/^\d+$/, "Lead days better must be a number string").optional(),
  leadDaysPremium: z.string().regex(/^\d+$/, "Lead days premium must be a number string").optional(),
  nextActorEmail: z.string().email("Invalid email format").optional(),
});
export type ProvideRenovationEstimateRequest = z.infer<typeof provideRenovationEstimateRequestSchema>;

export const selectRenovationPlanRequestSchema = renovationCaseSchema.pick({
  id: true,
  apartmentId: true,
}).extend({
  selectedLevel: z.string().optional(),
  budgetApproved: z.string().regex(/^(true|false)$/i, "Budget approved must be 'true' or 'false'").optional(),
  expectedCompletionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected completion date must be YYYY-MM-DD").optional(),
  projectedRent: z.string().regex(/^\d+(\.\d{1,2})?$/, "Projected rent must be a valid number string").optional(),
  decisionReason: z.string().optional(),
  nextActorEmail: z.string().email("Invalid email format").optional(),
});
export type SelectRenovationPlanRequest = z.infer<typeof selectRenovationPlanRequestSchema>;

export const createWorkOrderRequestSchema = workOrderSchema.pick({
  renovationCaseId: true,
  turnoverId: true,
  apartmentId: true,
  scopeSummary: true,
  materialsList: true,
}).extend({
  accessDetails: z.string().optional(),
  nextActorEmail: z.string().email("Invalid email format").optional(),
});
export type CreateWorkOrderRequest = z.infer<typeof createWorkOrderRequestSchema>;

export const scheduleWorkOrderRequestSchema = workOrderSchema.pick({
  id: true,
  apartmentId: true,
  startDate: true,
  endDate: true,
  crewName: true,
  assignedToEmail: true,
}).extend({
  materialsReady: z.string().regex(/^(true|false)$/i, "Materials ready must be 'true' or 'false'").optional(),
  nextActorEmail: z.string().email("Invalid email format").optional(),
}).refine((data) => !data.startDate || !data.endDate || data.endDate >= data.startDate, {
  message: "End date cannot be before start date",
  path: ["endDate"],
});
export type ScheduleWorkOrderRequest = z.infer<typeof scheduleWorkOrderRequestSchema>;

export const completeWorkOrderRequestSchema = workOrderSchema.pick({
  id: true,
  apartmentId: true,
  actualStartDate: true,
  actualEndDate: true,
  completionNotes: true,
}).extend({
  photosUrl: z.string().url("Photos URL must be a valid URL").optional(),
  varianceNotes: z.string().optional(),
  labourCost: z.string().trim().regex(/^\d+(\.\d{1,2})?$/, "Labour cost must be 0 or more, with at most two decimals"),
  materialsCost: z.string().trim().regex(/^\d+(\.\d{1,2})?$/, "Materials cost must be 0 or more, with at most two decimals"),
  nextActorEmail: z.string().email("Invalid email format").optional(),
});
export type CompleteWorkOrderRequest = z.infer<typeof completeWorkOrderRequestSchema>;

export const passFinalInspectionRequestSchema = inspectionSchema.pick({
  id: true,
  turnoverId: true,
  apartmentId: true,
  passedAt: true,
  inspectorName: true,
}).extend({
  certificateUrl: z.string().url("Certificate URL must be a valid URL").optional(),
  nextActorEmail: z.string().email("Invalid email format").optional(),
});
export type PassFinalInspectionRequest = z.infer<typeof passFinalInspectionRequestSchema>;

export const completeTurnoverRequestSchema = turnoverSchema.pick({
  id: true,
  readyToRentDate: true,
  apartmentId: true,
}).extend({
  listingReady: z.string().regex(/^(true|false)$/i, "Listing ready must be 'true' or 'false'").optional(),
  marketingEmail: z.string().email("Invalid email format").optional(),
  notes: z.string().optional(),
});
export type CompleteTurnoverRequest = z.infer<typeof completeTurnoverRequestSchema>;

export const createPropertyRequestSchema = propertySchema.pick({
  name: true,
  address: true,
  managerName: true,
  managerEmail: true,
  unitsCount: true,
});
export type CreatePropertyRequest = z.infer<typeof createPropertyRequestSchema>;

export const createApartmentRequestSchema = apartmentSchema.pick({
  propertyId: true,
  unitNumber: true,
  floorAreaSqm: true,
  bedrooms: true,
  status: true,
});
export type CreateApartmentRequest = z.infer<typeof createApartmentRequestSchema>;

// The server refuses a longer note, after trimming spaces from both ends.
export const MAX_APARTMENT_NOTE_LENGTH = 500;

// One note per apartment, which replaces the earlier one. An empty note clears it.
export const writeApartmentNoteRequestSchema = z.object({
  apartmentId: z.string().min(1, "Apartment is required"),
  note: z.string().trim().max(MAX_APARTMENT_NOTE_LENGTH, `A note can be at most ${MAX_APARTMENT_NOTE_LENGTH} characters.`),
});
export type WriteApartmentNoteRequest = z.infer<typeof writeApartmentNoteRequestSchema>;

export const issueMonthlyRentChargesRequestSchema = z.object({
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Month must be YYYY-MM"),
});
export type IssueMonthlyRentChargesRequest = z.infer<typeof issueMonthlyRentChargesRequestSchema>;

export const recordRentPaymentRequestSchema = z.object({
  leaseId: z.string().min(1, "Lease is required"),
  amount: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Amount must be a number with at most two decimals")
    .refine((value) => Number(value) > 0, "Amount must be more than 0"),
  paidOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date paid must be YYYY-MM-DD"),
  method: z.enum(rentPaymentMethods, { errorMap: () => ({ message: "Choose bank transfer, card or cash" }) }),
});
export type RecordRentPaymentRequest = z.infer<typeof recordRentPaymentRequestSchema>;

export const waiveRentChargeRequestSchema = z.object({
  id: z.string().min(1, "Charge is required"),
  reason: z.string().trim().min(1, "A reason is required"),
});
export type WaiveRentChargeRequest = z.infer<typeof waiveRentChargeRequestSchema>;
