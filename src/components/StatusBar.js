import React, { useState, useEffect } from 'react';
import { Box, Typography, Chip, Tooltip } from '@mui/material';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import SyncIcon              from '@mui/icons-material/Sync';
import WifiOffIcon           from '@mui/icons-material/WifiOff';

/**
 * Thin status bar showing data freshness and connection health.
 *
 * Updates the "X seconds ago" label every second so the user always knows
 * how stale the current data is without any manual action.
 *
 * @param {Object}  props
 * @param {Date}    props.lastUpdated  - Timestamp of last successful API call.
 * @param {boolean} props.retrying     - True while a retry is in flight.
 * @param {boolean} props.isOnline     - Browser network status.
 */
function StatusBar({ lastUpdated, retrying, isOnline }) {
  const [elapsed, setElapsed] = useState(0);

  // Tick every second to keep the "X seconds ago" label live
  useEffect(() => {
    if (!lastUpdated) return;
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - lastUpdated.getTime()) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, [lastUpdated]);

  const formatElapsed = (sec) => {
    if (sec < 5)   return 'just now';
    if (sec < 60)  return `${sec}s ago`;
    if (sec < 120) return '1 min ago';
    return `${Math.floor(sec / 60)} min ago`;
  };

  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="flex-end"
      gap={1}
      mb={2}
      flexWrap="wrap"
    >
      {/* Network status indicator */}
      {isOnline ? (
        <Chip
          icon={<FiberManualRecordIcon sx={{ fontSize: '10px !important', color: '#4caf50 !important' }} />}
          label="Online"
          size="small"
          variant="outlined"
          sx={{ borderColor: '#4caf50', color: '#4caf50', fontSize: 11 }}
        />
      ) : (
        <Chip
          icon={<WifiOffIcon sx={{ fontSize: '14px !important' }} />}
          label="Offline"
          size="small"
          color="warning"
          variant="outlined"
        />
      )}

      {/* Retrying indicator */}
      {retrying && (
        <Chip
          icon={<SyncIcon sx={{ fontSize: '14px !important', animation: 'spin 1s linear infinite', '@keyframes spin': { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } } }} />}
          label="Reconnecting…"
          size="small"
          color="info"
          variant="outlined"
          sx={{ fontSize: 11 }}
        />
      )}

      {/* Last updated */}
      {lastUpdated && (
        <Tooltip title={lastUpdated.toLocaleTimeString()}>
          <Typography variant="caption" color="text.secondary">
            Last updated: <strong>{formatElapsed(elapsed)}</strong>
            &nbsp;·&nbsp;auto-refreshes every 30 s
          </Typography>
        </Tooltip>
      )}
    </Box>
  );
}

export default StatusBar;
