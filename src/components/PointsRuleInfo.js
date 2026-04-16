import React from 'react';
import { Alert, AlertTitle, Typography } from '@mui/material';

/**
 * Informational banner explaining the rewards calculation rules.
 */
function PointsRuleInfo() {
  return (
    <Alert severity="info" sx={{ mb: 3 }}>
      <AlertTitle sx={{ fontWeight: 700 }}>Rewards Calculation Rules</AlertTitle>
      <Typography variant="body2">
        • <strong>2 points</strong> for every dollar spent <strong>over $100</strong> per transaction.
      </Typography>
      <Typography variant="body2">
        • <strong>1 point</strong> for every dollar spent <strong>between $50 and $100</strong> per transaction.
      </Typography>
      <Typography variant="body2" mt={0.5}>
        Example: a <strong>$120</strong> purchase = 2×$20 + 1×$50 = <strong>90 points</strong>
      </Typography>
    </Alert>
  );
}

export default PointsRuleInfo;
