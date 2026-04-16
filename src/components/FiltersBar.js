import React from 'react';
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Typography,
  Chip,
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

/**
 * A filter bar that lets the user narrow down the displayed data by
 * customer name and/or month.
 *
 * Filters are "controlled" — the parent (App) owns the state and passes
 * down current values + change callbacks, so every child component that
 * receives filtered data updates instantly.
 *
 * @param {Object}   props
 * @param {string}   props.customerFilter   - Currently selected customerId ('all' = no filter)
 * @param {string}   props.monthFilter      - Currently selected month label ('all' = no filter)
 * @param {string[]} props.customers        - Unique customer options [{id, name}]
 * @param {string[]} props.months           - Ordered month label list
 * @param {Function} props.onCustomerChange
 * @param {Function} props.onMonthChange
 * @param {Function} props.onReset
 * @param {number}   props.filteredCount    - Number of transactions currently visible
 * @param {number}   props.totalCount       - Total number of transactions
 */
function FiltersBar({
  customerFilter,
  monthFilter,
  customers,
  months,
  onCustomerChange,
  onMonthChange,
  onReset,
  filteredCount,
  totalCount,
}) {
  const isFiltered = customerFilter !== 'all' || monthFilter !== 'all';

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 2,
        p: 2,
        mb: 3,
        borderRadius: 2,
        backgroundColor: '#f8f9fa',
        border: '1px solid #e0e0e0',
      }}
    >
      {/* Icon + label */}
      <Box display="flex" alignItems="center" gap={0.5}>
        <FilterListIcon color="action" fontSize="small" />
        <Typography variant="body2" fontWeight={600} color="text.secondary">
          Filters
        </Typography>
      </Box>

      {/* Customer dropdown */}
      <FormControl size="small" sx={{ minWidth: 200 }}>
        <InputLabel>Customer</InputLabel>
        <Select
          value={customerFilter}
          label="Customer"
          onChange={(e) => onCustomerChange(e.target.value)}
        >
          <MenuItem value="all">All Customers</MenuItem>
          {customers.map((c) => (
            <MenuItem key={c.customerId} value={c.customerId}>
              {c.customerName} ({c.customerId})
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* Month dropdown */}
      <FormControl size="small" sx={{ minWidth: 160 }}>
        <InputLabel>Month</InputLabel>
        <Select
          value={monthFilter}
          label="Month"
          onChange={(e) => onMonthChange(e.target.value)}
        >
          <MenuItem value="all">All Months</MenuItem>
          {months.map((m) => (
            <MenuItem key={m} value={m}>
              {m}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* Reset button — only shown when a filter is active */}
      {isFiltered && (
        <Button
          size="small"
          variant="outlined"
          color="warning"
          startIcon={<RestartAltIcon />}
          onClick={onReset}
        >
          Reset
        </Button>
      )}

      {/* Result count chip */}
      <Box ml="auto">
        <Chip
          label={
            isFiltered
              ? `Showing ${filteredCount} of ${totalCount} transactions`
              : `${totalCount} transactions`
          }
          size="small"
          color={isFiltered ? 'warning' : 'default'}
          variant="outlined"
        />
      </Box>
    </Box>
  );
}

export default FiltersBar;
