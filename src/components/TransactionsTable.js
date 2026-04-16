import React, { useState, useMemo } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Typography,
  Chip,
  Box,
} from '@mui/material';
import { calculatePoints } from '../utils/rewardsCalculator';

/**
 * Renders the raw transactions table with sortable columns.
 * Points earned per transaction are computed inline.
 *
 * @param {Object} props
 * @param {Array}  props.transactions - Array of raw transaction objects.
 */
function TransactionsTable({ transactions }) {
  // Column being sorted and direction
  const [orderBy, setOrderBy] = useState('date');
  const [order, setOrder] = useState('asc');

  /**
   * Handles a click on a sortable column header.
   * Toggles direction if same column, otherwise resets to 'asc'.
   */
  const handleSort = (column) => {
    if (orderBy === column) {
      setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setOrderBy(column);
      setOrder('asc');
    }
  };

  /** Derived sorted list — recomputed only when dependencies change */
  const sortedRows = useMemo(() => {
    return [...transactions].sort((a, b) => {
      let valA = a[orderBy];
      let valB = b[orderBy];

      // Numeric sort for amount
      if (orderBy === 'amount') {
        valA = Number(valA);
        valB = Number(valB);
        return order === 'asc' ? valA - valB : valB - valA;
      }

      // String / date sort
      return order === 'asc'
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });
  }, [transactions, orderBy, order]);

  const columns = [
    { id: 'transactionId', label: 'Transaction ID' },
    { id: 'customerId',    label: 'Customer ID'    },
    { id: 'customerName',  label: 'Customer Name'  },
    { id: 'date',          label: 'Date'           },
    { id: 'amount',        label: 'Amount ($)'     },
    { id: 'points',        label: 'Points Earned', sortable: false },
  ];

  return (
    <Box>
      <Typography variant="h6" fontWeight={600} gutterBottom>
        All Transactions
      </Typography>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
            <TableRow>
              {columns.map((col) => (
                <TableCell key={col.id} sx={{ fontWeight: 700 }}>
                  {col.sortable === false ? (
                    col.label
                  ) : (
                    <TableSortLabel
                      active={orderBy === col.id}
                      direction={orderBy === col.id ? order : 'asc'}
                      onClick={() => handleSort(col.id)}
                    >
                      {col.label}
                    </TableSortLabel>
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {sortedRows.map((tx) => {
              const pts = calculatePoints(tx.amount);
              return (
                <TableRow key={tx.transactionId} hover>
                  <TableCell>{tx.transactionId}</TableCell>
                  <TableCell>{tx.customerId}</TableCell>
                  <TableCell>{tx.customerName}</TableCell>
                  <TableCell>{tx.date}</TableCell>
                  <TableCell>${tx.amount.toFixed(2)}</TableCell>
                  <TableCell>
                    {/* Colour-code chips: green = points earned, grey = none */}
                    <Chip
                      label={`${pts} pts`}
                      size="small"
                      color={pts > 0 ? 'success' : 'default'}
                      variant="outlined"
                    />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

export default TransactionsTable;
