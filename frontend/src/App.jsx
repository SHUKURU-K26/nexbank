import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/layout/ProtectedRoute'

// Public
import LandingPage from './pages/auth/LandingPage'
import LoginPage   from './pages/auth/LoginPage'
import SignupPage  from './pages/auth/SignupPage'

// Customer
import CustomerDashboard from './pages/customer/Dashboard'
import CustomerSendMoney from './pages/customer/SendMoney'
import CustomerMerchant  from './pages/customer/MerchantPay'
import CustomerHistory   from './pages/customer/History'
import CustomerSettings  from './pages/customer/Settings'

// Agent  (Part 3 — coming next)
import AgentDashboard from './pages/agent/Dashboard'
import AgentDeposit   from './pages/agent/Deposit'
// import AgentWithdraw  from './pages/agent/Withdraw'
// import AgentHistory   from './pages/agent/History'
// import AgentSettings  from './pages/agent/Settings'

// Admin  (Part 4 — coming next)

export default function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right"
        toastOptions={{
          style: { background:'#0F2040', color:'#F0F4FF', border:'1px solid rgba(201,168,76,0.2)', fontSize:'0.875rem' },
          success: { iconTheme: { primary:'#2DD4BF', secondary:'#0F2040' } },
          error:   { iconTheme: { primary:'#F87171', secondary:'#0F2040' } },
        }}/>
      <Routes>
        {/* Public */}
        <Route path="/"       element={<LandingPage/>}/>
        <Route path="/login"  element={<LoginPage/>}/>
        <Route path="/signup" element={<SignupPage/>}/>

        {/* Customer portal */}
        <Route path="/customer" element={<ProtectedRoute role="customer"/>}>
          <Route index element={<Navigate to="dashboard" replace/>}/>
          <Route path="dashboard" element={<CustomerDashboard/>}/>
          <Route path="send"      element={<CustomerSendMoney/>}/>
          <Route path="merchant"  element={<CustomerMerchant/>}/>
          <Route path="history"   element={<CustomerHistory/>}/>
          <Route path="settings"  element={<CustomerSettings/>}/>
        </Route>

        {/* Agent portal — Part 3 */}
         <Route path="/agent" element={<ProtectedRoute role="agent"/>}>
          <Route index element={<Navigate to="dashboard" replace/>}/>
          <Route path="dashboard" element={<AgentDashboard/>}/>
          <Route path="deposit"   element={<AgentDeposit/>}/>
          {/* <Route path="withdraw"  element={<AgentWithdraw/>}/>
          <Route path="history"   element={<AgentHistory/>}/>
          <Route path="settings"  element={<AgentSettings/>}/> */}
        </Route> 

        {/* Admin portal — Part 4 */}
        {/* <Route path="/admin" element={<ProtectedRoute role="admin"/>}>
          <Route index element={<Navigate to="dashboard" replace/>}/>
          <Route path="dashboard" element={<AdminDashboard/>}/>
          <Route path="agents"    element={<AdminAgents/>}/>
          <Route path="customers" element={<AdminCustomers/>}/>
          <Route path="currency"  element={<AdminCurrency/>}/>
          <Route path="merchants" element={<AdminMerchants/>}/>
          <Route path="reports"   element={<AdminReports/>}/>
        </Route> */}

        <Route path="*" element={<Navigate to="/" replace/>}/>
      </Routes>
    </AuthProvider>
  )
}