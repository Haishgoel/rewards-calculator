import React, { useState, useMemo } from 'react';
import {
  Container,
  Typography,
  Divider,
  AppBar,
  Toolbar,
  Tooltip,
  IconButton,
} from '@mui/material';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import RefreshIcon      from '@mui/icons-material/Refresh';

import useTransactions      from './hooks/useTransactions';
import LoadingSpinner       from './components/LoadingSpinner';
import ErrorBanner          from './components/ErrorBanner';
import StatsCards           from './components/StatsCards';
import PointsRuleInfo       from './components/PointsRuleInfo';
import RewardsSummaryTable  from './components/RewardsSummaryTable';
import TransactionsTable    from './components/TransactionsTable';
import FiltersBar           from './components/FiltersBar';
import AddTransactionForm   from './components/AddTransactionForm';
import StatusBar            from './components/StatusBar';
import { aggregateRewards, getSortedMonths } from './utils/rewardsCalculator';
import { CUSTOMERS } from './data/generateTransactions';

/**
 * Root component — fully automatic, no manual error simulation.
 *
 * Responsibilities:
 *  1. Obtain API data + error state from useTransactions (with auto-retry)
 *  2. Maintain a local list of manually-added transactions
 *  3. Merge API + local lists so all tables and stats stay in sync
 *  4. Hold filter state (customer + month) and derive filtered views
 *  5. Pass all callbacks down; no Redux, no prop drilling beyond one level
 */
function App() {
  // ── API data + automatic error / retry state ─────────────────────────────
  const {
    transactions: apiTransactions,
    months: apiMonths,
    loading,
    error,
    retrying,
    retryCountdown,
    retryAttempt,
    lastUpdated,
    isOnline,
    refetch,
  } = useTransactions();

  // ── Locally added transactions (real-time, no API round-trip needed) ──────
  const [localTransactions, setLocalTransactions] = useState([]);

  /**
   * Called by AddTransactionForm when the user submits a new transaction.
   * Prepends to the local list — the merged view updates instantly.
   */
  const handleAddTransaction = (newTx) => {
    setLocalTransactions((prev) => [newTx, ...prev]);
  };

  // ── Merge API data + locally added transactions ───────────────────────────
  const allTransactions = useMemo(
    () => [...localTransactions, ...apiTransactions],
    [localTransactions, apiTransactions],
  );

  // Months derived from the full merged set
  const allMonths = useMemo(() => getSortedMonths(allTransactions), [allTransactions]);

  // ── Filter state ──────────────────────────────────────────────────────────
  const [customerFilter, setCustomerFilter] = useState('all');
  const [monthFilter,    setMonthFilter]    = useState('all');

  /** Apply active filters — all downstream components use this list */
  const filteredTransactions = useMemo(() => {
    return allTransactions.filter((tx) => {
      if (customerFilter !== 'all' && tx.customerId !== customerFilter) return false;
      if (monthFilter !== 'all') {
        const label = new Date(tx.date).toLocaleString('default', {
          month: 'short', year: 'numeric',
        });
        if (label !== monthFilter) return false;
      }
      return true;
    });
  }, [allTransactions, customerFilter, monthFilter]);

  /** Re-aggregate rewards from the FILTERED set so tables always match */
  const filteredRewardsSummary = useMemo(
    () => aggregateRewards(filteredTransactions),
    [filteredTransactions],
  );

  const filteredMonths = useMemo(
    () => getSortedMonths(filteredTransactions),
    [filteredTransactions],
  );

  const handleReset = () => {
    setCustomerFilter('all');
    setMonthFilter('all');
  };

  return (
    <>
      {/* ── App Bar ─────────────────────────────────────────────────────────── */}
      <AppBar position="static" color="primary" elevation={2}>
        <Toolbar>
          <CardGiftcardIcon sx={{ mr: 1 }} />
          <Typography variant="h6" fontWeight={700} flexGrow={1}>
            Retailer Rewards Calculator
          </Typography>

          {/* Manual refresh — useful if the user doesn't want to wait for the 30 s poll */}
          <Tooltip title="Refresh data now">
            <span>
              <IconButton color="inherit" onClick={refetch} disabled={loading || retrying}>
                <RefreshIcon />
              </IconButton>
            </span>
          </Tooltip>
        </Toolbar>
      </AppBar>

      {/* ── Main content ────────────────────────────────────────────────────── */}
      <Container maxWidth="xl" sx={{ py: 4 }}>

        {/* Rewards rule info */}
        <PointsRuleInfo />

        {/* ── Error banner (auto-shown / auto-dismissed, no manual toggle) ───── */}
        <ErrorBanner
          error={error}
          retrying={retrying}
          retryCountdown={retryCountdown}
          retryAttempt={retryAttempt}
          isOnline={isOnline}
          onRetry={refetch}
        />

        {/* Initial loading spinner */}
        {loading && <LoadingSpinner />}

        {/* ── Dashboard (shown even while retrying, so stale data stays visible) */}
        {!loading && (
          <>
            {/* Live add-transaction form */}
            <AddTransactionForm onAdd={handleAddTransaction} />

            {/* Filter bar */}
            <FiltersBar
              customerFilter={customerFilter}
              monthFilter={monthFilter}
              customers={CUSTOMERS}
              months={allMonths}
              onCustomerChange={setCustomerFilter}
              onMonthChange={setMonthFilter}
              onReset={handleReset}
              filteredCount={filteredTransactions.length}
              totalCount={allTransactions.length}
            />

            {/* Status bar — last updated + online/retrying indicator */}
            <StatusBar
              lastUpdated={lastUpdated}
              retrying={retrying}
              isOnline={isOnline}
            />

            {/* Stats cards — driven by filtered data */}
            <StatsCards
              transactions={filteredTransactions}
              rewardsSummary={filteredRewardsSummary}
            />

            {/* Monthly rewards summary */}
            <RewardsSummaryTable
              rewardsSummary={filteredRewardsSummary}
              months={filteredMonths}
            />

            <Divider sx={{ my: 4 }} />

            {/* Raw transactions table */}
            <TransactionsTable transactions={filteredTransactions} />
          </>
        )}
      </Container>
    </>
  );
}

export default App;
