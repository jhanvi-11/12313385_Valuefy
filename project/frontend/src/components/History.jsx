import { useState, useEffect } from 'react';
import { getHistory } from '../api';
import { formatRupees, formatDate as formatDateUtil } from '../utils/formatters';

export default function History({ clientId }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedSession, setExpandedSession] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const response = await getHistory(clientId);
        setSessions(response.data);
        setError(null);
      } catch (err) {
        setError('Failed to load history');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [clientId]);

  const formatDate = (dateString) => {
    return formatDateUtil(dateString);
  };

  const formatCurrency = (value) => {
    return formatRupees(value);
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'PENDING':
        return 'badge-pending';
      case 'APPLIED':
        return 'badge-applied';
      case 'DISMISSED':
        return 'badge-dismissed';
      default:
        return 'badge-pending';
    }
  };

  if (loading) {
    return <div className="component"><p>Loading history...</p></div>;
  }

  if (error) {
    return <div className="component"><p className="error">{error}</p></div>;
  }

  if (sessions.length === 0) {
    return (
      <div className="component">
        <h2>Rebalancing History</h2>
        <div className="empty-state">
          <p>No saved recommendations yet.</p>
          <p>Go to <strong>Rebalancing</strong> tab and click <strong>Save</strong>.</p>
        </div>
      </div>
    );
  }

  // Sort sessions by created_at in descending order (newest first)
  const sortedSessions = [...sessions].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );

  return (
    <div className="component history-container">
      <h2>Rebalancing History</h2>
      <div className="sessions-list">
        {sortedSessions.map((session) => (
          <div key={session.session_id} className="session-card">
            {/* Card Header */}
            <div className="card-header">
              <div className="header-left">
                <div className="session-date">
                  {formatDate(session.created_at)}
                </div>
              </div>
              <div className="header-center">
                <span className={`status-badge ${getStatusBadgeClass(session.status)}`}>
                  {session.status}
                </span>
              </div>
              <div className="header-right">
                <div className="portfolio-value">
                  {formatCurrency(session.portfolio_value)}
                </div>
              </div>
            </div>

            {/* Summary Row */}
            <div className="card-summary">
              <div className="summary-item">
                <span className="label">Total To Buy</span>
                <span className="value buy">{formatCurrency(session.total_to_buy)}</span>
              </div>
              <div className="summary-item">
                <span className="label">Total To Sell</span>
                <span className="value sell">{formatCurrency(session.total_to_sell)}</span>
              </div>
              <div className="summary-item">
                <span className="label">Fresh Money</span>
                <span className="value fresh">{formatCurrency(session.net_cash_needed)}</span>
              </div>
            </div>

            {/* Expand/Collapse Button */}
            <button
              className="expand-button"
              onClick={() =>
                setExpandedSession(
                  expandedSession === session.session_id ? null : session.session_id
                )
              }
            >
              <span className={`arrow ${expandedSession === session.session_id ? 'open' : ''}`}>
                ▼
              </span>
              {expandedSession === session.session_id ? 'Hide Details' : 'Show Details'}
            </button>

            {/* Expanded Content */}
            {expandedSession === session.session_id && (
              <div className="card-details">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Fund Name</th>
                      <th>Action</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {session.items.map((item, index) => (
                      <tr key={index} className={`${index % 2 === 0 ? 'even' : 'odd'}`}>
                        <td className="fund-name">{item.fund_name}</td>
                        <td className={`action action-${item.action.toLowerCase()}`}>
                          {item.action}
                        </td>
                        <td className="amount">
                          {item.action === 'BUY' && <span className="buy">+ {formatCurrency(item.amount)}</span>}
                          {item.action === 'SELL' && <span className="sell">- {formatCurrency(item.amount)}</span>}
                          {item.action === 'HOLD' && <span className="hold">{formatCurrency(item.amount)}</span>}
                          {item.action === 'REVIEW' && <span className="review">{formatCurrency(item.amount)}</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

