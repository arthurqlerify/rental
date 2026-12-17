// Renovation budget rules shared by the renovation case read models and the work order commands.
// Money is handled in whole cents and written out as strings with two decimals ('1200.00'), the same way
// the rent read models write amounts.
import { toCents } from './RentLedger.js';

// A cost of 0 or more with at most two decimals, given as text or a number, in cents. Anything else, such
// as a negative amount, other text, an object or a list, is NaN.
export function toCostCents(value) {
  return typeof value === 'string' || typeof value === 'number' ? toCents(value) : NaN;
}
