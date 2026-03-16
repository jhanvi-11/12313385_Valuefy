import { useState, useEffect } from 'react';
import { calculateRebalance, saveRebalance } from '../api';
import { formatRupees, formatPct } from '../utils/formatters';

export default function RebalanceDashboard({ clientId, planVersion }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState('');
  const [saveError, setSaveError] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchRebalance = async () => {
      try {
        setLoading(true);
        const response = await calculateRebalance(clientId);
        setData(response.data);
        setError(null);
      } catch (err) {
        setError('Failed to calculate rebalance');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchRebalance();
  }, [clientId, planVersion]);

  const handleSave = async () => {
    try {
      setSaving(true);
      setSaveError(null);
      setSaveSuccess(false);

      await saveRebalance({
        clientId: data.clientId,
        totalPortfolioValue: data.totalPortfolioValue,
        summary: data.summary,
        funds: data.funds
      });

      const successMsg = `✓ Saved — ${formatRupees(data.summary.netCashNeeded)} fresh money needed`;
      setSaveSuccessMessage(successMsg);
      setSaveSuccess(true);
      setSaved(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      setSaveError('Failed to save. Please try again.');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (value) => {
    return formatRupees(value);
  };

  const formatPercentage = (value) => {
    return formatPct(value).slice(0, -1); // Remove the % sign as it's added in JSX
  };

  if (loading) {
    return <div className="component"><p>Loading rebalance calculation...</p></div>;
  }

  if (error) {
    return <div className="component"><p className="error">{error}</p></div>;
  }

  if (!data) {
    return <div className="component"><p>No data available</p></div>;
  }

  return (
    <div className="component rebalance-dashboard">
      <h2>Rebalancing Recommendation</h2>

      {/* Fund Comparison Table */}
      <div className="table-section">
        <h3>Fund Comparison</h3>
        <table className="rebalance-table">
          <thead>
            <tr>
              <th>Fund Name</th>
              <th>Plan %</th>
              <th>Today %</th>
              <th>Drift</th>
              <th>Action</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {data.funds.map((fund, index) => {
              const isReview = fund.action === 'REVIEW';
              return (
                <tr key={fund.fund_id} className={`${index % 2 === 0 ? 'even' : 'odd'}`}>
                  <td className="fund-name">
                    {fund.fund_name}
                    {isReview && <span className="not-in-plan">(Not in Plan)</span>}
                  </td>
                  <td className="percentage">
                    {isReview ? '—' : formatPercentage(fund.targetPct) + '%'}
                  </td>
                  <td className="percentage">{formatPercentage(fund.currentPct)}%</td>
                  <td className="drift">
                    {isReview ? (
                      '—'
                    ) : (
                      <span className={fund.drift > 0 ? 'positive' : fund.drift < 0 ? 'negative' : ''}>
                        {fund.drift > 0 ? '+' : ''}{formatPercentage(fund.drift)}%
                      </span>
                    )}
                  </td>
                  <td className={`action action-${fund.action.toLowerCase()}`}>
                    {fund.action}
                  </td>
                  <td className="amount">
                    {fund.action === 'BUY' && <span className="buy">+ {formatCurrency(fund.amount)}</span>}
                    {fund.action === 'SELL' && <span className="sell">- {formatCurrency(fund.amount)}</span>}
                    {fund.action === 'HOLD' && <span className="hold">{formatCurrency(fund.amount)}</span>}
                    {fund.action === 'REVIEW' && <span className="review">{formatCurrency(fund.amount)}</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Summary Box */}
      <div className="summary-section">
        <h3>Summary</h3>
        <div className="summary-box">
          <div className="summary-item total-to-buy">
            <div className="label">Total to Buy</div>
            <div className="value">{formatCurrency(data.summary.totalToBuy)}</div>
          </div>
          <div className="summary-item total-to-sell">
            <div className="label">Total to Sell</div>
            <div className="value">{formatCurrency(data.summary.totalToSell)}</div>
          </div>
          <div className="summary-item fresh-money">
            <div className="label">Fresh Money Needed</div>
            <div className="value">{formatCurrency(data.summary.netCashNeeded)}</div>
          </div>
        </div>

        {/* Save Button */}
        <button
          className="save-button"
          onClick={handleSave}
          disabled={saving || saved}
        >
          {saving ? 'Saving...' : saved ? 'Saved ✓' : 'Save Recommendation'}
        </button>

        {/* Alerts */}
        {saveSuccess && (
          <div className="alert alert-success">
            {saveSuccessMessage}
          </div>
        )}
        {saveError && (
          <div className="alert alert-error">
            ✗ {saveError}
          </div>
        )}
      </div>
    </div>
  );
}

