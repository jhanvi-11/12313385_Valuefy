import { useState, useEffect } from 'react';
import { getHoldings } from '../api';
import { formatRupees, formatPct } from '../utils/formatters';

export default function Holdings({ clientId }) {
  const [holdings, setHoldings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHoldings = async () => {
      try {
        setLoading(true);
        const response = await getHoldings(clientId);
        setHoldings(response.data);
        setError(null);
      } catch (err) {
        setError('Failed to load holdings');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchHoldings();
  }, [clientId]);

  if (loading) {
    return <div className="component"><p>Loading holdings...</p></div>;
  }

  if (error) {
    return <div className="component"><p className="error">{error}</p></div>;
  }

  const totalValue = holdings.reduce((sum, h) => sum + h.current_value, 0);

  const formatCurrency = (value) => {
    return formatRupees(value);
  };

  const calculatePercentage = (value) => {
    if (totalValue === 0) return 0;
    return ((value / totalValue) * 100).toFixed(1);
  };

  return (
    <div className="component">
      <h2>My Holdings</h2>
      <table className="holdings-table">
        <thead>
          <tr>
            <th>Fund ID</th>
            <th>Fund Name</th>
            <th>Current Value</th>
            <th>% of Portfolio</th>
          </tr>
        </thead>
        <tbody>
          {holdings.map((holding, index) => {
            const isNotInPlan = holding.fund_id === 'F006';
            return (
              <tr key={holding.fund_id} className={`${index % 2 === 0 ? 'even' : 'odd'} ${isNotInPlan ? 'not-in-plan' : ''}`}>
                <td>{holding.fund_id}</td>
                <td>
                  <div className="fund-name-cell">
                    {holding.fund_name}
                    {isNotInPlan && <span className="badge">Not in Plan</span>}
                  </div>
                </td>
                <td className="value">{formatCurrency(holding.current_value)}</td>
                <td className="percentage">{calculatePercentage(holding.current_value)}%</td>
              </tr>
            );
          })}
          <tr className="total-row">
            <td colSpan="2"><strong>TOTAL</strong></td>
            <td className="value"><strong>{formatCurrency(totalValue)}</strong></td>
            <td className="percentage"><strong>100%</strong></td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

