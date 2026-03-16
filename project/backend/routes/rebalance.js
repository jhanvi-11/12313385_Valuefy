const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/calculate/:clientId', (req, res) => {
  const { clientId } = req.params;

  // Step 1: Get all holdings for this client
  const holdings = db.prepare('SELECT * FROM client_holdings WHERE client_id = ?').all(clientId);

  // Step 2: Get all model funds
  const modelFunds = db.prepare('SELECT * FROM model_funds').all();

  // Step 3: Calculate totalPortfolioValue
  const totalPortfolioValue = holdings.reduce((sum, h) => sum + h.current_value, 0);

  if (totalPortfolioValue === 0) {
    return res.json({
      clientId,
      totalPortfolioValue: 0,
      funds: [],
      summary: { totalToBuy: 0, totalToSell: 0, netCashNeeded: 0 }
    });
  }

  // Step 4: For each model fund, calculate details
  const fundResults = modelFunds.map((modelFund) => {
    const holding = holdings.find((h) => h.fund_id === modelFund.fund_id);
    const currentValue = holding ? holding.current_value : 0;
    const currentPct = Math.round((currentValue / totalPortfolioValue) * 100 * 10) / 10;
    const targetPct = modelFund.allocation_pct;
    const drift = Math.round((targetPct - currentPct) * 10) / 10;
    const targetValue = (modelFund.allocation_pct / 100) * totalPortfolioValue;
    const amount = Math.round(Math.abs(targetValue - currentValue));

    let action;
    if (drift > 0) action = 'BUY';
    else if (drift < 0) action = 'SELL';
    else action = 'HOLD';

    return {
      fund_id: modelFund.fund_id,
      fund_name: modelFund.fund_name,
      currentValue,
      currentPct,
      targetPct,
      drift,
      amount,
      action
    };
  });

  // Step 5: Find non-model holdings (funds NOT in model_funds)
  const modelFundIds = modelFunds.map((f) => f.fund_id);
  const nonModelHoldings = holdings.filter((h) => !modelFundIds.includes(h.fund_id));

  const reviewFunds = nonModelHoldings.map((holding) => ({
    fund_id: holding.fund_id,
    fund_name: holding.fund_name,
    currentValue: holding.current_value,
    currentPct: Math.round((holding.current_value / totalPortfolioValue) * 100 * 10) / 10,
    targetPct: 0,
    drift: 0,
    amount: holding.current_value,
    action: 'REVIEW'
  }));

  // Combine model funds and review funds
  const allFunds = [...fundResults, ...reviewFunds];

  // Step 6: Calculate summary
  const totalToBuy = fundResults.reduce((sum, f) => (f.action === 'BUY' ? sum + f.amount : sum), 0);
  const totalToSell = fundResults.reduce((sum, f) => (f.action === 'SELL' ? sum + f.amount : sum), 0);
  const netCashNeeded = totalToBuy - totalToSell;

  // Step 7: Return structured response
  res.json({
    clientId,
    totalPortfolioValue,
    funds: allFunds,
    summary: {
      totalToBuy,
      totalToSell,
      netCashNeeded
    }
  });
});

router.post('/save', (req, res) => {
  const { clientId, totalPortfolioValue, summary, funds } = req.body;

  const transaction = db.transaction(() => {
    // Step 1: Insert into rebalance_sessions
    const result = db.prepare(
      `INSERT INTO rebalance_sessions 
        (client_id, created_at, portfolio_value, total_to_buy, total_to_sell, net_cash_needed, status)
       VALUES (?, datetime('now'), ?, ?, ?, ?, 'PENDING')`
    ).run(clientId, totalPortfolioValue, summary.totalToBuy, summary.totalToSell, summary.netCashNeeded);

    const sessionId = result.lastInsertRowid;

    // Step 2: For each fund, insert into rebalance_items
    funds.forEach((fund) => {
      const postRebalancePct = fund.action === 'REVIEW' ? fund.currentPct : fund.targetPct;
      const isModelFund = fund.action === 'REVIEW' ? 0 : 1;

      db.prepare(
        `INSERT INTO rebalance_items
          (session_id, fund_id, fund_name, action, amount, current_pct, target_pct, post_rebalance_pct, is_model_fund)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(sessionId, fund.fund_id, fund.fund_name, fund.action, fund.amount, fund.currentPct, fund.targetPct, postRebalancePct, isModelFund);
    });

    return sessionId;
  });

  const sessionId = transaction();

  // Step 3: Return success response
  res.json({ 
    success: true, 
    sessionId,
    netCashNeeded: summary.netCashNeeded
  });
});

router.get('/history/:clientId', (req, res) => {
  const { clientId } = req.params;

  const rows = db.prepare(`
    SELECT 
      rs.*,
      ri.fund_id,
      ri.fund_name,
      ri.action,
      ri.amount,
      ri.current_pct,
      ri.target_pct,
      ri.is_model_fund
    FROM rebalance_sessions rs
    LEFT JOIN rebalance_items ri ON rs.session_id = ri.session_id
    WHERE rs.client_id = ?
    ORDER BY rs.created_at DESC
  `).all(clientId);

  // Group by session_id
  const sessions = {};
  rows.forEach((row) => {
    if (!sessions[row.session_id]) {
      sessions[row.session_id] = {
        session_id: row.session_id,
        client_id: row.client_id,
        created_at: row.created_at,
        portfolio_value: row.portfolio_value,
        total_to_buy: row.total_to_buy,
        total_to_sell: row.total_to_sell,
        net_cash_needed: row.net_cash_needed,
        status: row.status,
        items: []
      };
    }

    if (row.fund_id) {
      sessions[row.session_id].items.push({
        fund_id: row.fund_id,
        fund_name: row.fund_name,
        action: row.action,
        amount: row.amount,
        current_pct: row.current_pct,
        target_pct: row.target_pct,
        is_model_fund: row.is_model_fund
      });
    }
  });

  // Convert to array
  const result = Object.values(sessions);
  res.json(result);
});

module.exports = router;
