# NexBank Frontend

## Tech Stack
- React 18 + Vite
- React Router v6
- Tailwind CSS v3
- Lucide React Icons
- Recharts (charts)
- React Hot Toast (notifications)
- Axios (API calls)


## Project Structure
```
src/
├── components/
│   ├── ui/           # Reusable UI: Button, Input, Card, Modal, etc.
│   └── layout/       # Navbar, DashboardLayout (sidebar + bottom nav), ProtectedRoute
├── context/
│   └── AuthContext.jsx   # Global auth state
├── pages/
│   ├── auth/
│   │   ├── LandingPage.jsx   # Public landing page
│   │   ├── LoginPage.jsx     # 3-role login
│   │   └── SignupPage.jsx    # 2-step signup + OTP
│   ├── customer/     # Part 2 (Dashboard, Send, History, Merchant, Settings)
│   ├── agent/        # Part 3 (Dashboard, Deposit, Withdraw, History)
│   ├── admin/        # Part 4 (Dashboard, Agents, Customers, Currency, Merchants, Reports)
│   └── PlaceholderDashboard.jsx
├── utils/
│   ├── api.js        # Axios instance with auth interceptors
│   └── helpers.js    # formatters, validators, charge calculator
├── App.jsx           # Routes (see comments for Part 2/3/4 integration)
├── main.jsx
└── index.css
```

## Setup
```bash
# Install dependencies
pnpm install


# Run dev server
pnpm run dev

# Build for production
pnpm run build
```

## Build Parts
- **Part 1 (done):** Landing page, login, signup, OTP verification
- **Part 2:** Customer dashboard + send money + QR merchant pay
- **Part 3:** Agent dashboard + deposit/withdraw flows
- **Part 4:** Admin dashboard + currency + merchant codes + PDF reports
- **Part 5:** FastAPI + SQLite backend

## Charge Calculator (src/utils/helpers.js)
- 500–10,000 RWF → 100 RWF charge
- Every additional 10,000 → +100 RWF
- Minimum withdrawal: 500 RWF