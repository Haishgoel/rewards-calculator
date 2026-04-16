/**
 * Mock transaction dataset.
 * Three months of purchase data for 5 customers.
 * Fields: transactionId, customerId, customerName, date (YYYY-MM-DD), amount (USD)
 */
const TRANSACTIONS = [
  // ── Customer C001: Alice Johnson ────────────────────────────────────────────
  { transactionId: 'T001', customerId: 'C001', customerName: 'Alice Johnson',  date: '2025-01-05', amount: 120 },
  { transactionId: 'T002', customerId: 'C001', customerName: 'Alice Johnson',  date: '2025-01-18', amount: 75  },
  { transactionId: 'T003', customerId: 'C001', customerName: 'Alice Johnson',  date: '2025-02-02', amount: 200 },
  { transactionId: 'T004', customerId: 'C001', customerName: 'Alice Johnson',  date: '2025-02-14', amount: 45  },
  { transactionId: 'T005', customerId: 'C001', customerName: 'Alice Johnson',  date: '2025-03-07', amount: 130 },
  { transactionId: 'T006', customerId: 'C001', customerName: 'Alice Johnson',  date: '2025-03-22', amount: 60  },

  // ── Customer C002: Bob Smith ─────────────────────────────────────────────────
  { transactionId: 'T007', customerId: 'C002', customerName: 'Bob Smith',      date: '2025-01-10', amount: 55  },
  { transactionId: 'T008', customerId: 'C002', customerName: 'Bob Smith',      date: '2025-01-25', amount: 150 },
  { transactionId: 'T009', customerId: 'C002', customerName: 'Bob Smith',      date: '2025-02-08', amount: 30  },
  { transactionId: 'T010', customerId: 'C002', customerName: 'Bob Smith',      date: '2025-02-20', amount: 110 },
  { transactionId: 'T011', customerId: 'C002', customerName: 'Bob Smith',      date: '2025-03-03', amount: 90  },
  { transactionId: 'T012', customerId: 'C002', customerName: 'Bob Smith',      date: '2025-03-15', amount: 175 },

  // ── Customer C003: Carol White ───────────────────────────────────────────────
  { transactionId: 'T013', customerId: 'C003', customerName: 'Carol White',    date: '2025-01-08', amount: 40  },
  { transactionId: 'T014', customerId: 'C003', customerName: 'Carol White',    date: '2025-01-30', amount: 95  },
  { transactionId: 'T015', customerId: 'C003', customerName: 'Carol White',    date: '2025-02-05', amount: 250 },
  { transactionId: 'T016', customerId: 'C003', customerName: 'Carol White',    date: '2025-02-28', amount: 80  },
  { transactionId: 'T017', customerId: 'C003', customerName: 'Carol White',    date: '2025-03-11', amount: 115 },
  { transactionId: 'T018', customerId: 'C003', customerName: 'Carol White',    date: '2025-03-28', amount: 35  },

  // ── Customer C004: David Lee ─────────────────────────────────────────────────
  { transactionId: 'T019', customerId: 'C004', customerName: 'David Lee',      date: '2025-01-03', amount: 105 },
  { transactionId: 'T020', customerId: 'C004', customerName: 'David Lee',      date: '2025-01-20', amount: 60  },
  { transactionId: 'T021', customerId: 'C004', customerName: 'David Lee',      date: '2025-02-10', amount: 180 },
  { transactionId: 'T022', customerId: 'C004', customerName: 'David Lee',      date: '2025-02-22', amount: 50  },
  { transactionId: 'T023', customerId: 'C004', customerName: 'David Lee',      date: '2025-03-05', amount: 220 },
  { transactionId: 'T024', customerId: 'C004', customerName: 'David Lee',      date: '2025-03-19', amount: 70  },

  // ── Customer C005: Emma Davis ────────────────────────────────────────────────
  { transactionId: 'T025', customerId: 'C005', customerName: 'Emma Davis',     date: '2025-01-12', amount: 88  },
  { transactionId: 'T026', customerId: 'C005', customerName: 'Emma Davis',     date: '2025-01-27', amount: 145 },
  { transactionId: 'T027', customerId: 'C005', customerName: 'Emma Davis',     date: '2025-02-07', amount: 25  },
  { transactionId: 'T028', customerId: 'C005', customerName: 'Emma Davis',     date: '2025-02-19', amount: 160 },
  { transactionId: 'T029', customerId: 'C005', customerName: 'Emma Davis',     date: '2025-03-01', amount: 95  },
  { transactionId: 'T030', customerId: 'C005', customerName: 'Emma Davis',     date: '2025-03-25', amount: 300 },
];

export default TRANSACTIONS;
