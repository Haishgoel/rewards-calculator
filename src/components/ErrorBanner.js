import React from 'react';
import {
  Alert,
  AlertTitle,
  Button,
  Box,
  LinearProgress,
  Typography,
  Chip,
} from '@mui/material';
import WifiOffIcon       from '@mui/icons-material/WifiOff';
import AutorenewIcon     from '@mui/icons-material/Autorenew';
import ErrorOutlineIcon  from '@mui/icons-material/Error';

/**
 * Smart error banner with automatic retry feedback.
 *
 * States it handles:
 *  1. Network offline  → WifiOff icon, waiting for reconnect
 *  2. Retrying         → spinner + "Retrying…"
 *  3. Countdown        → progress bar counting down to next retry
 *  4. Exhausted        → manual Retry button shown
 *
 * The banner auto-dismisses (disappears from DOM) as soon as `error` is null,
 * so no user action is needed on recovery.
 *
 * @param {Object}   props
 * @param {string}   props.error          - Current error message (null = no error).
 * @param {boolean}  props.retrying       - True while a retry request is in-flight.
 * @param {number}   props.retryCountdown - Seconds remaining until next auto-retry.
 * @param {number}   props.retryAttempt   - Which attempt we are on (1-based).
 * @param {boolean}  props.isOnline       - Browser network status.
 * @param {Function} props.onRetry        - Manual retry callback.
 */
function ErrorBanner({ error, retrying, retryCountdown, retryAttempt, isOnline, onRetry }) {
  // Nothing to show when there is no error
  if (!error) return null;

  const maxRetries    = 3;
  const isOffline     = !isOnline;
  const isExhausted   = retryAttempt > maxRetries;
  const isCountingDown = retryCountdown > 0 && !retrying;

  // Trim the technical countdown suffix from the message (we show it visually instead)
  const cleanMessage = error.replace(/\s+·\s+Auto-retrying.*$/, '').replace(/\s+·\s+All \d+.*$/, '');

  return (
    <Box sx={{ mb: 3 }}>
      <Alert
        severity={isOffline ? 'warning' : 'error'}
        icon={
          isOffline
            ? <WifiOffIcon fontSize="inherit" />
            : retrying
            ? <AutorenewIcon fontSize="inherit" sx={{ animation: 'spin 1s linear infinite', '@keyframes spin': { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } } }} />
            : <ErrorOutlineIcon fontSize="inherit" />
        }
        action={
          isExhausted && !retrying ? (
            <Button color="inherit" size="small" variant="outlined" onClick={onRetry}>
              Retry Now
            </Button>
          ) : null
        }
      >
        <AlertTitle sx={{ fontWeight: 700 }}>
          {isOffline
            ? 'No Internet Connection'
            : retrying
            ? 'Retrying…'
            : isExhausted
            ? 'Connection Failed'
            : 'Connection Error'}
        </AlertTitle>

        {/* Error message */}
        <Typography variant="body2">{cleanMessage}</Typography>

        {/* Status row */}
        <Box display="flex" alignItems="center" gap={1} mt={0.5} flexWrap="wrap">
          {isOffline && (
            <Chip
              icon={<WifiOffIcon sx={{ fontSize: '14px !important' }} />}
              label="Offline — will auto-reconnect"
              size="small"
              color="warning"
              variant="outlined"
            />
          )}
          {retrying && (
            <Chip label="Retrying…" size="small" color="info" variant="outlined" />
          )}
          {isCountingDown && (
            <Chip
              label={`Next retry in ${retryCountdown}s  (attempt ${retryAttempt} / ${maxRetries})`}
              size="small"
              color="default"
              variant="outlined"
            />
          )}
          {isExhausted && !retrying && (
            <Chip
              label="All auto-retries exhausted"
              size="small"
              color="error"
              variant="outlined"
            />
          )}
        </Box>
      </Alert>

      {/* Countdown progress bar */}
      {isCountingDown && (
        <LinearProgress
          variant="determinate"
          value={(1 - retryCountdown / (retryAttempt === 1 ? 3 : retryAttempt === 2 ? 6 : 12)) * 100}
          color="error"
          sx={{ height: 3, borderRadius: '0 0 4px 4px' }}
        />
      )}

      {/* Pulsing bar while retrying */}
      {retrying && (
        <LinearProgress color="info" sx={{ height: 3, borderRadius: '0 0 4px 4px' }} />
      )}
    </Box>
  );
}

export default ErrorBanner;
