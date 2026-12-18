import React from "react";
import { RenovationCase } from "@/lib/validators";
import { DataTable } from "@/components/shared/DataTable";
import { useGetAllRenovationCases } from "@/api/renovationCases";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, FilePlus, DollarSign, CheckSquare, Columns } from "lucide-react";
import { formatMoney } from "@/features/rent-management/formatRent";
import { formatCostDifference } from "./formatCostDifference";

interface RenovationCaseListProps {
  onCreateRenovationReport: (caseItem: RenovationCase) => void;
  onRequestRenovationEstimate: (caseItem: RenovationCase) => void;
  onProvideRenovationEstimate: (caseItem: RenovationCase) => void;
  onSelectRenovationPlan: (caseItem: RenovationCase) => void;
  onCompareOptions: (caseItem: RenovationCase) => void;
}

const renovationCaseColumns = (
  onCreateRenovationReport: (caseItem: RenovationCase) => void,
  onRequestRenovationEstimate: (caseItem: RenovationCase) => void,
  onProvideRenovationEstimate: (caseItem: RenovationCase) => void,
  onSelectRenovationPlan: (caseItem: RenovationCase) => void,
  onCompareOptions: (caseItem: RenovationCase) => void
): any[] => [
  {
    accessorKey: "id",
    header: "ID",
    cell: (row: RenovationCase) => <div className="font-medium">{row.id}</div>,
  },
  {
    accessorKey: "apartmentId",
    header: "Apartment ID",
  },
  {
    accessorKey: "turnoverId",
    header: "Turnover ID",
  },
  {
    accessorKey: "targetReadyDate",
    header: "Target Ready Date",
    cell: (row: RenovationCase) =>
      row.targetReadyDate ? format(new Date(row.targetReadyDate), "PPP") : "N/A",
  },
  {
    accessorKey: "selectedLevel",
    header: "Selected Level",
    cell: (row: RenovationCase) => row.selectedLevel || "N/A",
  },
  {
    accessorKey: "estimatedCost",
    header: "Estimate",
    cell: (row: RenovationCase) => formatMoney(row.estimatedCost ?? undefined),
  },
  {
    accessorKey: "workOrdersCost",
    header: "Actual Cost",
    cell: (row: RenovationCase) =>
      row.workOrdersCost ? formatMoney(row.workOrdersCost) : <span className="whitespace-nowrap text-muted-foreground">No costs yet</span>,
  },
  {
    accessorKey: "costDifference",
    header: "Difference",
    cell: (row: RenovationCase) =>
      row.costDifference && row.estimatedCost ? (
        <div className="space-y-1">
          <div className="whitespace-nowrap">{formatCostDifference(row.costDifference, row.estimatedCost)}</div>
          {row.overBudget && <Badge variant="destructive">Over budget</Badge>}
        </div>
      ) : (
        "N/A"
      ),
  },
  {
    accessorKey: "projectedRent",
    header: "Projected Rent",
    cell: (row: RenovationCase) => (row.projectedRent ? `$${row.projectedRent}` : "N/A"),
  },
  {
    accessorKey: "actions",
    header: "Actions",
    cell: (row: RenovationCase) => (
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onCreateRenovationReport(row)}
        >
          <FilePlus className="mr-2 h-4 w-4" /> Create Report
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onRequestRenovationEstimate(row)}
          disabled={!!row.costGood} // Cannot request if estimate already provided
        >
          <Pencil className="mr-2 h-4 w-4" /> Request Estimate
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onProvideRenovationEstimate(row)}
          disabled={!row.requestedLevels || !!row.selectedLevel} // Can only provide if requested, and not yet selected
        >
          <DollarSign className="mr-2 h-4 w-4" /> Provide Estimate
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onSelectRenovationPlan(row)}
          disabled={!row.costGood || !!row.selectedLevel} // Can only select if estimates provided and not already selected
        >
          <CheckSquare className="mr-2 h-4 w-4" /> Select Plan
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onCompareOptions(row)}
          disabled={
            ![row.costGood, row.costBetter, row.costPremium, row.leadDaysGood, row.leadDaysBetter, row.leadDaysPremium].some(Boolean)
          } // Can compare once any cost or lead time is provided
        >
          <Columns className="mr-2 h-4 w-4" /> Compare Options
        </Button>
      </div>
    ),
  },
];

export const RenovationCaseList = ({
  onCreateRenovationReport,
  onRequestRenovationEstimate,
  onProvideRenovationEstimate,
  onSelectRenovationPlan,
  onCompareOptions,
}: RenovationCaseListProps) => {
  const { data: renovationCases, isLoading, isError, error } = useGetAllRenovationCases();

  const columns = React.useMemo(
    () =>
      renovationCaseColumns(
        onCreateRenovationReport,
        onRequestRenovationEstimate,
        onProvideRenovationEstimate,
        onSelectRenovationPlan,
        onCompareOptions
      ),
    [onCreateRenovationReport, onRequestRenovationEstimate, onProvideRenovationEstimate, onSelectRenovationPlan, onCompareOptions]
  );

  return (
    <DataTable
      columns={columns}
      data={renovationCases}
      isLoading={isLoading}
      isError={isError}
      error={error}
      emptyMessage="No renovation cases found."
    />
  );
};
