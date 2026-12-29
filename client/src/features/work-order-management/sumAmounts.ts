// Adds up amounts the server sends as text with two decimals ('450.00') and gives the total the same way, for
// formatMoney. It adds whole cents, so 0.10 and 0.20 make 0.30. An amount that is missing or not a number adds
// nothing, as formatMoney shows it as N/A.
export const sumAmounts = (amounts: (string | undefined)[]) => {
  const cents = amounts.reduce((total, amount) => {
    const value = Number(amount);
    return amount?.trim() && Number.isFinite(value) ? total + Math.round(value * 100) : total;
  }, 0);
  return (cents / 100).toFixed(2);
};
