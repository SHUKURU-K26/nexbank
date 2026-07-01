import { useState } from 'react'
import {
  LayoutDashboard, ArrowDownLeft, ArrowUpRight,
  History, Settings, Search, CheckCircle, ArrowLeft,
  User, Wallet, AlertTriangle
} from 'lucide-react'
import { Card, Button, Alert, PinModal } from '../../components/ui'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { fmtRWF, fmtDateTime, calcWithdrawCharge } from '../../utils/helpers'
import api from '../../utils/api'
import toast from 'react-hot-toast'

const NAV_ITEMS = [
  { path: '/agent/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/agent/deposit',   label: 'Deposit',   icon: ArrowDownLeft },
  { path: '/agent/withdraw',  label: 'Withdraw',  icon: ArrowUpRight },
  { path: '/agent/history',   label: 'History',   icon: History },
  { path: '/agent/settings',  label: 'Settings',  icon: Settings },
]

const STEPS = ['Customer', 'Amount', 'Confirm', 'Success']

export default function AgentDepositPage() {
  const [step, setStep]           = useState(0)
  const [accountNum, setAccountNum] = useState('')
  const [customer, setCustomer]   = useState(null)
  const [amount, setAmount]       = useState('')
  const [searching, setSearching] = useState(false)
  const [searchErr, setSearchErr] = useState('')
  const [showPin, setShowPin]     = useState(false)
  const [pinLoading, setPinLoading] = useState(false)
  const [txRef, setTxRef]         = useState('')

  // Agent float (would come from auth context / API in real app)
  const agentFloat = 1_250_000

  const searchCustomer = async () => {
    if (accountNum.length < 14) { setSearchErr('Enter a valid 14-digit account number.'); return }
    setSearching(true); setSearchErr('')
    try {
      // const res = await api.get(`/agent/customer-lookup/${accountNum}`)
      await new Promise(r => setTimeout(r, 900))
      // Mock customer
      setCustomer({
        firstname: 'Alice', lastname: 'Uwimana',
        phone: '0781234567', gender: 'Female',
        accountNumber: accountNum,
        balance: 284500,
      })
      setStep(1)
    } catch (err) {
      setSearchErr(err.response?.data?.detail || 'Account not found. Check the number and try again.')
    } finally {
      setSearching(false)
    }
  }

  const handleAmountNext = () => {
    const amt = Number(amount)
    if (!amt || amt < 500) { toast.error('Minimum deposit amount is RWF 500.'); return }
    if (amt > agentFloat) { toast.error('Insufficient float balance for this deposit.'); return }
    setStep(2)
  }

  const handlePinConfirm = async (pin) => {
    setPinLoading(true)
    try {
      // const res = await api.post('/agent/deposit', {
      //   customerAccount: accountNum,
      //   amount: Number(amount),
      //   pin
      // })
      await new Promise(r => setTimeout(r, 1300))
      if (pin === '123456') {
        setTxRef('DEP' + Date.now().toString().slice(-8))
        setShowPin(false)
        setStep(3)
        toast.success('Deposit completed successfully!')
      } else {
        toast.error('Incorrect PIN. Try again.')
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Deposit failed. Try again.')
    } finally {
      setPinLoading(false)
    }
  }

  const reset = () => {
    setStep(0); setAccountNum(''); setCustomer(null)
    setAmount(''); setSearchErr(''); setTxRef('')
  }

  const amt = Number(amount) || 0
  const newFloat = agentFloat - amt

  return (
    <DashboardLayout navItems={NAV_ITEMS} role="agent">
      <div className="max-w-lg mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          {step > 0 && step < 3 && (
            <button onClick={() => setStep(s => s - 1)}
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{background:'rgba(240,244,255,0.05)',border:'1px solid rgba(240,244,255,0.07)'}}>
              <ArrowLeft size={16} className="text-muted"/>
            </button>
          )}
          <div>
            <h1 className="text-2xl font-black tracking-tight">Customer Deposit</h1>
            <p className="text-sm text-muted-2 mt-0.5">Deposit cash into a customer's account</p>
          </div>
        </div>

        {/* Float indicator */}
        {step < 3 && (
          <div className="flex items-center justify-between px-4 py-3 rounded-xl mb-5"
            style={{background:'rgba(74,158,255,0.06)',border:'1px solid rgba(74,158,255,0.18)'}}>
            <div className="flex items-center gap-2 text-xs text-muted-2">
              <Wallet size={13} className="text-accent"/> Your float balance
            </div>
            <span className="text-sm font-bold text-accent">{fmtRWF(agentFloat)}</span>
          </div>
        )}

        {/* Step indicators */}
        {step < 3 && (
          <div className="flex gap-2 mb-6">
            {['Customer','Amount','Confirm'].map((s, i) => (
              <div key={s} className="flex items-center gap-2 flex-1">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all ${
                  i < step ? 'bg-success text-navy' : i === step ? 'bg-gold text-navy' : 'bg-white/8 text-muted-2'
                }`}>
                  {i < step ? <CheckCircle size={12}/> : i + 1}
                </div>
                <span className={`text-xs font-medium ${i === step ? 'text-gold' : 'text-muted-2'}`}>{s}</span>
                {i < 2 && <div className="flex-1 h-px" style={{background: i < step ? 'rgba(45,212,191,0.2)' : 'rgba(240,244,255,0.06)'}}/>}
              </div>
            ))}
          </div>
        )}

        {/* STEP 0 — Account lookup */}
        {step === 0 && (
          <Card>
            <div className="flex items-center gap-2 mb-2">
              <User size={16} className="text-success"/>
              <h2 className="font-bold">Customer account number</h2>
            </div>
            <p className="text-xs text-muted-2 mb-5">
              Ask the customer for their 14-digit NexBank account number and enter it below.
            </p>
            {searchErr && <Alert variant="error" className="mb-4">{searchErr}</Alert>}
            <div className="flex gap-2">
              <input className="nb-input no-icon flex-1 font-mono tracking-wider" maxLength={14}
                placeholder="14-digit account number"
                value={accountNum}
                onChange={e => { setAccountNum(e.target.value.replace(/\D/g,'')); setSearchErr('') }}
                onKeyDown={e => e.key === 'Enter' && searchCustomer()}/>
              <Button loading={searching} onClick={searchCustomer} className="flex-shrink-0">
                <Search size={14}/> Find
              </Button>
            </div>
            <p className="text-xs text-muted-2 mt-2">{accountNum.length}/14 digits</p>
          </Card>
        )}

        {/* STEP 1 — Amount */}
        {step === 1 && customer && (
          <div className="space-y-4">
            {/* Customer preview */}
            <Card>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-success/10 border border-success/20 flex items-center justify-center text-success font-bold text-lg">
                  {customer.firstname[0]}{customer.lastname[0]}
                </div>
                <div className="flex-1">
                  <div className="font-bold">{customer.firstname} {customer.lastname}</div>
                  <div className="text-xs text-muted-2">{customer.phone} · ••••{accountNum.slice(-4)}</div>
                  <div className="text-xs text-muted-2 mt-0.5">Gender: {customer.gender}</div>
                </div>
                <CheckCircle size={18} className="text-success"/>
              </div>
            </Card>

            <Card>
              <h2 className="font-bold mb-4">Enter deposit amount</h2>
              <div className="relative mb-4">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted font-semibold text-sm">RWF</div>
                <input className="nb-input no-icon text-2xl font-black pl-16 py-4"
                  type="number" placeholder="0" min={500}
                  value={amount} onChange={e => setAmount(e.target.value)}/>
              </div>

              {/* Quick amounts */}
              <div className="flex gap-2 flex-wrap mb-5">
                {[10000, 20000, 50000, 100000, 200000].map(a => (
                  <button key={a} onClick={() => setAmount(String(a))}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:bg-success/20"
                    style={{background:'rgba(45,212,191,0.08)',border:'1px solid rgba(45,212,191,0.18)',color:'#2DD4BF'}}>
                    {fmtRWF(a)}
                  </button>
                ))}
              </div>

              {/* Float check */}
              {amt > 0 && (
                <div className={`p-3 rounded-xl mb-4 text-xs space-y-1.5 ${amt > agentFloat ? 'bg-danger/8 border border-danger/20' : 'bg-white/3 border border-white/6'}`}>
                  <div className="flex justify-between text-muted">
                    <span>Deposit amount</span>
                    <span className="text-success font-bold">+{fmtRWF(amt)}</span>
                  </div>
                  <div className="flex justify-between text-muted">
                    <span>Your current float</span>
                    <span className="text-white font-semibold">{fmtRWF(agentFloat)}</span>
                  </div>
                  <div className="h-px bg-white/6"/>
                  <div className="flex justify-between font-bold">
                    <span>Float after deposit</span>
                    <span className={amt > agentFloat ? 'text-danger' : 'text-accent'}>
                      {fmtRWF(Math.max(0, newFloat))}
                    </span>
                  </div>
                  {amt > agentFloat && (
                    <div className="flex items-center gap-1.5 text-danger pt-1">
                      <AlertTriangle size={11}/> Insufficient float for this deposit amount
                    </div>
                  )}
                </div>
              )}

              <Alert variant="info" className="mb-4">
                No fees are charged on deposits — the full amount goes to the customer.
              </Alert>

              <Button size="full" onClick={handleAmountNext} disabled={!amount || amt < 500 || amt > agentFloat}>
                <ArrowDownLeft size={14}/> Continue
              </Button>
            </Card>
          </div>
        )}

        {/* STEP 2 — Confirm */}
        {step === 2 && customer && (
          <Card>
            <h2 className="font-bold mb-5">Confirm deposit</h2>
            <div className="space-y-3 mb-5">
              {[
                ['Customer',     `${customer.firstname} ${customer.lastname}`],
                ['Phone',        customer.phone],
                ['Account',      `••••${accountNum.slice(-4)}`],
                ['Gender',       customer.gender],
                ['Deposit amount', fmtRWF(amt)],
                ['Fee',          'None'],
                ['Float after',  fmtRWF(newFloat)],
              ].map(([lbl, val]) => (
                <div key={lbl} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                  <span className="text-xs text-muted-2 font-medium">{lbl}</span>
                  <span className={`text-sm font-semibold ${
                    lbl === 'Deposit amount' ? 'text-success' :
                    lbl === 'Fee' ? 'text-success' :
                    lbl === 'Float after' ? 'text-accent' : ''
                  }`}>{val}</span>
                </div>
              ))}
            </div>
            <Alert variant="warn" className="mb-5">
              Enter your agent PIN to authorize. The customer will receive an instant notification.
            </Alert>
            <Button size="full" onClick={() => setShowPin(true)}>
              <ArrowDownLeft size={14}/> Deposit {fmtRWF(amt)}
            </Button>
          </Card>
        )}

        {/* STEP 3 — Success */}
        {step === 3 && (
          <Card className="text-center py-8">
            <div className="w-16 h-16 rounded-full border-2 border-success bg-success/8 flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={30} className="text-success"/>
            </div>
            <h2 className="text-xl font-black mb-1">Deposit successful!</h2>
            <p className="text-sm text-muted mb-1">
              <span className="text-success font-bold">+{fmtRWF(amt)}</span> deposited to{' '}
              <span className="text-white font-semibold">{customer?.firstname} {customer?.lastname}</span>
            </p>
            <p className="text-xs text-muted-2 mb-1">Customer has been notified via SMS and in-app.</p>
            <p className="text-xs text-muted-2 mb-6">
              Ref: <span className="font-mono text-gold">{txRef}</span> · Float remaining: <span className="text-accent font-semibold">{fmtRWF(newFloat)}</span>
            </p>
            <div className="flex gap-3 justify-center">
              <Button variant="ghost" size="sm" onClick={reset}>New deposit</Button>
              <Button size="sm" onClick={() => window.location.href='/agent/history'}>View history</Button>
            </div>
          </Card>
        )}

        {/* Agent PIN modal */}
        {showPin && (
          <PinModal
            title="Authorize deposit"
            sub={`Enter your agent PIN to deposit ${fmtRWF(amt)} to ${customer?.firstname} ${customer?.lastname}`}
            onClose={() => setShowPin(false)}
            onConfirm={handlePinConfirm}
            loading={pinLoading}
            extra={
              <div className="p-3 rounded-xl mb-4 text-xs"
                style={{background:'rgba(45,212,191,0.06)',border:'1px solid rgba(45,212,191,0.15)'}}>
                <div className="flex justify-between mb-1">
                  <span className="text-muted-2">Customer</span>
                  <span className="font-semibold">{customer?.firstname} {customer?.lastname}</span>
                </div>
                <div className="flex justify-between mb-1">
                  <span className="text-muted-2">Amount</span>
                  <span className="font-bold text-success">+{fmtRWF(amt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-2">Your float after</span>
                  <span className="font-semibold text-accent">{fmtRWF(newFloat)}</span>
                </div>
              </div>
            }/>
        )}
      </div>
    </DashboardLayout>
  )
}