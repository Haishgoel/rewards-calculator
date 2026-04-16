import { generateTransactions } from '../data/generateTransactions';

/**
 * Generate the dataset ONCE at module-load time so it stays stable across
 * every poll, retry, and re-render. Without this, each successful fetch call
 * would produce a completely different random dataset, making the UI flicker
 * and wiping out any sense of continuity.
 *
 * Manually-added transactions are kept in App.js local state and merged on
 * top of this stable base, so they are never lost between polls.
 */
const STABLE_TRANSACTIONS = generateTransactions({ txnPerCustomer: 6 });

/**
 * Realistic failure scenarios the fake API can throw.
 * Rotated randomly so the error banner shows varied messages.
 */
const FAILURE_SCENARIOS = [
  'Network request failed — connection timed out.',
  '503 Service Unavailable — server is temporarily down.',
  '500 Internal Server Error — unexpected server failure.',
  'Response validation failed — malformed payload received.',
];

/**
 * Probability (0–1) that any individual call fails.
 * Set to 0.25 so failures occur ~1 in 4 calls, demonstrating
 * automatic detection and recovery without requiring a manual toggle.
 */
const FAILURE_RATE = 0.25;

/**
 * Simulates an async REST API call that fetches transaction records.
 *
 * Behaviour:
 *  - Adds realistic variable network latency (600–1500 ms)
 *  - Randomly throws an error FAILURE_RATE % of the time
 *  - On success, returns STABLE_TRANSACTIONS (same data every call)
 *
 * @returns {Promise<Array>} Resolves with transaction objects.
 */
export async function fetchTransactions() {
  // Simulate variable network latency
  const latency = 600 + Math.random() * 900;
  await new Promise((resolve) => setTimeout(resolve, latency));

  // Automatically throw a realistic error ~25 % of the time
  if (Math.random() < FAILURE_RATE) {
    const msg = FAILURE_SCENARIOS[Math.floor(Math.random() * FAILURE_SCENARIOS.length)];
    throw new Error(msg);
  }

  // Return the stable dataset — same data every call, no reshuffling
  return STABLE_TRANSACTIONS;
}
