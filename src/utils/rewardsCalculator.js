/**
 * Calculates reward points for a single transaction amount.
 *
 * Rules:
 *  - 2 points per dollar spent OVER $100
 *  - 1 point per dollar spent BETWEEN $50 and $100 (inclusive of $50, exclusive of $100)
 *  - 0 points for amounts $50 and below
 *
 * Examples:
 *  $120  →  2×20  + 1×50  =  90 pts
 *  $75   →  0     + 1×25  =  25 pts
 *  $40   →  0              =   0 pts
 *
 * @param {number} amount - Purchase amount in USD.
 * @returns {number} Points earned.
 */
export function calculatePoints(amount) {
  // Floor to ignore cents — rewards are based on whole dollars
  const dollars = Math.floor(amount);

  let points = 0;

  // Tier 2: every dollar above $100 earns 2 points
  if (dollars > 100) {
    points += (dollars - 100) * 2;
  }

  // Tier 1: every dollar between $50 and $100 earns 1 point
  if (dollars > 50) {
    const tier1Dollars = Math.min(dollars, 100) - 50;
    points += tier1Dollars * 1;
  }

  return points;
}

/**
 * Aggregates transactions into a summary structure keyed by customerId.
 *
 * Returns an object shaped as:
 * {
 *   [customerId]: {
 *     customerId: string,
 *     customerName: string,
 *     monthlyPoints: { [monthLabel]: number },   // e.g. { 'Jan 2025': 90 }
 *     totalPoints: number,
 *   }
 * }
 *
 * @param {Array} transactions - Raw transaction array from the API.
 * @returns {Object} Aggregated rewards summary per customer.
 */
export function aggregateRewards(transactions) {
  const summary = {};

  transactions.forEach((tx) => {
    const { customerId, customerName, date, amount } = tx;

    // Parse the month label from the ISO date string (YYYY-MM-DD)
    const dateObj = new Date(date);
    const monthLabel = dateObj.toLocaleString('default', {
      month: 'short',
      year: 'numeric',
    }); // e.g. "Jan 2025"

    const points = calculatePoints(amount);

    // Initialise customer entry on first encounter
    if (!summary[customerId]) {
      summary[customerId] = {
        customerId,
        customerName,
        monthlyPoints: {},
        totalPoints: 0,
      };
    }

    const customer = summary[customerId];

    // Accumulate monthly points
    customer.monthlyPoints[monthLabel] =
      (customer.monthlyPoints[monthLabel] || 0) + points;

    // Accumulate total points
    customer.totalPoints += points;
  });

  return summary;
}

/**
 * Derives an ordered list of unique month labels from the transactions,
 * sorted chronologically.
 *
 * @param {Array} transactions
 * @returns {string[]} Sorted array of month labels, e.g. ["Jan 2025", "Feb 2025", "Mar 2025"]
 */
export function getSortedMonths(transactions) {
  const monthSet = new Set();

  transactions.forEach(({ date }) => {
    const d = new Date(date);
    const label = d.toLocaleString('default', { month: 'short', year: 'numeric' });
    monthSet.add(label);
  });

  // Sort by actual date value, not string
  return Array.from(monthSet).sort(
    (a, b) => new Date('01 ' + a) - new Date('01 ' + b),
  );
}
