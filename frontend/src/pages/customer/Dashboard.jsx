import { useState, useEffect } from 'react'
import {
  Wallet, ArrowUpRight, ArrowDownLeft, Send, Store,
  Eye, EyeOff, TrendingUp, TrendingDown, ShieldOff,
  ShieldCheck, Users, Clock
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend
} from 'recharts'
import { StatCard, Card, Badge, PinModal, EmptyState } from '../../components/ui'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { fmtRWF, fmtDateTime, TX_COLORS } from '../../utils/helpers'
import api from '../../utils/api'
import toast from 'react-hot-toast'
import {
  LayoutDashboard, History, Settings, QrCode, SendHorizonal, ShieldAlert
} from 'lucide-react'

const NAV_ITEMS = [
  { path: '/customer/dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { path: '/customer/send',      label: 'Send Money', icon: SendHorizonal },
  { path: '/customer/merchant',  label: 'Pay Merchant', icon: QrCode },
  { path: '/customer/history',   label: 'History',    icon: History },
  { path: '/customer/settings',  label: 'Settings',   icon: Settings },
]

const COLORS = ['#C9A84C','#4A9EFF','#2DD4BF','#F87171','#A78BFA']

// Mock data (replace with real API calls)
const MOCK_STATS = {
  balance: 284500,
  totalSent: 120000,
  totalReceived: 350000,
  totalWithdrawn: 95000,
  totalDeposited: 350000,
}

const MOCK_WEEKLY = [
  { day:'Mon', sent:15000, received:30000 },
  { day:'Tue', sent:8000,  received:12000 },
  { day:'Wed', sent:22000, received:0     },
  { day:'Thu', sent:5000,  received:45000 },
  { day:'Fri', sent:18000, received:20000 },
  { day:'Sat', sent:12000, received:8000  },
  { day:'Sun', sent:0,     received:15000 },
]

const MOCK_TX_TYPES = [
  { name:'Received',  value:40 },
  { name:'Sent',      value:25 },
  { name:'Withdrawn', value:20 },
  { name:'Merchants', value:15 },
]

const MOCK_REASONS = [
  { reason:'Food & Groceries',  amount:45000, count:12 },
  { reason:'Transport',          amount:28000, count:8  },
  { reason:'School Fees',        amount:85000, count:2  },
  { reason:'Medical',            amount:32000, count:5  },
  { reason:'Utilities',          amount:18000, count:6  },
]

const MOCK_RECENT_TX = [
  { id:1, type:'receive',  name:'Alice Uwimana',    amount:50000,  date:'2026-06-30T10:22:00', note:'Salary' },
  { id:2, type:'send',     name:'Bob Nkurunziza',   amount:15000,  date:'2026-06-30T08:10:00', note:'Lunch split' },
  { id:3, type:'deposit',  name:'Agent Kigali #04', amount:100000, date:'2026-06-29T15:45:00', note:'' },
  { id:4, type:'merchant', name:'MTN Rwanda',        amount:2500,   date:'2026-06-29T12:00:00', note:'Airtime' },
  { id:5, type:'withdraw', name:'Agent Kimihurura',  amount:20000,  date:'2026-06-28T09:30:00', note:'Transport' },
]

// Custom tooltip for charts
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl px-3 py-2 text-xs" style={{background:'#0F2040',border:'1px solid rgba(201,168,76,0.2)'}}>
      <div className="font-bold text-white mb-1">{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{color: p.color}}>{p.name}: {fmtRWF(p.value)}</div>
      ))}
    </div>
  )
}

export default function CustomerDashboard() {
  const [stats, setStats] = useState(MOCK_STATS)
  const [recentTx, setRecentTx] = useState(MOCK_RECENT_TX)
  const [balanceVisible, setBalanceVisible] = useState(false)
  const [showPinModal, setShowPinModal] = useState(false)
  const [pinLoading, setPinLoading] = useState(false)
  const [withdrawBlocked, setWithdrawBlocked] = useState(false)
  const [loading, setLoading] = useState(false)

  // In real app: fetch from API
  // useEffect(() => {
  //   api.get('/customer/stats').then(r => setStats(r.data))
  //   api.get('/customer/transactions?limit=5').then(r => setRecentTx(r.data))
  // }, [])

  const handleRevealBalance = () => {
    if (balanceVisible) { setBalanceVisible(false); return }
    setShowPinModal(true)
  }

  const handlePinConfirm = async (pin) => {
    setPinLoading(true)
    try {
      // await api.post('/auth/verify-pin', { pin })
      await new Promise(r => setTimeout(r, 1000)) // mock
      if (pin === '123456') { // mock correct PIN
        setBalanceVisible(true)
        setShowPinModal(false)
        toast.success('Balance revealed')
      } else {
        toast.error('Incorrect PIN')
      }
    } catch {
      toast.error('PIN verification failed')
    } finally {
      setPinLoading(false)
    }
  }

  const toggleWithdrawBlock = () => {
    setWithdrawBlocked(b => !b)
    toast.success(withdrawBlocked ? 'Withdrawal modal re-enabled' : 'Withdrawal modal blocked for 24h')
  }

  const txIcon = (type) => {
    const map = {
      receive: <ArrowDownLeft size={15} className="text-success"/>,
      send:    <ArrowUpRight size={15} className="text-danger"/>,
      deposit: <ArrowDownLeft size={15} className="text-success"/>,
      withdraw:<ArrowUpRight size={15} className="text-danger"/>,
      merchant:<Store size={15} className="text-gold"/>,
    }
    return map[type] || map.send
  }

  const txColor = (type) => ['receive','deposit'].includes(type) ? 'text-success' : 'text-danger'

  return (
    <DashboardLayout navItems={NAV_ITEMS} role="customer">

      {/* Page header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight">My Dashboard</h1>
          <p className="text-sm text-muted-2 mt-0.5">Welcome back — here's your financial overview</p>
        </div>
        <button onClick={toggleWithdrawBlock}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            withdrawBlocked
              ? 'bg-danger/10 text-danger border border-danger/25 hover:bg-danger/20'
              : 'bg-success/10 text-success border border-success/25 hover:bg-success/20'
          }`}>
          {withdrawBlocked ? <ShieldOff size={14}/> : <ShieldCheck size={14}/>}
          Withdraw {withdrawBlocked ? 'Blocked' : 'Enabled'}
        </button>
      </div>

      {/* BALANCE CARD */}
      <div className="rounded-card p-6 mb-6 relative overflow-hidden"
        style={{background:'linear-gradient(135deg,#162B55,#243F78)',border:'1px solid rgba(201,168,76,0.2)'}}>
        <div className="absolute -top-16 -right-16 w-52 h-52 rounded-full pointer-events-none"
          style={{background:'radial-gradient(circle,rgba(201,168,76,0.1),transparent)'}}/>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full pointer-events-none"
          style={{background:'radial-gradient(circle,rgba(74,158,255,0.06),transparent)'}}/>

        <div className="flex items-start justify-between relative">
          <div>
            <p className="text-xs font-semibold text-muted-2 uppercase tracking-widest mb-2">Available balance</p>
            <div className="flex items-end gap-3">
              {balanceVisible
                ? <span className="text-4xl font-black tracking-tight text-white">{fmtRWF(stats.balance)}</span>
                : <span className="text-4xl font-black tracking-tight text-white/30 select-none">RWF ••••••</span>
              }
            </div>
            <p className="text-xs text-muted-2 mt-2">Account · ••••7842 6113 30</p>
          </div>
          <button onClick={handleRevealBalance}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={{background:'rgba(201,168,76,0.12)',border:'1px solid rgba(201,168,76,0.25)',color:'#C9A84C'}}>
            {balanceVisible ? <EyeOff size={13}/> : <Eye size={13}/>}
            {balanceVisible ? 'Hide' : 'Reveal'}
          </button>
        </div>

        {/* Quick actions */}
        <div className="flex gap-3 mt-6 flex-wrap">
          {[
            { label:'Send Money', Icon: Send,          path:'/customer/send',     color:'#C9A84C' },
            { label:'Pay Merchant',Icon:Store,          path:'/customer/merchant', color:'#4A9EFF' },
            { label:'History',    Icon: History,        path:'/customer/history',  color:'#2DD4BF' },
          ].map(({label, Icon, path, color}) => (
            <a key={label} href={path}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all hover:opacity-80"
              style={{background:'rgba(240,244,255,0.07)',border:'1px solid rgba(240,244,255,0.08)',color}}>
              <Icon size={13}/> {label}
            </a>
          ))}
        </div>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Received"  value={fmtRWF(stats.totalReceived)}  icon={ArrowDownLeft} iconColor="text-success" iconBg="bg-success/10" trend={12}/>
        <StatCard title="Total Sent"      value={fmtRWF(stats.totalSent)}      icon={Send}          iconColor="text-danger"  iconBg="bg-danger/10"  trend={-5}/>
        <StatCard title="Total Deposited" value={fmtRWF(stats.totalDeposited)} icon={Wallet}        iconColor="text-gold"    iconBg="bg-gold/10"/>
        <StatCard title="Total Withdrawn" value={fmtRWF(stats.totalWithdrawn)} icon={ArrowUpRight}  iconColor="text-accent"  iconBg="bg-accent/10"/>
      </div>

      {/* CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">

        {/* Weekly activity bar chart */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm">Weekly Activity</h3>
              <p className="text-xs text-muted-2">Money sent vs received this week</p>
            </div>
            <Badge variant="success"><TrendingUp size={10}/> +12% vs last week</Badge>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={MOCK_WEEKLY} barSize={10} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(240,244,255,0.04)" vertical={false}/>
              <XAxis dataKey="day" tick={{fontSize:11,fill:'#7A9AC8'}} axisLine={false} tickLine={false}/>
              <YAxis tickFormatter={v => `${v/1000}k`} tick={{fontSize:10,fill:'#7A9AC8'}} axisLine={false} tickLine={false}/>
              <Tooltip content={<ChartTooltip/>}/>
              <Legend wrapperStyle={{fontSize:11,color:'#B8C8E8'}}/>
              <Bar dataKey="received" name="Received" fill="#2DD4BF" radius={[4,4,0,0]}/>
              <Bar dataKey="sent"     name="Sent"     fill="#F87171" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Transaction type pie */}
        <Card>
          <h3 className="font-bold text-sm mb-1">Transaction Mix</h3>
          <p className="text-xs text-muted-2 mb-4">This month breakdown</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={MOCK_TX_TYPES} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                dataKey="value" paddingAngle={3}>
                {MOCK_TX_TYPES.map((_, i) => <Cell key={i} fill={COLORS[i]}/>)}
              </Pie>
              <Tooltip formatter={(v) => `${v}%`} contentStyle={{background:'#0F2040',border:'1px solid rgba(201,168,76,0.2)',borderRadius:8,fontSize:11}}/>
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1.5 mt-2">
            {MOCK_TX_TYPES.map((t, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs text-muted">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{background:COLORS[i]}}/>
                {t.name} <span className="text-white font-semibold ml-auto">{t.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* TOP WITHDRAWAL REASONS + RECENT TX */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Top 5 Withdrawal Reasons */}
        <Card>
          <h3 className="font-bold text-sm mb-1">Top Withdrawal Reasons</h3>
          <p className="text-xs text-muted-2 mb-4">Your top 5 spending categories</p>
          <div className="space-y-3">
            {MOCK_REASONS.map((r, i) => {
              const maxAmt = MOCK_REASONS[0].amount
              const pct = Math.round((r.amount / maxAmt) * 100)
              return (
                <div key={i}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted font-medium flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold"
                        style={{background:COLORS[i]+'22',color:COLORS[i]}}>
                        {i+1}
                      </span>
                      {r.reason}
                    </span>
                    <span className="font-bold text-white">{fmtRWF(r.amount)}</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{background:'rgba(240,244,255,0.06)'}}>
                    <div className="h-full rounded-full transition-all" style={{width:`${pct}%`,background:COLORS[i]}}/>
                  </div>
                  <div className="text-[10px] text-muted-2 mt-0.5">{r.count} transactions</div>
                </div>
              )
            })}
          </div>
        </Card>

        {/* Recent Transactions */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm">Recent Transactions</h3>
              <p className="text-xs text-muted-2">Last 5 activities</p>
            </div>
            <a href="/customer/history" className="text-xs text-gold font-semibold hover:underline">View all</a>
          </div>
          <div className="space-y-3">
            {recentTx.map(tx => (
              <div key={tx.id} className="flex items-center gap-3 py-1">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{background: TX_COLORS[tx.type]?.bg || 'rgba(240,244,255,0.05)'}}>
                  {txIcon(tx.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">{tx.name}</div>
                  <div className="text-xs text-muted-2">{fmtDateTime(tx.date)}</div>
                </div>
                <div className={`text-sm font-bold ${txColor(tx.type)}`}>
                  {['receive','deposit'].includes(tx.type) ? '+' : '-'}{fmtRWF(tx.amount)}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* PIN Modal */}
      {showPinModal && (
        <PinModal
          title="Enter your PIN"
          sub="Enter your 6-digit PIN to reveal your balance"
          onClose={() => setShowPinModal(false)}
          onConfirm={handlePinConfirm}
          loading={pinLoading}/>
      )}
    </DashboardLayout>
  )
}