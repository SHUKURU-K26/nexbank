import { useState, useMemo } from 'react'
import {
  LayoutDashboard, SendHorizonal, QrCode, History,
  Settings, ArrowDownLeft, ArrowUpRight, Send, Store,
  Search, Filter, Download, ChevronLeft, ChevronRight,
  Calendar, User, CreditCard, Clock, TrendingUp, TrendingDown
} from 'lucide-react'
import { Card, Badge, EmptyState } from '../../components/ui'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { fmtRWF, fmtDateTime } from '../../utils/helpers'

const NAV_ITEMS = [
  { path: '/customer/dashboard', label: 'Dashboard',    icon: LayoutDashboard },
  { path: '/customer/send',      label: 'Send',         icon: SendHorizonal },
  { path: '/customer/merchant',  label: 'Merchant',     icon: QrCode },
  { path: '/customer/history',   label: 'History',      icon: History },
  { path: '/customer/settings',  label: 'Settings',     icon: Settings },
]

// ---- MOCK DATA ----
const makeDeposits = () => [
  { id:'D001', date:'2026-06-30T10:22:00', agentName:'Jean Claude Niyomugabo', agentPhone:'0781234567', agentCode:'AGT-024', location:'Kigali - Kimihurura', amount:100000, balance:284500 },
  { id:'D002', date:'2026-06-28T14:05:00', agentName:'Marie Uwera',            agentPhone:'0721234567', agentCode:'AGT-011', location:'Kigali - Nyarugenge',  amount:50000,  balance:184500 },
  { id:'D003', date:'2026-06-25T09:30:00', agentName:'Pierre Habimana',        agentPhone:'0731234567', agentCode:'AGT-057', location:'Musanze',              amount:200000, balance:134500 },
  { id:'D004', date:'2026-06-20T16:45:00', agentName:'Jean Claude Niyomugabo', agentPhone:'0781234567', agentCode:'AGT-024', location:'Kigali - Kimihurura', amount:75000,  balance:334500 },
  { id:'D005', date:'2026-06-15T11:00:00', agentName:'Agnes Mukamana',         agentPhone:'0791234567', agentCode:'AGT-089', location:'Huye',                 amount:30000,  balance:259500 },
  { id:'D006', date:'2026-06-10T08:20:00', agentName:'Robert Nkurunziza',      agentPhone:'0781111111', agentCode:'AGT-033', location:'Rubavu',               amount:120000, balance:229500 },
  { id:'D007', date:'2026-06-05T13:15:00', agentName:'Marie Uwera',            agentPhone:'0721234567', agentCode:'AGT-011', location:'Kigali - Nyarugenge',  amount:45000,  balance:109500 },
  { id:'D008', date:'2026-05-30T10:00:00', agentName:'Pierre Habimana',        agentPhone:'0731234567', agentCode:'AGT-057', location:'Musanze',              amount:60000,  balance:64500  },
  { id:'D009', date:'2026-05-25T15:30:00', agentName:'Agnes Mukamana',         agentPhone:'0791234567', agentCode:'AGT-089', location:'Huye',                 amount:90000,  balance:4500   },
  { id:'D010', date:'2026-05-20T09:45:00', agentName:'Jean Claude Niyomugabo', agentPhone:'0781234567', agentCode:'AGT-024', location:'Kigali - Kimihurura', amount:80000,  balance:414500 },
  { id:'D011', date:'2026-05-15T12:00:00', agentName:'Robert Nkurunziza',      agentPhone:'0781111111', agentCode:'AGT-033', location:'Rubavu',               amount:55000,  balance:334500 },
  { id:'D012', date:'2026-05-10T14:30:00', agentName:'Marie Uwera',            agentPhone:'0721234567', agentCode:'AGT-011', location:'Kigali - Nyarugenge',  amount:40000,  balance:279500 },
]

const makeWithdrawals = () => [
  { id:'W001', date:'2026-06-29T09:30:00', agentName:'Jean Claude Niyomugabo', agentPhone:'0781234567', agentCode:'AGT-024', location:'Kigali - Kimihurura', amount:20000, charge:200,  reason:'Transport',       balance:264500 },
  { id:'W002', date:'2026-06-27T11:00:00', agentName:'Marie Uwera',            agentPhone:'0721234567', agentCode:'AGT-011', location:'Kigali - Nyarugenge',  amount:50000, charge:500,  reason:'School Fees',     balance:214000 },
  { id:'W003', date:'2026-06-22T14:20:00', agentName:'Pierre Habimana',        agentPhone:'0731234567', agentCode:'AGT-057', location:'Musanze',              amount:10000, charge:100,  reason:'Food',            balance:163500 },
  { id:'W004', date:'2026-06-18T08:50:00', agentName:'Agnes Mukamana',         agentPhone:'0791234567', agentCode:'AGT-089', location:'Huye',                 amount:30000, charge:300,  reason:'Medical',         balance:153400 },
  { id:'W005', date:'2026-06-12T16:10:00', agentName:'Robert Nkurunziza',      agentPhone:'0781111111', agentCode:'AGT-033', location:'Rubavu',               amount:15000, charge:200,  reason:'Utilities',       balance:123100 },
  { id:'W006', date:'2026-06-08T10:30:00', agentName:'Jean Claude Niyomugabo', agentPhone:'0781234567', agentCode:'AGT-024', location:'Kigali - Kimihurura', amount:25000, charge:300,  reason:'Transport',       balance:107900 },
  { id:'W007', date:'2026-06-03T13:45:00', agentName:'Marie Uwera',            agentPhone:'0721234567', agentCode:'AGT-011', location:'Kigali - Nyarugenge',  amount:8000,  charge:100,  reason:'Food',            balance:82600  },
  { id:'W008', date:'2026-05-28T09:00:00', agentName:'Pierre Habimana',        agentPhone:'0731234567', agentCode:'AGT-057', location:'Musanze',              amount:40000, charge:400,  reason:'Home Rent',       balance:74500  },
  { id:'W009', date:'2026-05-22T15:20:00', agentName:'Agnes Mukamana',         agentPhone:'0791234567', agentCode:'AGT-089', location:'Huye',                 amount:12000, charge:200,  reason:'Clothing',        balance:34100  },
  { id:'W010', date:'2026-05-17T11:30:00', agentName:'Robert Nkurunziza',      agentPhone:'0781111111', agentCode:'AGT-033', location:'Rubavu',               amount:5000,  charge:100,  reason:'Transport',       balance:21900  },
  { id:'W011', date:'2026-05-12T08:40:00', agentName:'Jean Claude Niyomugabo', agentPhone:'0781234567', agentCode:'AGT-024', location:'Kigali - Kimihurura', amount:18000, charge:200,  reason:'School Supplies', balance:16800  },
]

const makeSent = () => [
  { id:'S001', date:'2026-06-30T08:10:00', recipientName:'Bob Nkurunziza',   recipientPhone:'0789876543', recipientAccount:'12345678901234', amount:15000, note:'Lunch split',    balance:269500 },
  { id:'S002', date:'2026-06-28T17:00:00', recipientName:'Grace Igiraneza',  recipientPhone:'0731234999', recipientAccount:'98765432109876', amount:30000, note:'Grocery share',  balance:239500 },
  { id:'S003', date:'2026-06-25T12:30:00', recipientName:'Eric Mugisha',     recipientPhone:'0781122334', recipientAccount:'11223344556677', amount:5000,  note:'Coffee',         balance:234500 },
  { id:'S004', date:'2026-06-22T09:15:00', recipientName:'Diane Uwamahoro',  recipientPhone:'0729988776', recipientAccount:'99887766554433', amount:50000, note:'School fees',    balance:229500 },
  { id:'S005', date:'2026-06-18T14:45:00', recipientName:'Bob Nkurunziza',   recipientPhone:'0789876543', recipientAccount:'12345678901234', amount:8000,  note:'Transport',      balance:179500 },
  { id:'S006', date:'2026-06-14T10:00:00', recipientName:'Frank Bizimana',   recipientPhone:'0783344556', recipientAccount:'33445566778899', amount:20000, note:'Shared rent',    balance:171500 },
  { id:'S007', date:'2026-06-10T16:30:00', recipientName:'Grace Igiraneza',  recipientPhone:'0731234999', recipientAccount:'98765432109876', amount:12000, note:'Dinner',         balance:151500 },
  { id:'S008', date:'2026-06-05T08:00:00', recipientName:'Eric Mugisha',     recipientPhone:'0781122334', recipientAccount:'11223344556677', amount:25000, note:'Project share',  balance:139500 },
  { id:'S009', date:'2026-05-30T13:20:00', recipientName:'Diane Uwamahoro',  recipientPhone:'0729988776', recipientAccount:'99887766554433', amount:7000,  note:'',               balance:114500 },
  { id:'S010', date:'2026-05-25T11:10:00', recipientName:'Bob Nkurunziza',   recipientPhone:'0789876543', recipientAccount:'12345678901234', amount:18000, note:'Loan repay',     balance:107500 },
  { id:'S011', date:'2026-05-20T09:30:00', recipientName:'Frank Bizimana',   recipientPhone:'0783344556', recipientAccount:'33445566778899', amount:35000, note:'Equipment',      balance:89500  },
]

const makeReceived = () => [
  { id:'R001', date:'2026-06-30T10:22:00', senderName:'Alice Uwimana',    senderPhone:'0781234567', senderAccount:'44556677889900', amount:50000,  note:'Salary advance', balance:334500 },
  { id:'R002', date:'2026-06-27T14:30:00', senderName:'Company Ltd',      senderPhone:'0722334455', senderAccount:'55667788990011', amount:120000, note:'Monthly salary', balance:284500 },
  { id:'R003', date:'2026-06-23T09:00:00', senderName:'Bob Nkurunziza',   senderPhone:'0789876543', senderAccount:'12345678901234', amount:8000,   note:'Refund',         balance:164500 },
  { id:'R004', date:'2026-06-20T16:15:00', senderName:'Alice Uwimana',    senderPhone:'0781234567', senderAccount:'44556677889900', amount:15000,  note:'Food money',     balance:156500 },
  { id:'R005', date:'2026-06-16T11:30:00', senderName:'Grace Igiraneza',  senderPhone:'0731234999', senderAccount:'98765432109876', amount:30000,  note:'Shared bill',    balance:141500 },
  { id:'R006', date:'2026-06-12T08:45:00', senderName:'Company Ltd',      senderPhone:'0722334455', senderAccount:'55667788990011', amount:10000,  note:'Bonus',          balance:111500 },
  { id:'R007', date:'2026-06-08T15:00:00', senderName:'Eric Mugisha',     senderPhone:'0781122334', senderAccount:'11223344556677', amount:5000,   note:'Coffee refund',  balance:101500 },
  { id:'R008', date:'2026-06-03T10:20:00', senderName:'Alice Uwimana',    senderPhone:'0781234567', senderAccount:'44556677889900', amount:45000,  note:'Rent share',     balance:96500  },
  { id:'R009', date:'2026-05-29T14:00:00', senderName:'Bob Nkurunziza',   senderPhone:'0789876543', senderAccount:'12345678901234', amount:12000,  note:'',               balance:51500  },
  { id:'R010', date:'2026-05-24T09:30:00', senderName:'Company Ltd',      senderPhone:'0722334455', senderAccount:'55667788990011', amount:120000, note:'Monthly salary', balance:39500  },
  { id:'R011', date:'2026-05-19T13:45:00', senderName:'Grace Igiraneza',  senderPhone:'0731234999', senderAccount:'98765432109876', amount:18000,  note:'Event share',    balance:419500 },
]

// ---- HELPERS ----
const DAY_NAMES = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const getDayName = (dateStr) => DAY_NAMES[new Date(dateStr).getDay()]

const PAGE_SIZE = 10

const STATUS_BADGE = {
  deposit:  <Badge variant="success">Deposited</Badge>,
  withdraw: <Badge variant="danger">Withdrawn</Badge>,
  sent:     <Badge variant="danger">Sent</Badge>,
  received: <Badge variant="success">Received</Badge>,
}

// ---- COLUMN DEFINITIONS ----
const COLUMNS = {
  deposited: [
    { key:'id',          label:'Ref #',       w:'w-24' },
    { key:'date',        label:'Date & Time', w:'w-44' },
    { key:'day',         label:'Day',         w:'w-24' },
    { key:'agentName',   label:'Agent Name',  w:'w-40' },
    { key:'agentCode',   label:'Agent Code',  w:'w-28' },
    { key:'location',    label:'Location',    w:'w-40' },
    { key:'amount',      label:'Amount',      w:'w-32', right:true },
    { key:'balance',     label:'Balance After',w:'w-36',right:true },
  ],
  withdrawn: [
    { key:'id',          label:'Ref #',       w:'w-24' },
    { key:'date',        label:'Date & Time', w:'w-44' },
    { key:'day',         label:'Day',         w:'w-24' },
    { key:'agentName',   label:'Agent Name',  w:'w-40' },
    { key:'agentCode',   label:'Agent Code',  w:'w-28' },
    { key:'reason',      label:'Reason',      w:'w-36' },
    { key:'amount',      label:'Amount',      w:'w-28', right:true },
    { key:'charge',      label:'Charge',      w:'w-24', right:true },
    { key:'balance',     label:'Balance After',w:'w-36',right:true },
  ],
  sent: [
    { key:'id',               label:'Ref #',          w:'w-24' },
    { key:'date',             label:'Date & Time',    w:'w-44' },
    { key:'day',              label:'Day',            w:'w-24' },
    { key:'recipientName',    label:'Recipient',      w:'w-40' },
    { key:'recipientPhone',   label:'Phone',          w:'w-32' },
    { key:'recipientAccount', label:'Account',        w:'w-40' },
    { key:'note',             label:'Note',           w:'w-36' },
    { key:'amount',           label:'Amount',         w:'w-32', right:true },
    { key:'balance',          label:'Balance After',  w:'w-36', right:true },
  ],
  received: [
    { key:'id',            label:'Ref #',         w:'w-24' },
    { key:'date',          label:'Date & Time',   w:'w-44' },
    { key:'day',           label:'Day',           w:'w-24' },
    { key:'senderName',    label:'Sender',        w:'w-40' },
    { key:'senderPhone',   label:'Phone',         w:'w-32' },
    { key:'senderAccount', label:'Account',       w:'w-40' },
    { key:'note',          label:'Note',          w:'w-36' },
    { key:'amount',        label:'Amount',        w:'w-32', right:true },
    { key:'balance',       label:'Balance After', w:'w-36', right:true },
  ],
}

const TAB_META = [
  { id:'deposited', label:'Deposited',  Icon: ArrowDownLeft, color:'text-success', badgeVariant:'success' },
  { id:'withdrawn', label:'Withdrawn',  Icon: ArrowUpRight,  color:'text-danger',  badgeVariant:'danger'  },
  { id:'sent',      label:'Sent',       Icon: Send,          color:'text-danger',  badgeVariant:'danger'  },
  { id:'received',  label:'Received',   Icon: ArrowDownLeft, color:'text-success', badgeVariant:'success' },
]

// ---- CELL RENDERER ----
function CellValue({ col, row, tab }) {
  switch(col.key) {
    case 'date':
      return <span className="whitespace-nowrap">{fmtDateTime(row.date)}</span>
    case 'day':
      return <span className="font-medium">{getDayName(row.date)}</span>
    case 'amount':
      return (
        <span className={`font-bold ${['sent','withdrawn'].includes(tab)?'text-danger':'text-success'}`}>
          {['sent','withdrawn'].includes(tab)?'-':'+'}
          {fmtRWF(row.amount)}
        </span>
      )
    case 'balance':
      return <span className="font-semibold text-gold">{fmtRWF(row.balance)}</span>
    case 'charge':
      return <span className="text-warn font-semibold">{fmtRWF(row.charge)}</span>
    case 'agentCode':
      return <span className="font-mono text-xs text-muted-2">{row.agentCode}</span>
    case 'recipientAccount': case 'senderAccount':
      return <span className="font-mono text-xs text-muted-2">••••{row[col.key]?.slice(-4)}</span>
    case 'note':
      return <span className="text-muted-2 italic">{row[col.key] || '—'}</span>
    case 'id':
      return <span className="font-mono text-xs text-gold/70">{row.id}</span>
    default:
      return <span>{row[col.key] || '—'}</span>
  }
}

// ---- MOBILE CARD ----
function MobileCard({ row, tab }) {
  const isCredit = ['deposited','received'].includes(tab)
  const amtColor = isCredit ? 'text-success' : 'text-danger'
  const IconComp = isCredit ? ArrowDownLeft : ArrowUpRight

  const primaryName = row.agentName || row.recipientName || row.senderName || '—'
  const primaryPhone = row.agentPhone || row.recipientPhone || row.senderPhone || '—'
  const subLine = row.location || row.note || row.reason || ''

  return (
    <div className="flex items-start gap-3 py-3.5 border-b border-white/5 last:border-0">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${isCredit?'bg-success/10':'bg-danger/10'}`}>
        <IconComp size={15} className={amtColor}/>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-semibold truncate">{primaryName}</p>
            <p className="text-xs text-muted-2">{primaryPhone}</p>
          </div>
          <span className={`text-sm font-bold flex-shrink-0 ${amtColor}`}>
            {isCredit?'+':'-'}{fmtRWF(row.amount)}
          </span>
        </div>
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          <span className="text-[10px] text-muted-2 flex items-center gap-1">
            <Clock size={9}/> {fmtDateTime(row.date)}
          </span>
          {subLine && <span className="text-[10px] text-muted-2 italic truncate">{subLine}</span>}
          {row.charge && <span className="text-[10px] text-warn">Charge: {fmtRWF(row.charge)}</span>}
        </div>
        <div className="text-[10px] text-muted-2 mt-0.5 flex items-center gap-2">
          <span className="font-mono text-gold/60">{row.id}</span>
          <span>·</span>
          <span>{getDayName(row.date)}</span>
          {row.balance && <><span>·</span><span>Bal: <span className="text-gold font-semibold">{fmtRWF(row.balance)}</span></span></>}
        </div>
      </div>
    </div>
  )
}

// ---- PAGINATION ----
function Pagination({ page, total, pageSize, onChange }) {
  const totalPages = Math.ceil(total / pageSize)
  if (totalPages <= 1) return null

  const pages = []
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
      pages.push(i)
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...')
    }
  }

  return (
    <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5">
      <p className="text-xs text-muted-2">
        Showing <span className="text-white font-semibold">{Math.min((page-1)*pageSize+1, total)}–{Math.min(page*pageSize, total)}</span> of <span className="text-white font-semibold">{total}</span>
      </p>
      <div className="flex items-center gap-1">
        <button onClick={() => onChange(page-1)} disabled={page===1}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-2 hover:text-white hover:bg-white/8 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
          <ChevronLeft size={14}/>
        </button>
        {pages.map((p, i) => (
          p === '...'
            ? <span key={i} className="w-8 text-center text-xs text-muted-2">…</span>
            : <button key={p} onClick={() => onChange(p)}
                className={`w-8 h-8 rounded-lg text-xs font-semibold transition-all ${
                  p === page ? 'bg-gold/15 text-gold border border-gold/25' : 'text-muted-2 hover:text-white hover:bg-white/8'
                }`}>
                {p}
              </button>
        ))}
        <button onClick={() => onChange(page+1)} disabled={page===totalPages}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-2 hover:text-white hover:bg-white/8 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
          <ChevronRight size={14}/>
        </button>
      </div>
    </div>
  )
}

// ---- MAIN COMPONENT ----
export default function HistoryPage() {
  const [tab, setTab] = useState('deposited')
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  const ALL_DATA = {
    deposited: makeDeposits(),
    withdrawn: makeWithdrawals(),
    sent:      makeSent(),
    received:  makeReceived(),
  }

  const filtered = useMemo(() => {
    let data = ALL_DATA[tab]
    if (search) {
      const q = search.toLowerCase()
      data = data.filter(r =>
        Object.values(r).some(v => String(v).toLowerCase().includes(q))
      )
    }
    if (dateFrom) data = data.filter(r => new Date(r.date) >= new Date(dateFrom))
    if (dateTo)   data = data.filter(r => new Date(r.date) <= new Date(dateTo + 'T23:59:59'))
    return data
  }, [tab, search, dateFrom, dateTo])

  const paginated = useMemo(() =>
    filtered.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE),
  [filtered, page])

  const switchTab = (t) => { setTab(t); setPage(1) }
  const switchPage = (p) => { setPage(p); window.scrollTo({top:0,behavior:'smooth'}) }

  const tabTotal = (t) => ALL_DATA[t].length

  const currentMeta = TAB_META.find(t => t.id === tab)

  const totalAmt = filtered.reduce((s, r) => s + r.amount, 0)

  return (
    <DashboardLayout navItems={NAV_ITEMS} role="customer">

      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight">Transaction History</h1>
          <p className="text-sm text-muted-2 mt-0.5">Complete record of all your banking activity</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-muted hover:text-white transition-all"
          style={{background:'rgba(240,244,255,0.05)',border:'1px solid rgba(240,244,255,0.07)'}}>
          <Download size={13}/> Export CSV
        </button>
      </div>

      {/* TABS */}
      <div className="flex gap-1.5 mb-5 overflow-x-auto pb-1 scrollbar-hide">
        {TAB_META.map(({ id, label, Icon, color, badgeVariant }) => (
          <button key={id} onClick={() => switchTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex-shrink-0 ${
              tab === id
                ? 'text-white bg-surface border border-white/10'
                : 'text-muted-2 hover:text-white hover:bg-white/5'
            }`}>
            <Icon size={13} className={tab === id ? color : ''}/>
            {label}
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
              tab === id ? 'bg-gold/15 text-gold' : 'bg-white/8 text-muted-2'
            }`}>
              {tabTotal(id)}
            </span>
          </button>
        ))}
      </div>

      {/* SEARCH + FILTER BAR */}
      <Card className="mb-4 p-4">
        <div className="flex gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[180px]">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-2 pointer-events-none"/>
            <input className="nb-input text-xs py-2" placeholder={`Search ${tab} transactions...`}
              value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}/>
          </div>
          <button onClick={() => setShowFilters(f => !f)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              showFilters ? 'bg-gold/15 text-gold border border-gold/25' : 'bg-white/5 text-muted hover:text-white border border-white/8'
            }`}>
            <Filter size={12}/> Filters {(dateFrom||dateTo) && <span className="w-1.5 h-1.5 rounded-full bg-gold"/>}
          </button>
        </div>

        {showFilters && (
          <div className="flex gap-3 mt-3 flex-wrap pt-3 border-t border-white/6">
            <div className="flex-1 min-w-[140px]">
              <label className="block text-[10px] font-semibold text-muted-2 mb-1">From date</label>
              <input type="date" className="nb-input no-icon text-xs py-2"
                value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1) }}/>
            </div>
            <div className="flex-1 min-w-[140px]">
              <label className="block text-[10px] font-semibold text-muted-2 mb-1">To date</label>
              <input type="date" className="nb-input no-icon text-xs py-2"
                value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1) }}/>
            </div>
            {(dateFrom||dateTo) && (
              <button onClick={() => { setDateFrom(''); setDateTo(''); setPage(1) }}
                className="text-xs text-danger hover:underline self-end pb-2">
                Clear dates
              </button>
            )}
          </div>
        )}
      </Card>

      {/* SUMMARY ROW */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        {[
          { label:'Total records', val: filtered.length, Icon: CreditCard },
          { label:`Total ${tab}`,  val: fmtRWF(totalAmt), Icon: currentMeta.Icon, color: currentMeta.color },
          { label:'Current page',  val: `${page} / ${Math.ceil(filtered.length/PAGE_SIZE)||1}`, Icon: History },
        ].map(({label, val, Icon, color}) => (
          <div key={label} className="rounded-xl p-3 text-center"
            style={{background:'rgba(22,43,85,0.4)',border:'1px solid rgba(240,244,255,0.05)'}}>
            <Icon size={14} className={`mx-auto mb-1 ${color||'text-muted-2'}`}/>
            <div className="text-sm font-bold text-white">{val}</div>
            <div className="text-[10px] text-muted-2 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* ---- DESKTOP TABLE ---- */}
      <Card className="hidden md:block p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr style={{background:'rgba(10,22,40,0.6)',borderBottom:'1px solid rgba(240,244,255,0.06)'}}>
                {COLUMNS[tab].map(col => (
                  <th key={col.key}
                    className={`px-4 py-3 font-semibold text-muted-2 whitespace-nowrap ${col.right?'text-right':'text-left'} ${col.w}`}>
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={COLUMNS[tab].length} className="py-16 text-center text-muted-2">
                  No {tab} transactions found.
                </td></tr>
              ) : paginated.map((row, i) => (
                <tr key={row.id}
                  className="border-b border-white/4 hover:bg-white/3 transition-colors"
                  style={{background: i%2===0?'transparent':'rgba(240,244,255,0.01)'}}>
                  {COLUMNS[tab].map(col => (
                    <td key={col.key} className={`px-4 py-3 ${col.right?'text-right':''}`}>
                      <CellValue col={col} row={row} tab={tab}/>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3">
          <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={switchPage}/>
        </div>
      </Card>

      {/* ---- MOBILE CARDS ---- */}
      <Card className="md:hidden p-4">
        {paginated.length === 0
          ? <EmptyState icon={History} title={`No ${tab} transactions`} sub="Try adjusting your search or filters"/>
          : paginated.map(row => <MobileCard key={row.id} row={row} tab={tab}/>)
        }
        <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={switchPage}/>
      </Card>

    </DashboardLayout>
  )
}