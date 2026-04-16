import { calculatePoints, aggregateRewards, getSortedMonths } from '../rewardsCalculator';

// ─────────────────────────────────────────────────────────────────────────────
// calculatePoints
// ─────────────────────────────────────────────────────────────────────────────

describe('calculatePoints', () => {

  // ── Spec example ────────────────────────────────────────────────────────────
  test('$120 → 2×$20 + 1×$50 = 90 pts  (spec example)', () => {
    // Tier 2: (120 - 100) × 2 = 40
    // Tier 1: (100 - 50)  × 1 = 50
    // Total: 90
    expect(calculatePoints(120)).toBe(90);
  });

  // ── Tier 2 only ─────────────────────────────────────────────────────────────
  test('$101 → 2×1 + 1×50 = 52 pts  (just over $100)', () => {
    expect(calculatePoints(101)).toBe(52);
  });

  test('$200 → 2×100 + 1×50 = 250 pts', () => {
    expect(calculatePoints(200)).toBe(250);
  });

  test('$150 → 2×50 + 1×50 = 150 pts', () => {
    expect(calculatePoints(150)).toBe(150);
  });

  // ── Tier 1 only (between $50 and $100) ──────────────────────────────────────
  test('$75 → 1×25 = 25 pts  (spec example)', () => {
    // Tier 1: (75 - 50) × 1 = 25
    expect(calculatePoints(75)).toBe(25);
  });

  test('$51 → 1 pt  (one dollar above $50)', () => {
    expect(calculatePoints(51)).toBe(1);
  });

  test('$100 → 1×50 = 50 pts  (exactly $100, no tier-2)', () => {
    // dollars = 100 → NOT > 100, so tier2 = 0
    // tier1 = min(100, 100) - 50 = 50
    expect(calculatePoints(100)).toBe(50);
  });

  // ── Zero points ─────────────────────────────────────────────────────────────
  test('$50 → 0 pts  (boundary — $50 earns nothing)', () => {
    // dollars = 50 → NOT > 50, so no points
    expect(calculatePoints(50)).toBe(0);
  });

  test('$40 → 0 pts  (spec example)', () => {
    expect(calculatePoints(40)).toBe(0);
  });

  test('$0 → 0 pts', () => {
    expect(calculatePoints(0)).toBe(0);
  });

  test('$1 → 0 pts', () => {
    expect(calculatePoints(1)).toBe(0);
  });

  // ── Decimal amounts — cents must be floored ──────────────────────────────────
  test('$120.99 floors to $120 → 90 pts  (cents ignored)', () => {
    expect(calculatePoints(120.99)).toBe(90);
  });

  test('$100.99 floors to $100 → 50 pts  (just under tier-2 boundary)', () => {
    expect(calculatePoints(100.99)).toBe(50);
  });

  test('$50.99 floors to $50 → 0 pts  (cents do not push into tier-1)', () => {
    expect(calculatePoints(50.99)).toBe(0);
  });

  test('$51.99 floors to $51 → 1 pt', () => {
    expect(calculatePoints(51.99)).toBe(1);
  });

  // ── Large amounts ────────────────────────────────────────────────────────────
  test('$500 → 2×400 + 1×50 = 850 pts', () => {
    expect(calculatePoints(500)).toBe(850);
  });

  test('$10000 → 2×9900 + 1×50 = 19850 pts  (max allowed form value)', () => {
    expect(calculatePoints(10000)).toBe(19850);
  });

});

// ─────────────────────────────────────────────────────────────────────────────
// aggregateRewards
// ─────────────────────────────────────────────────────────────────────────────

describe('aggregateRewards', () => {

  const txns = [
    { customerId: 'C1', customerName: 'Alice', date: '2025-01-10', amount: 120 }, // 90 pts
    { customerId: 'C1', customerName: 'Alice', date: '2025-01-20', amount: 75  }, // 25 pts
    { customerId: 'C1', customerName: 'Alice', date: '2025-02-05', amount: 40  }, //  0 pts
    { customerId: 'C2', customerName: 'Bob',   date: '2025-01-15', amount: 200 }, // 250 pts
  ];

  let summary;
  beforeEach(() => { summary = aggregateRewards(txns); });

  test('creates an entry for each unique customer', () => {
    expect(Object.keys(summary)).toHaveLength(2);
    expect(summary['C1']).toBeDefined();
    expect(summary['C2']).toBeDefined();
  });

  test("Alice's January total = 90 + 25 = 115 pts", () => {
    const janLabel = new Date('2025-01-10').toLocaleString('default', { month: 'short', year: 'numeric' });
    expect(summary['C1'].monthlyPoints[janLabel]).toBe(115);
  });

  test("Alice's February total = 0 pts", () => {
    const febLabel = new Date('2025-02-05').toLocaleString('default', { month: 'short', year: 'numeric' });
    expect(summary['C1'].monthlyPoints[febLabel]).toBe(0);
  });

  test("Alice's overall totalPoints = 115 pts", () => {
    expect(summary['C1'].totalPoints).toBe(115);
  });

  test("Bob's January total = 250 pts", () => {
    const janLabel = new Date('2025-01-15').toLocaleString('default', { month: 'short', year: 'numeric' });
    expect(summary['C2'].monthlyPoints[janLabel]).toBe(250);
    expect(summary['C2'].totalPoints).toBe(250);
  });

  test('returns empty object for empty transactions array', () => {
    expect(aggregateRewards([])).toEqual({});
  });

});

// ─────────────────────────────────────────────────────────────────────────────
// getSortedMonths
// ─────────────────────────────────────────────────────────────────────────────

describe('getSortedMonths', () => {

  test('returns months in chronological order', () => {
    const txns = [
      { date: '2025-03-01' },
      { date: '2025-01-15' },
      { date: '2025-02-10' },
    ];
    const months = getSortedMonths(txns);
    const jan = new Date('2025-01-15').toLocaleString('default', { month: 'short', year: 'numeric' });
    const feb = new Date('2025-02-10').toLocaleString('default', { month: 'short', year: 'numeric' });
    const mar = new Date('2025-03-01').toLocaleString('default', { month: 'short', year: 'numeric' });
    expect(months).toEqual([jan, feb, mar]);
  });

  test('deduplicates months that appear in multiple transactions', () => {
    const txns = [
      { date: '2025-01-05' },
      { date: '2025-01-20' },
      { date: '2025-02-10' },
    ];
    const months = getSortedMonths(txns);
    expect(months).toHaveLength(2);
  });

  test('returns empty array for empty input', () => {
    expect(getSortedMonths([])).toEqual([]);
  });

});
