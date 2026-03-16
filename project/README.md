# WealthPilot — Portfolio Rebalancing App

A full-stack web application that helps investors compare their current mutual fund holdings against an advisor's recommended plan, and calculates exactly what to buy or sell to rebalance their portfolio.

Built with **React + Node.js + Express + SQLite**.

---

## What It Does

A financial advisor creates a target allocation plan — for example, 30% in large cap funds, 25% in flexi cap, and so on. Over time, market movements cause the actual portfolio to drift from this target. This app:

- Shows the current portfolio vs the recommended plan side by side
- Calculates the exact rupee amount to buy or sell for each fund
- Flags funds that are outside the advisor's plan entirely
- Saves recommendations so the client can refer back to them
- Lets the advisor edit target allocations and instantly recalculate

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, plain CSS |
| Backend | Node.js, Express |
| Database | SQLite via `better-sqlite3` |
| HTTP Client | Axios |

No ORM. All database queries are written in raw SQL.

---

## Project Structure

```
wealthpilot/
├── backend/
│   ├── index.js              # Express server entry point
│   ├── db.js                 # SQLite connection
│   ├── model_portfolio.db    # SQLite database (provided)
│   └── routes/
│       ├── clients.js        # GET /api/clients, GET /api/clients/:id/holdings
│       ├── rebalance.js      # GET /calculate, POST /save, GET /history
│       └── model.js          # GET /api/model-funds, PUT /api/model-funds
└── frontend/
    └── src/
        ├── App.jsx            # Tab layout, routing
        ├── api.js             # Axios instance + API functions
        ├── App.css            # Global theme + CSS variables
        ├── components/
        │   ├── RebalanceDashboard.jsx   # Main rebalancing screen
        │   ├── Holdings.jsx             # Current portfolio view
        │   ├── History.jsx              # Past recommendations
        │   └── EditModel.jsx            # Edit target allocations
        └── utils/
            └── formatters.js            # ₹ formatting, date formatting
```

---

## Database Schema

The app uses a pre-loaded SQLite file with 5 tables:

| Table | Purpose |
|-------|---------|
| `clients` | 3 clients — Amit Sharma, Priya Nair, Rohan Mehta |
| `model_funds` | 5 funds in the advisor's recommended plan |
| `client_holdings` | What each client currently holds |
| `rebalance_sessions` | Saved recommendations (written by app) |
| `rebalance_items` | Per-fund actions in each session (written by app) |

---

## Getting Started

### Prerequisites

- Node.js v18 or above
- The `model_portfolio.db` file placed inside the `backend/` folder

### 1. Clone the repository

```bash
git clone https://github.com/your-username/wealthpilot.git
cd wealthpilot
```

### 2. Start the backend

```bash
cd backend
npm install
node index.js
```

Server runs at `http://localhost:5000`

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/clients` | List all clients |
| GET | `/api/clients/:clientId/holdings` | Get a client's holdings |
| GET | `/api/model-funds` | Get target allocation plan |
| PUT | `/api/model-funds` | Update target allocations |
| GET | `/api/rebalance/calculate/:clientId` | Run rebalancing calculation |
| POST | `/api/rebalance/save` | Save a recommendation to DB |
| GET | `/api/rebalance/history/:clientId` | Get past recommendations |

---

## How the Calculation Works

```
Total Portfolio Value = Sum of ALL current holdings (including off-plan funds)

For each fund in the plan:
  Current %  = current value / total portfolio value × 100
  Drift      = target % − current %
  Amount     = drift / 100 × total portfolio value
  Action     = BUY if drift > 0 | SELL if drift < 0

For funds outside the plan:
  Action     = REVIEW (no buy/sell recommendation)

Fresh Money Needed = Total to Buy − Total to Sell
```

### Example — Amit Sharma (₹5,80,000 portfolio)

| Fund | Plan % | Today % | Action | Amount |
|------|--------|---------|--------|--------|
| Mirae Asset Large Cap | 30% | 15.5% | BUY | ₹84,000 |
| Parag Parikh Flexi Cap | 25% | 26.7% | SELL | ₹10,000 |
| HDFC Mid Cap Opp. | 20% | 0.0% | BUY | ₹1,16,000 |
| ICICI Pru Bond | 15% | 19.0% | SELL | ₹23,000 |
| Nippon India Gold ETF | 10% | 25.0% | SELL | ₹87,000 |
| Axis Bluechip | — | 13.8% | REVIEW | ₹80,000 |

**Total to Buy: ₹2,00,000 | Total to Sell: ₹1,20,000 | Fresh Money: ₹80,000**

---

## Features

- **Rebalancing Dashboard** — color-coded BUY/SELL/REVIEW table with summary cards
- **Portfolio View** — all holdings with allocation percentages
- **Recommendation History** — expandable cards showing past saved sessions
- **Edit Model Portfolio** — number inputs with live 100% validation
- **Save to Database** — writes to `rebalance_sessions` and `rebalance_items` tables
- **Indian number formatting** — all amounts displayed in lakh notation (₹X,XX,XXX)

---

## Edge Cases Handled

- **Zero holding** — HDFC Mid Cap has ₹0 invested but is in the plan (shows full BUY amount)
- **Off-plan fund** — Axis Bluechip (F006) is not in the advisor's plan (flagged as REVIEW)
- **Portfolio growth** — calculations always use current total value, not original invested amount

---

## License

MIT
