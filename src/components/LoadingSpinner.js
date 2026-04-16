import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

/**
 * Full-width loading spinner shown while the API call is in progress.
 */
function LoadingSpinner() {
  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      minHeight="300px"
      gap={2}
    >
      <CircularProgress size={56} thickness={4} />
      <Typography variant="body1" color="text.secondary">
        Fetching transaction data…
      </Typography>
    </Box>
  );
}

export default LoadingSpinner;
