import React from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Chip,
  Box,
  Tooltip,
} from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';

/**
 * Displays the rewards summary: one row per customer with a column for
 * each month and a final Total column.
 *
 * @param {Object} props
 * @param {Object} props.rewardsSummary  - Aggregated summary from aggregateRewards().
 * @param {string[]} props.months        - Ordered month labels, e.g. ["Jan 2025", …].
 */
function RewardsSummaryTable({ rewardsSummary, months }) {
  // Convert summary object to a sorted array (by totalPoints desc)
  const rows = Object.values(rewardsSummary).sort(
    (a, b) => b.totalPoints - a.totalPoints,
  );

  /**
   * Returns a background colour shade based on the points value.
   * Helps create a heatmap-like visual on the table cells.
   */
  const cellBg = (pts) => {
    if (pts >= 200) return '#c8e6c9'; // dark green
    if (pts >= 100) return '#dcedc8'; // medium green
    if (pts >= 50)  return '#f9fbe7'; // light green
    if (pts > 0)    return '#fffde7'; // yellow tint
    return 'transparent';
  };

  return (
    <Box>
      <Typography variant="h6" fontWeight={600} gutterBottom>
        Rewards Points Summary
      </Typography>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ backgroundColor: '#e3f2fd' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>Customer ID</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Customer Name</TableCell>

              {/* One column per month */}
              {months.map((month) => (
                <TableCell key={month} align="center" sx={{ fontWeight: 700 }}>
                  {month}
                </TableCell>
              ))}

              {/* Total column */}
              <TableCell align="center" sx={{ fontWeight: 700, color: '#1565c0' }}>
                Total Points
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {rows.map((customer, idx) => (
              <TableRow key={customer.customerId} hover>
                <TableCell>{customer.customerId}</TableCell>
                <TableCell>
                  <Box display="flex" alignItems="center" gap={0.5}>
                    {/* Gold trophy for top earner */}
                    {idx === 0 && (
                      <Tooltip title="Top earner">
                        <EmojiEventsIcon sx={{ color: '#f9a825', fontSize: 18 }} />
                      </Tooltip>
                    )}
                    {customer.customerName}
                  </Box>
                </TableCell>

                {months.map((month) => {
                  const pts = customer.monthlyPoints[month] || 0;
                  return (
                    <TableCell
                      key={month}
                      align="center"
                      sx={{ backgroundColor: cellBg(pts), fontWeight: pts > 0 ? 500 : 400 }}
                    >
                      {pts > 0 ? pts : '—'}
                    </TableCell>
                  );
                })}

                {/* Total points with a chip */}
                <TableCell align="center">
                  <Chip
                    label={customer.totalPoints}
                    color="primary"
                    size="small"
                    sx={{ fontWeight: 700, minWidth: 64 }}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

export default RewardsSummaryTable;
