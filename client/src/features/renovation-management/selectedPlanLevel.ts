import { RenovationCase } from "@/lib/validators";

// The levels a renovation plan can be selected at. As on the server, upper and lower case and spaces at
// either end do not matter, and no level or any other value (such as "none") means no plan requiring work.
const PLAN_LEVELS = ["good", "better", "premium"];

// The case's selected plan level in lower case, or undefined while no plan is selected.
export const selectedPlanLevel = (renovationCase: RenovationCase) => {
  const level = renovationCase.selectedLevel?.trim().toLowerCase();
  return level && PLAN_LEVELS.includes(level) ? level : undefined;
};
