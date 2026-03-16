import { useState } from 'react';
import RebalanceDashboard from './components/RebalanceDashboard';
import Holdings from './components/Holdings';
import History from './components/History';
import EditModel from './components/EditModel';
import './App.css';

export default function App() {
  const [activeTab, setActiveTab] = useState(0);
  const clientId = 'C001';

  const tabs = [
    { label: 'Rebalancing', component: RebalanceDashboard },
    { label: 'My Holdings', component: Holdings },
    { label: 'History', component: History },
    { label: 'Edit Plan', component: EditModel }
  ];

  const ActiveComponent = tabs[activeTab].component;

  return (
    <div className="app-container">
      <header className="header">
        <h1>Valuefy - Portfolio Rebalancer</h1>
      </header>

      <div className="tabs-container">
        <div className="tab-bar">
          {tabs.map((tab, index) => (
            <button
              key={index}
              className={`tab-button ${activeTab === index ? 'active' : ''}`}
              onClick={() => setActiveTab(index)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="tab-content">
          <ActiveComponent clientId={clientId} />
        </div>
      </div>
    </div>
  );
}
