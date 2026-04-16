import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchTransactions } from '../api/transactionsApi';
import { aggregateRewards, getSortedMonths } from '../utils/rewardsCalculator';

// ─── Retry / polling config ──────────────────────────────────────────────────

/** Max automatic retry attempts before giving up and showing a manual retry btn */
const MAX_RETRIES = 3;

/** Delay (ms) per retry attempt — exponential back-off: 3 s → 6 s → 12 s */
const RETRY_DELAYS_MS = [3000, 6000, 12000];

/** Background poll interval: silently refresh data every 30 s when healthy */
const POLL_INTERVAL_MS = 30000;

// ─── Hook ────────────────────────────────────────────────────────────────────

/**
 * Manages transaction data with fully automatic error detection and recovery.
 *
 * Features:
 *  - Initial load with loading state
 *  - Automatic retry on failure (exponential back-off, up to MAX_RETRIES)
 *  - Live countdown showing seconds until the next retry attempt
 *  - Auto-recovery: clears error and resumes polling on first success
 *  - Background polling every POLL_INTERVAL_MS for fresh data
 *  - Network offline / online detection via browser events
 *
 * @returns {Object} { transactions, months, loading, error, retrying,
 *                     retryCountdown, retryAttempt, lastUpdated, isOnline, refetch }
 */
function useTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [months,       setMonths]       = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);
  const [retrying,     setRetrying]     = useState(false);
  const [retryCountdown, setRetryCountdown] = useState(0);
  const [retryAttempt,   setRetryAttempt]   = useState(0);
  const [lastUpdated,    setLastUpdated]    = useState(null);
  const [isOnline,       setIsOnline]       = useState(navigator.onLine);

  // Refs so timers can be cleaned up without stale closures
  const retryTimerRef     = useRef(null);
  const countdownTimerRef = useRef(null);
  const pollTimerRef      = useRef(null);
  const isMountedRef      = useRef(true);

  /** Cancel all pending timers */
  const clearAllTimers = useCallback(() => {
    clearTimeout(retryTimerRef.current);
    clearTimeout(pollTimerRef.current);
    clearInterval(countdownTimerRef.current);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      clearAllTimers();
    };
  }, [clearAllTimers]);

  // ── Network detection ──────────────────────────────────────────────────────
  useEffect(() => {
    const goOnline = () => {
      setIsOnline(true);
      // Automatically re-fetch when the connection comes back
      clearAllTimers();
      loadData(0); // eslint-disable-line no-use-before-define
    };
    const goOffline = () => {
      setIsOnline(false);
      clearAllTimers();
      setRetrying(false);
      setRetryCountdown(0);
      setError('No internet connection — will retry automatically when reconnected.');
    };

    window.addEventListener('online',  goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online',  goOnline);
      window.removeEventListener('offline', goOffline);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Core fetch logic ───────────────────────────────────────────────────────

  /**
   * Attempts to fetch data. On failure, schedules an automatic retry with
   * a live countdown. On success, clears any error and schedules next poll.
   *
   * @param {number}  attempt      - 0-based attempt number (0 = first call).
   * @param {boolean} isBackground - True for polling; skips loading spinner.
   */
  const loadData = useCallback(async (attempt = 0, isBackground = false) => {
    if (!isMountedRef.current) return;

    clearAllTimers();

    // Show loading spinner only on first call (not retries or background polls)
    if (attempt === 0 && !isBackground) {
      setLoading(true);
    }
    if (attempt > 0) {
      setRetrying(true);
      setRetryCountdown(0);
    }

    try {
      const data = await fetchTransactions();
      if (!isMountedRef.current) return;

      // ── Success ────────────────────────────────────────────────────────────
      setTransactions(data);
      setMonths(getSortedMonths(data));
      setError(null);       // auto-clear any previous error
      setRetrying(false);
      setRetryAttempt(0);
      setRetryCountdown(0);
      setLastUpdated(new Date());

      // Schedule next silent background poll
      pollTimerRef.current = setTimeout(
        () => { if (isMountedRef.current) loadData(0, true); },
        POLL_INTERVAL_MS,
      );

    } catch (err) {
      if (!isMountedRef.current) return;

      setRetrying(false);
      const nextAttempt = attempt + 1;
      setRetryAttempt(nextAttempt);

      if (nextAttempt <= MAX_RETRIES) {
        // ── Schedule auto-retry ──────────────────────────────────────────────
        const delayMs  = RETRY_DELAYS_MS[attempt] ?? 12000;
        const delaySec = delayMs / 1000;

        setError(
          `${err.message}  ·  Auto-retrying in ${delaySec}s (attempt ${nextAttempt} / ${MAX_RETRIES})…`,
        );

        // Live countdown
        let remaining = delaySec;
        setRetryCountdown(remaining);
        countdownTimerRef.current = setInterval(() => {
          if (!isMountedRef.current) return;
          remaining -= 1;
          setRetryCountdown(remaining > 0 ? remaining : 0);
          if (remaining <= 0) clearInterval(countdownTimerRef.current);
        }, 1000);

        // Trigger the actual retry after delay
        retryTimerRef.current = setTimeout(
          () => { if (isMountedRef.current) loadData(nextAttempt, false); },
          delayMs,
        );

      } else {
        // ── All retries exhausted — show manual retry button ─────────────────
        setError(
          `${err.message}  ·  All ${MAX_RETRIES} retry attempts failed. Please try again manually.`,
        );
        setRetryCountdown(0);
      }

    } finally {
      if (!isMountedRef.current) return;
      if (attempt === 0) setLoading(false);
    }
  }, [clearAllTimers]);

  // Initial fetch on mount
  useEffect(() => {
    loadData(0);
  }, [loadData]);

  return {
    transactions,
    months,
    loading,
    error,
    retrying,
    retryCountdown,
    retryAttempt,
    lastUpdated,
    isOnline,
    /** Manual refetch — resets the retry counter and fetches immediately */
    refetch: () => loadData(0),
  };
}

export default useTransactions;
