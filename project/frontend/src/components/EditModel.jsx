import { useState, useEffect } from 'react';
import { getModelFunds, updateModelFunds } from '../api';

export default function EditModel({ clientId, onPlanUpdated }) {
  const [funds, setFunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchFunds = async () => {
      try {
        setLoading(true);
        const response = await getModelFunds();
        setFunds(response.data);
        setError(null);
      } catch (err) {
        setError('Failed to load model funds');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchFunds();
  }, []);

  const getAssetClass = (fundName) => {
    if (fundName.toLowerCase().includes('gold')) return 'GOLD';
    if (fundName.toLowerCase().includes('bond')) return 'DEBT';
    return 'EQUITY';
  };

  const getAssetClassColor = (assetClass) => {
    switch (assetClass) {
      case 'EQUITY':
        return 'badge-equity';
      case 'DEBT':
        return 'badge-debt';
      case 'GOLD':
        return 'badge-gold';
      default:
        return 'badge-equity';
    }
  };

  const handleAllocationChange = (fundId, value) => {
    const numValue = parseInt(value, 10) || 0;
    if (numValue >= 0 && numValue <= 100) {
      setFunds((prev) =>
        prev.map((f) =>
          f.fund_id === fundId ? { ...f, allocation_pct: numValue } : f
        )
      );
    }
  };

  const totalAllocation = funds.reduce((sum, f) => sum + f.allocation_pct, 0);
  const isValid = totalAllocation === 100;

  const handleSave = async () => {
    try {
      setSaving(true);
      setSaveError(null);
      setSaveSuccess(false);

      const fundsToUpdate = funds.map((f) => ({
        fund_id: f.fund_id,
        allocation_pct: f.allocation_pct
      }));

      await updateModelFunds(fundsToUpdate);

      setSaveSuccess(true);
      setSaved(true);
      if (onPlanUpdated) {
        onPlanUpdated();
      }
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      setSaveError(err.response?.data?.error || 'Failed to update plan. Please try again.');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="component"><p>Loading model funds...</p></div>;
  }

  if (error) {
    return <div className="component"><p className="error">{error}</p></div>;
  }

  return (
    <div className="component edit-model">
      <h2>Edit Recommended Plan</h2>

      <div className="model-funds-container">
        {funds.map((fund) => {
          const assetClass = getAssetClass(fund.fund_name);
          return (
            <div key={fund.fund_id} className="fund-row">
              <div className="fund-info">
                <div className="fund-name">{fund.fund_name}</div>
                <span className={`asset-badge ${getAssetClassColor(assetClass)}`}>
                  {assetClass}
                </span>
              </div>
              <div className="fund-input">
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={fund.allocation_pct}
                  onChange={(e) => handleAllocationChange(fund.fund_id, e.target.value)}
                />
                <span className="percent">%</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Total Bar */}
      <div className="total-bar">
        <div className={`total-content ${isValid ? 'valid' : 'invalid'}`}>
          {isValid ? (
            <>
              <span className="checkmark">✓</span>
              <span className="total-text">Total: 100%</span>
            </>
          ) : (
            <>
              <span className="xmark">✗</span>
              <span className="total-text">Total: {totalAllocation}% — must equal 100%</span>
            </>
          )}
        </div>
      </div>

      {/* Save Button */}
      <button
        className="model-save-button"
        onClick={handleSave}
        disabled={!isValid || saving}
      >
        {saving ? 'Saving...' : 'Recalculate & Save'}
      </button>

      {/* Alerts */}
      {saveSuccess && (
        <div className="alert alert-success">
          ✓ Plan updated! Go to <strong>Rebalancing</strong> tab to see new recommendations.
        </div>
      )}
      {saveError && (
        <div className="alert alert-error">
          ✗ {saveError}
        </div>
      )}
    </div>
  );
}

