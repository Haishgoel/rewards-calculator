/**
 * Dynamically generates a realistic mock transaction dataset.
 *
 * Each call returns a freshly randomised set of transactions so the app
 * always works with live-feeling data rather than fixed numbers.
 *
 * @param {Object} options
 * @param {number} [options.txnPerCustomer=6]  - Transactions to generate per customer.
 * @param {string} [options.startMonth]        - ISO month string, default 3 months ago.
 * @returns {Array} Array of transaction objects.
 */

const CUSTOMERS = [
  { customerId: 'C001', customerName: 'Alice Johnson' },
  { customerId: 'C002', customerName: 'Bob Smith'     },
  { customerId: 'C003', customerName: 'Carol White'   },
  { customerId: 'C004', customerName: 'David Lee'     },
  { customerId: 'C005', customerName: 'Emma Davis'    },
];

/**
 * Returns a random integer between min and max (inclusive).
 */
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generates a random ISO date string (YYYY-MM-DD) within the given month.
 * @param {number} year
 * @param {number} month - 0-indexed (0 = January)
 */
function randomDateInMonth(year, month) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const day = randInt(1, daysInMonth);
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Builds the list of 3 consecutive months ending at the current month.
 * @returns {Array<{year: number, month: number}>}
 */
function getThreeMonths() {
  const now = new Date();
  const months = [];
  for (let i = 2; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ year: d.getFullYear(), month: d.getMonth() });
  }
  return months;
}

export function generateTransactions({ txnPerCustomer = 6 } = {}) {
  const months = getThreeMonths();
  const transactions = [];
  let txnCounter = 1;

  CUSTOMERS.forEach(({ customerId, customerName }) => {
    // Distribute txnPerCustomer transactions across the 3 months
    // Give each month at least 1 transaction, spread the rest randomly
    const monthCounts = [1, 1, 1];
    for (let extra = txnPerCustomer - 3; extra > 0; extra--) {
      monthCounts[randInt(0, 2)]++;
    }

    months.forEach(({ year, month }, mIdx) => {
      for (let t = 0; t < monthCounts[mIdx]; t++) {
        // Realistic purchase amounts — mix of low, mid, and high values
        const tier = randInt(1, 3);
        let amount;
        if (tier === 1) amount = randInt(20, 49);    // below $50 — no points
        else if (tier === 2) amount = randInt(50, 100); // $50-$100 — tier-1 points
        else amount = randInt(101, 300);              // above $100 — tier-2 points

        transactions.push({
          transactionId: `T${String(txnCounter).padStart(3, '0')}`,
          customerId,
          customerName,
          date: randomDateInMonth(year, month),
          amount,
        });
        txnCounter++;
      }
    });
  });

  // Sort by date ascending so tables look natural
  transactions.sort((a, b) => a.date.localeCompare(b.date));

  return transactions;
}

export { CUSTOMERS };
