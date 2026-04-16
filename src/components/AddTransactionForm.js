import React, { useState, useMemo } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  MenuItem,
  Button,
  Chip,
  Divider,
  Alert,
  InputAdornment,
} from '@mui/material';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import StarIcon             from '@mui/icons-material/Star';
import AttachMoneyIcon      from '@mui/icons-material/AttachMoney';
import { calculatePoints } from '../utils/rewardsCalculator';
import { CUSTOMERS }       from '../data/generateTransactions';

/**
 * Returns today's date as YYYY-MM-DD for use as a date-input default.
 */
function todayISO() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Inline form for adding a transaction.
 *
 * Real-time behaviour:
 *  - Points preview updates on EVERY keystroke in the Amount field — no submit needed.
 *  - Validation runs in real time; the submit button stays disabled until all
 *    fields are valid.
 *  - On submit, the new transaction is passed to `onAdd` and the form resets.
 *
 * @param {Object}   props
 * @param {Function} props.onAdd - Called with the new transaction object on submit.
 */
function AddTransactionForm({ onAdd }) {
  const [customerId, setCustomerId] = useState('');
  const [date,       setDate]       = useState(todayISO());
  const [amount,     setAmount]     = useState('');
  const [submitted,  setSubmitted]  = useState(false); // flash confirmation

  // ── Real-time derived values ──────────────────────────────────────────────

  /** Parse amount as a number; NaN if empty / non-numeric */
  const numericAmount = useMemo(() => parseFloat(amount), [amount]);

  /** Live points — recalculated on every amount change */
  const livePoints = useMemo(() => {
    if (!amount || isNaN(numericAmount) || numericAmount <= 0) return null;
    return calculatePoints(numericAmount);
  }, [amount, numericAmount]);

  // ── Validation ─────────────────────────────────────────────────────────────

  const errors = useMemo(() => {
    const e = {};
    if (!customerId)                                    e.customerId = 'Select a customer.';
    if (!date)                                          e.date       = 'Enter a date.';
    if (!amount)                                        e.amount     = 'Enter an amount.';
    else if (isNaN(numericAmount) || numericAmount <= 0) e.amount    = 'Amount must be a positive number.';
    else if (numericAmount > 10000)                     e.amount     = 'Amount cannot exceed $10,000.';
    return e;
  }, [customerId, date, amount, numericAmount]);

  const isValid = Object.keys(errors).length === 0;

  // ── Tier breakdown for the preview ────────────────────────────────────────

  const breakdown = useMemo(() => {
    if (!numericAmount || isNaN(numericAmount) || numericAmount <= 0) return null;
    const d = Math.floor(numericAmount);
    const tier2 = d > 100 ? (d - 100) * 2 : 0;
    const tier1 = d > 50  ? (Math.min(d, 100) - 50) * 1 : 0;
    return { tier1, tier2 };
  }, [numericAmount]);

  // ── Submit ─────────────────────────────────────────────────────────────────

  const handleAdd = () => {
    if (!isValid) return;

    const customer = CUSTOMERS.find((c) => c.customerId === customerId);
    const newTx = {
      transactionId: `M${Date.now()}`,          // M = manually entered
      customerId,
      customerName: customer?.customerName ?? customerId,
      date,
      amount: numericAmount,
    };

    onAdd(newTx);

    // Reset form (keep customer selected for convenience)
    setAmount('');
    setDate(todayISO());

    // Flash confirmation briefly
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 2500);
  };

  return (
    <Paper
      variant="outlined"
      sx={{ p: 2.5, mb: 3, borderRadius: 2, borderColor: '#1565c0', borderWidth: 1.5 }}
    >
      {/* Header */}
      <Box display="flex" alignItems="center" gap={1} mb={2}>
        <AddCircleIcon color="primary" />
        <Typography variant="subtitle1" fontWeight={700} color="primary">
          Add New Transaction
        </Typography>
        <Typography variant="caption" color="text.secondary" ml={0.5}>
          — points update in real time as you type
        </Typography>
      </Box>

      {/* Form row */}
      <Box
        display="flex"
        flexWrap="wrap"
        gap={2}
        alignItems="flex-start"
      >
        {/* Customer */}
        <TextField
          select
          label="Customer"
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
          size="small"
          sx={{ minWidth: 200 }}
          error={!customerId && !!errors.customerId}
          helperText={!customerId ? errors.customerId : ''}
        >
          {CUSTOMERS.map((c) => (
            <MenuItem key={c.customerId} value={c.customerId}>
              {c.customerName}
            </MenuItem>
          ))}
        </TextField>

        {/* Date */}
        <TextField
          label="Date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          size="small"
          sx={{ minWidth: 160 }}
          InputLabelProps={{ shrink: true }}
          inputProps={{ max: todayISO() }}
          error={!!errors.date}
          helperText={errors.date || ''}
        />

        {/* Amount — live points preview updates here */}
        <TextField
          label="Amount"
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          size="small"
          sx={{ minWidth: 160 }}
          inputProps={{ min: 0, max: 10000, step: '0.01' }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <AttachMoneyIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
          error={!!amount && !!errors.amount}
          helperText={!!amount && errors.amount ? errors.amount : ''}
          placeholder="0.00"
        />

        {/* Add button */}
        <Button
          variant="contained"
          onClick={handleAdd}
          disabled={!isValid}
          sx={{ height: 40, mt: 0.5, minWidth: 120 }}
          startIcon={<AddCircleIcon />}
        >
          Add
        </Button>
      </Box>

      {/* ── Live points preview ──────────────────────────────────────────────── */}
      {livePoints !== null && (
        <>
          <Divider sx={{ my: 2 }} />
          <Box display="flex" alignItems="center" flexWrap="wrap" gap={1.5}>
            <StarIcon sx={{ color: '#f9a825' }} />
            <Typography variant="body2" fontWeight={600}>
              Live Preview:
            </Typography>

            {/* Total points chip */}
            <Chip
              label={`${livePoints} points`}
              color="primary"
              size="small"
              icon={<StarIcon />}
              sx={{ fontWeight: 700 }}
            />

            {/* Tier breakdown */}
            {breakdown && (breakdown.tier1 > 0 || breakdown.tier2 > 0) ? (
              <Typography variant="caption" color="text.secondary">
                {[
                  breakdown.tier2 > 0 && `$${Math.floor(numericAmount) - 100} × 2 pts (over $100) = ${breakdown.tier2} pts`,
                  breakdown.tier1 > 0 && `${Math.min(Math.floor(numericAmount), 100) - 50} × 1 pt ($50–$100) = ${breakdown.tier1} pts`,
                ]
                  .filter(Boolean)
                  .join('   +   ')}
              </Typography>
            ) : (
              <Typography variant="caption" color="text.secondary">
                Amount ≤ $50 — no points earned.
              </Typography>
            )}
          </Box>
        </>
      )}

      {/* Success confirmation flash */}
      {submitted && (
        <Alert severity="success" sx={{ mt: 2, py: 0.5 }}>
          Transaction added! Rewards summary updated instantly.
        </Alert>
      )}
    </Paper>
  );
}

export default AddTransactionForm;
