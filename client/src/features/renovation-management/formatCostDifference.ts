import { formatMoney } from "@/features/rent-management/formatRent";

// What a renovation case's work orders cost against its estimate, from the amounts the server sends
// ('150.50', '1800.00'): "+$150.50 (+8.4%)" over the estimate, "-$80.00 (-6.7%)" under it, "$0.00 (0.0%)" on it.
// The share of the estimate is left out when the estimate is 0. It is worked out in whole cents, so 150.50 of
// 1000.00 reads 15.1% and not 15.0%.
export const formatCostDifference = (difference: string, estimate: string) => {
  const differenceCents = Math.round(Number(difference) * 100);
  const estimateCents = Math.round(Number(estimate) * 100);
  const sign = differenceCents > 0 ? "+" : differenceCents < 0 ? "-" : "";
  const money = `${sign}${formatMoney((Math.abs(differenceCents) / 100).toFixed(2))}`;
  if (!(estimateCents > 0)) return money;
  const percent = Math.round((Math.abs(differenceCents) * 1000) / estimateCents) / 10;
  return `${money} (${sign}${percent.toFixed(1)}%)`;
};
