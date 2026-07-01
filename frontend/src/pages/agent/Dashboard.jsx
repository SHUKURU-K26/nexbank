import { useState } from 'react'
import {
  LayoutDashboard, ArrowDownLeft, ArrowUpRight, History,
  Settings, Wallet, TrendingUp, TrendingDown, Users,
  Eye, EyeOff, FileText, ArrowDownRight, ArrowUpLeft
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, CartesianGrid, Legend, LineChart, Line
} from 'recharts'
import { Card, StatCard, Badge, PinModal } from '../../components/ui'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { fmtRWF, fmtDateTime } from '../../utils/helpers'
import toast from 'react-hot-toast'

export const AGENT_NAV = [
  { path: '/agent/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/agent/deposit',   label: 'Deposit',   icon: ArrowDownLeft },
  { path: '/agent/withdraw',  label: 'Withdraw',  icon: ArrowUpRight },
  { path: '/agent/history',   label: 'History',   icon: History },
  { path: '/agent/settings',  label: 'Settings',  icon: Settings },
]

const COLORS = ['#C9A84C', '#4A9EFF', '#2DD4BF', '#F87171', '#A78BFA']

const WEEKLY_DATA = [
  { day: 'Mon', deposited: 450000, withdrawn: 120000 },
  { day: 'Tue', deposited: 320000, withdrawn: 200000 },
  { day: 'Wed', deposited: 580000, withdrawn: 95000  },
  { day: 'Thu', deposited: 210000, withdrawn: 310000 },
  { day: 'Fri', deposited: 760000, withdrawn: 180000 },
  { day: 'Sat', deposited: 430000, withdrawn: 250000 },
  { day: 'Sun', deposited: 150000, withdrawn: 80000  },
]

const GENDER_DATA = [
  { name: 'Male',   deposits: 58, withdrawals: 42 },
  { name: 'Female', deposits: 42, withdrawals: 58 },
]

const GENDER_PIE_DEP = [
  { name: 'Male',   value: 58 },
  { name: 'Female', value: 42 },
]
const GENDER_PIE_WIT = [
  { name: 'Male',   value: 42 },
  { name: 'Female', value: 58 },
]

const RECENT_TX = [
  { id:'AT001', type:'deposit',  customer:'Alice Uwimana',   phone:'0781234567', account:'••••7842', amount:100000, date:'2026-06-30T10:22:00' },
  { id:'AT002', type:'withdraw', customer:'Bob Nkurunziza',  phone:'0789876543', account:'••••9012', amount:25000,  date:'2026-06-30T09:15:00' },
  { id:'AT003', type:'deposit',  customer:'Grace Igiraneza', phone:'0731234999', account:'••••3456', amount:50000,  date:'2026-06-29T16:40:00' },
  { id:'AT004', type:'withdraw', customer:'Eric Mugisha',    phone:'0781122334', account:'••••5678', amount:15000,  date:'2026-06-29T14:10:00' },
  { id:'AT005', type:'deposit',  customer:'Diane Uwamahoro', phone:'0729988776', account:'••••2233', amount:200000, date:'2026-06-28T11:30:00' },
]

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl px-3 py-2 text-xs" style={{background:'#0F2040',border:'1px solid rgba(201,168,76,0.2)'}}>
      <div className="font-bold text-white mb-1">{label}</div>
      {payload.map((p,i) => <div key={i} style={{color:p.color}}>{p.name}: {fmtRWF(p.value)}</div>)}
    </div>
  )
}

export default function AgentDashboard() {
  const [floatVisible, setFloatVisible] = useState(false)
  const [showPin, setShowPin] = useState(false)
  const [pinLoading, setPinLoading] = useState(false)

  const float = 1_250_000

  const handleReveal = () => {
    if (floatVisible) { setFloatVisible(false); return }
    setShowPin(true)
  }

  const handlePin = async (pin) => {
    setPinLoading(true)
    await new Promise(r => setTimeout(r, 900))
    setPinLoading(false)
    if (pin === '123456') { setFloatVisible(true); setShowPin(false); toast.success('Float revealed') }
    else toast.error('Incorrect PIN')
  }

  return (
    <DashboardLayout navItems={AGENT_NAV} role="agent">

      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight">Agent Dashboard</h1>
          <p className="text-sm text-muted-2 mt-0.5">Your weekly performance overview</p>
        </div>
        <a href="/agent/history"
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all hover:opacity-80"
          style={{background:'rgba(74,158,255,0.08)',border:'1px solid rgba(74,158,255,0.2)',color:'#4A9EFF'}}>
          <FileText size={13}/> Generate PDF Report
        </a>
      </div>

      {/* FLOAT CARD */}
      <div className="rounded-card p-6 mb-6 relative overflow-hidden"
        style={{background:'linear-gradient(135deg,#162B55,#243F78)',border:'1px solid rgba(74,158,255,0.25)'}}>
        <div className="absolute -top-16 -right-16 w-52 h-52 rounded-full pointer-events-none"
          style={{background:'radial-gradient(circle,rgba(74,158,255,0.1),transparent)'}}/>
        <div className="flex items-start justify-between relative">
          <div>
            <p className="text-xs font-semibold text-muted-2 uppercase tracking-widest mb-2">My Float Balance</p>
            {floatVisible
              ? <span className="text-4xl font-black tracking-tight">{fmtRWF(float)}</span>
              : <span className="text-4xl font-black text-white/30 select-none">RWF ••••••</span>}
            <p className="text-xs text-muted-2 mt-2">Agent code · AGT-024 · Kigali - Kimihurura</p>
          </div>
          <button onClick={handleReveal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold"
            style={{background:'rgba(74,158,255,0.12)',border:'1px solid rgba(74,158,255,0.25)',color:'#4A9EFF'}}>
            {floatVisible ? <EyeOff size={13}/> : <Eye size={13}/>}
            {floatVisible ? 'Hide' : 'Reveal'}
          </button>
        </div>

        {/* Quick actions */}
        <div className="flex gap-3 mt-5 flex-wrap">
          {[
            { label:'Deposit',  Icon: ArrowDownLeft, path:'/agent/deposit',  color:'#2DD4BF' },
            { label:'Withdraw', Icon: ArrowUpRight,  path:'/agent/withdraw', color:'#F87171' },
            { label:'History',  Icon: History,        path:'/agent/history',  color:'#C9A84C' },
          ].map(({label, Icon, path, color}) => (
            <a key={label} href={path}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold hover:opacity-80 transition-all"
              style={{background:'rgba(240,244,255,0.07)',border:'1px solid rgba(240,244,255,0.08)',color}}>
              <Icon size={13}/> {label}
            </a>
          ))}
        </div>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="This Week Deposits"    value={fmtRWF(2_900_000)} icon={ArrowDownLeft} iconColor="text-success" iconBg="bg-success/10" trend={18}/>
        <StatCard title="This Week Withdrawals" value={fmtRWF(1_235_000)} icon={ArrowUpRight}  iconColor="text-danger"  iconBg="bg-danger/10"  trend={-4}/>
        <StatCard title="Highest Deposit"       value={fmtRWF(760_000)}   icon={TrendingUp}    iconColor="text-gold"    iconBg="bg-gold/10"    sub="Friday"/>
        <StatCard title="Highest Withdrawal"    value={fmtRWF(310_000)}   icon={TrendingDown}  iconColor="text-accent"  iconBg="bg-accent/10"  sub="Thursday"/>
      </div>

      {/* CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">

        {/* Weekly bar chart */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm">Weekly Transactions</h3>
              <p className="text-xs text-muted-2">Deposits vs withdrawals this week</p>
            </div>
            <Badge variant="success"><TrendingUp size={10}/> +18% deposits</Badge>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={WEEKLY_DATA} barSize={10} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(240,244,255,0.04)" vertical={false}/>
              <XAxis dataKey="day" tick={{fontSize:11,fill:'#7A9AC8'}} axisLine={false} tickLine={false}/>
              <YAxis tickFormatter={v=>`${v/1000}k`} tick={{fontSize:10,fill:'#7A9AC8'}} axisLine={false} tickLine={false}/>
              <Tooltip content={<ChartTooltip/>}/>
              <Legend wrapperStyle={{fontSize:11,color:'#B8C8E8'}}/>
              <Bar dataKey="deposited"  name="Deposited"  fill="#2DD4BF" radius={[4,4,0,0]}/>
              <Bar dataKey="withdrawn"  name="Withdrawn"  fill="#F87171" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Customer gender pie */}
        <Card>
          <h3 className="font-bold text-sm mb-1">Customer Gender</h3>
          <p className="text-xs text-muted-2 mb-3">Deposits this week</p>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={GENDER_PIE_DEP} cx="50%" cy="50%" innerRadius={40} outerRadius={62}
                dataKey="value" paddingAngle={4}>
                <Cell fill="#4A9EFF"/>
                <Cell fill="#F87171"/>
              </Pie>
              <Tooltip formatter={v=>`${v}%`} contentStyle={{background:'#0F2040',border:'1px solid rgba(201,168,76,0.2)',borderRadius:8,fontSize:11}}/>
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-around mt-2">
            {[['Male','#4A9EFF','58%'],['Female','#F87171','42%']].map(([lbl,color,pct])=>(
              <div key={lbl} className="text-center">
                <div className="w-2.5 h-2.5 rounded-full mx-auto mb-1" style={{background:color}}/>
                <div className="text-xs text-muted-2">{lbl}</div>
                <div className="text-sm font-bold" style={{color}}>{pct}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* RECENT TRANSACTIONS */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-sm">Recent Transactions</h3>
            <p className="text-xs text-muted-2">Your last 5 customer transactions</p>
          </div>
          <a href="/agent/history" className="text-xs text-gold font-semibold hover:underline">View all</a>
        </div>
        <div className="space-y-3">
          {RECENT_TX.map(tx => {
            const isDeposit = tx.type === 'deposit'
            return (
              <div key={tx.id} className="flex items-center gap-3 py-1">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${isDeposit?'bg-success/10':'bg-danger/10'}`}>
                  {isDeposit ? <ArrowDownLeft size={15} className="text-success"/> : <ArrowUpRight size={15} className="text-danger"/>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold truncate">{tx.customer}</span>
                    <Badge variant={isDeposit?'success':'danger'}>{isDeposit?'Deposit':'Withdraw'}</Badge>
                  </div>
                  <div className="text-xs text-muted-2">{tx.phone} · {tx.account} · {fmtDateTime(tx.date)}</div>
                </div>
                <div className={`text-sm font-bold flex-shrink-0 ${isDeposit?'text-success':'text-danger'}`}>
                  {isDeposit?'+':'-'}{fmtRWF(tx.amount)}
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      {showPin && <PinModal title="Reveal float balance" sub="Enter your PIN to view your float"
        onClose={()=>setShowPin(false)} onConfirm={handlePin} loading={pinLoading}/>}
    </DashboardLayout>
  )
}