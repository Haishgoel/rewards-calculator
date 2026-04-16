import React, { useMemo } from 'react';
import { Grid, Paper, Typography, Box } from '@mui/material';
import PeopleIcon         from '@mui/icons-material/People';
import ReceiptLongIcon    from '@mui/icons-material/ReceiptLong';
import StarIcon           from '@mui/icons-material/Star';
import AttachMoneyIcon    from '@mui/icons-material/AttachMoney';

/**
 * Four summary stat cards shown at the top of the dashboard.
 *
 * @param {Object} props
 * @param {Array}  props.transactions   - Raw transaction list.
 * @param {Object} props.rewardsSummary - Aggregated rewards summary.
 */
function StatsCards({ transactions, rewardsSummary }) {
  const stats = useMemo(() => {
    const totalCustomers  = Object.keys(rewardsSummary).length;
    const totalTxns       = transactions.length;
    const totalSpend      = transactions.reduce((sum, tx) => sum + tx.amount, 0);
    const totalPoints     = Object.values(rewardsSummary).reduce(
      (sum, c) => sum + c.totalPoints, 0,
    );
    return { totalCustomers, totalTxns, totalSpend, totalPoints };
  }, [transactions, rewardsSummary]);

  const cards = [
    {
      label: 'Customers',
      value: stats.totalCustomers,
      icon: <PeopleIcon sx={{ fontSize: 36, color: '#1976d2' }} />,
      bg: '#e3f2fd',
    },
    {
      label: 'Transactions',
      value: stats.totalTxns,
      icon: <ReceiptLongIcon sx={{ fontSize: 36, color: '#388e3c' }} />,
      bg: '#e8f5e9',
    },
    {
      label: 'Total Spend',
      value: `$${stats.totalSpend.toLocaleString()}`,
      icon: <AttachMoneyIcon sx={{ fontSize: 36, color: '#f57c00' }} />,
      bg: '#fff3e0',
    },
    {
      label: 'Total Points Awarded',
      value: stats.totalPoints.toLocaleString(),
      icon: <StarIcon sx={{ fontSize: 36, color: '#7b1fa2' }} />,
      bg: '#f3e5f5',
    },
  ];

  return (
    <Grid container spacing={2} mb={4}>
      {cards.map((card) => (
        <Grid item xs={12} sm={6} md={3} key={card.label}>
          <Paper
            variant="outlined"
            sx={{
              p: 2.5,
              backgroundColor: card.bg,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
            }}
          >
            {card.icon}
            <Box>
              <Typography variant="h5" fontWeight={700}>
                {card.value}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {card.label}
              </Typography>
            </Box>
          </Paper>
        </Grid>
      ))}
    </Grid>
  );
}

export default StatsCards;
