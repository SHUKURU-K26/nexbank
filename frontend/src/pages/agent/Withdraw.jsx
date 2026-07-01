import { useState } from 'react'
import {
  LayoutDashboard, ArrowDownLeft, ArrowUpRight,
  History, Settings, Search, CheckCircle, ArrowLeft,
  User, Wallet, AlertTriangle, ShieldAlert
} from 'lucide-react'
import { Card, Button, Alert, Modal, ModalHead, PinModal } from '../../components/ui'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { fmtRWF, calcWithdrawCharge } from '../../utils/helpers'
import toast from 'react-hot-toast'

const NAV_ITEMS = [
  { path: '/agent/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/agent/deposit',   label: 'Deposit',   icon: ArrowDownLeft },
  { path: '/agent/withdraw',  label: 'Withdraw',  icon: ArrowUpRight },
  { path: '/agent/history',   label: 'History',   icon: History },
  { path: '/agent/settings',  label: 'Settings',  icon: Settings },
]

// Customer PIN authorization modal — pops up on customer's side
function CustomerAuthModal({ customer, amount, charge, agentName, agentPhone, onClose, onSuccess }) {
  const [pin, setPin] = useState(['','','','','',''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const refs = { current: [] }

  const handleChange = (i, val) => {
    if (val && !/^\d$/.test(val)) return
    const n = [...pin]; n[i] = val; setPin(n)
    if (val && i < 5) refs.current[i+1]?.focus()
  }
  const handleKey = (i, e) => {
    if (e.key === 'Backspace' && !pin[i] && i > 0) {
      refs.current[i-1]?.focus()
      const n = [...pin]; n[i-1] = ''; setPin(n)
    }
  }

  const confirm = async () => {
    const code = pin.join('')
    if (code.length < 6) { setError('Enter your full 6-digit PIN.'); return }
    setLoading(true)
    try {
      // await api.post('/agent/verify-customer-pin', { customerAccount: customer.accountNumber, pin: code })
      await new Promise(r => setTimeout(r, 1200))
      if (code === '123456') { onSuccess(code) }
      else { setError('Incorrect PIN. Please try again.'); setPin(['','','','','','']) }
    } catch { setError('PIN verification failed.') }
    finally { setLoading(false) }
  }

  return (
    <Modal onClose={onClose} maxWidth="max-w-sm">
      <ModalHead
        title="Authorize withdrawal"
        sub="This request was sent by your agent"
        iconEl={
          <div className="w-12 h-12 rounded-2xl bg-danger/10 border border-danger/25 flex items-center justify-center mx-auto mb-3">
            <ShieldAlert size={22} className="text-danger"/>
          </div>
        }/>
      <div className="px-8 pb-8 pt-3">
        {/* Agent info */}
        <div className="p-3 rounded-xl mb-4 text-xs space-y-1.5"
          style={{background:'rgba(248,113,113,0.06)',border:'1px solid rgba(248,113,113,0.18)'}}>
          <div className="flex justify-between">
            <span className="text-muted-2">Agent name</span>
            <span className="font-semibold">{agentName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-2">Agent phone</span>
            <span className="font-semibold">{agentPhone}</span>
          </div>
          <div className="h-px bg-white/6"/>
          <div className="flex justify-between">
            <span className="text-muted-2">Withdrawal amount</span>
            <span className="font-bold text-danger">-{fmtRWF(amount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-2">Charge</span>
            <span className="font-semibold text-warn">-{fmtRWF(charge)}</span>
          </div>
          <div className="h-px bg-white/6"/>
          <div className="flex justify-between font-bold">
            <span>Total deducted</span>
            <span className="text-danger">-{fmtRWF(amount + charge)}</span>
          </div>
        </div>

        <Alert variant="warn" className="mb-4">
          Only authorize if YOU requested this withdrawal. If you did not, tap Cancel immediately.
        </Alert>

        {error && <Alert variant="error" className="mb-3">{error}</Alert>}

        <p className="text-xs font-semibold text-muted text-center mb-2">Enter your 6-digit PIN to authorize</p>
        <div className="flex gap-2 justify-center mb-5">
          {pin.map((v, i) => (
            <input key={i} ref={el => refs.current[i] = el}
              className="otp-input" maxLength={1} value={v ? '•' : ''}
              onChange={e => handleChange(i, e.target.value)}
              onKeyDown={e => handleKey(i, e)}
              type="password" inputMode="numeric" autoFocus={i === 0}/>
          ))}
        </div>
        <Button size="full" loading={loading} onClick={confirm}>
          <ShieldAlert size={14}/> Authorize withdrawal
        </Button>
        <button onClick={onClose}
          className="w-full mt-2 py-2 text-xs text-muted-2 hover:text-danger transition-colors font-semibold">
          Cancel — I did not request this
        </button>
      </div>
    </Modal>
  )
}

export default function AgentWithdrawPage() {
  const [step, setStep]             = useState(0)
  const [accountNum, setAccountNum] = useState('')
  const [customer, setCustomer]     = useState(null)
  const [amount, setAmount]         = useState('')
  const [reason, setReason]         = useState('')
  const [searching, setSearching]   = useState(false)
  const [searchErr, setSearchErr]   = useState('')
  const [showCustomerPin, setShowCustomerPin] = useState(false)
  const [showAgentPin, setShowAgentPin]       = useState(false)
  const [agentPinLoading, setAgentPinLoading] = useState(false)
  const [txRef, setTxRef]           = useState('')

  const agentFloat = 1_250_000
  const agentName  = 'Jean Claude Niyomugabo'
  const agentPhone = '0781234567'

  const REASONS = ['Transport','Food & Groceries','School Fees','Medical','Utilities','Home Rent','Clothing','Business','Entertainment','Other']

  const searchCustomer = async () => {
    if (accountNum.length < 14) { setSearchErr('Enter a valid 14-digit account number.'); return }
    setSearching(true); setSearchErr('')
    try {
      await new Promise(r => setTimeout(r, 900))
      setCustomer({ firstname:'Alice', lastname:'Uwimana', phone:'0781234567', gender:'Female', accountNumber: accountNum, balance: 284500, withdrawBlocked: false })
      setStep(1)
    } catch (err) {
      setSearchErr(err.response?.data?.detail || 'Account not found.')
    } finally { setSearching(false) }
  }

  const handleAmountNext = () => {
    const amt = Number(amount)
    if (!amt || amt < 500) { toast.error('Minimum withdrawal is RWF 500.'); return }
    if (!reason) { toast.error('Please select a withdrawal reason.'); return }
    if (customer?.withdrawBlocked) { toast.error('This customer has blocked withdrawal modals.'); return }
    setStep(2)
  }

  // Step 2 → trigger customer PIN popup
  const handleRequestAuth = () => setShowCustomerPin(true)

  // After customer authorizes → agent enters their own PIN
  const handleCustomerAuthorized = () => {
    setShowCustomerPin(false)
    setShowAgentPin(true)
  }

  const handleAgentPin = async (pin) => {
    setAgentPinLoading(true)
    try {
      // await api.post('/agent/withdraw', { customerAccount: accountNum, amount: Number(amount), reason, pin })
      await new Promise(r => setTimeout(r, 1300))
      if (pin === '123456') {
        setTxRef('WIT' + Date.now().toString().slice(-8))
        setShowAgentPin(false)
        setStep(3)
        toast.success('Withdrawal completed!')
      } else {
        toast.error('Incorrect agent PIN.')
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Withdrawal failed.')
    } finally { setAgentPinLoading(false) }
  }

  const reset = () => {
    setStep(0); setAccountNum(''); setCustomer(null)
    setAmount(''); setReason(''); setSearchErr(''); setTxRef('')
  }

  const amt    = Number(amount) || 0
  const charge = calcWithdrawCharge(amt)
  const total  = amt + charge
  const newFloat = agentFloat + amt

  return (
    <DashboardLayout navItems={NAV_ITEMS} role="agent">
      <div className="max-w-lg mx-auto">

        <div className="flex items-center gap-3 mb-6">
          {step > 0 && step < 3 && (
            <button onClick={() => setStep(s => s - 1)}
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{background:'rgba(240,244,255,0.05)',border:'1px solid rgba(240,244,255,0.07)'}}>
              <ArrowLeft size={16} className="text-muted"/>
            </button>
          )}
          <div>
            <h1 className="text-2xl font-black tracking-tight">Customer Withdrawal</h1>
            <p className="text-sm text-muted-2 mt-0.5">Process a cash withdrawal for a customer</p>
          </div>
        </div>

        {/* Float bar */}
        {step < 3 && (
          <div className="flex items-center justify-between px-4 py-3 rounded-xl mb-5"
            style={{background:'rgba(74,158,255,0.06)',border:'1px solid rgba(74,158,255,0.18)'}}>
            <div className="flex items-center gap-2 text-xs text-muted-2">
              <Wallet size={13} className="text-accent"/> Your float balance
            </div>
            <span className="text-sm font-bold text-accent">{fmtRWF(agentFloat)}</span>
          </div>
        )}

        {/* Step progress */}
        {step < 3 && (
          <div className="flex gap-2 mb-6">
            {['Customer','Amount','Confirm'].map((s, i) => (
              <div key={s} className="flex items-center gap-2 flex-1">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all ${
                  i < step ? 'bg-success text-navy' : i === step ? 'bg-danger text-white' : 'bg-white/8 text-muted-2'
                }`}>
                  {i < step ? <CheckCircle size={12}/> : i + 1}
                </div>
                <span className={`text-xs font-medium ${i === step ? 'text-danger' : 'text-muted-2'}`}>{s}</span>
                {i < 2 && <div className="flex-1 h-px" style={{background: i < step ? 'rgba(45,212,191,0.2)' : 'rgba(240,244,255,0.06)'}}/>}
              </div>
            ))}
          </div>
        )}

        {/* STEP 0 */}
        {step === 0 && (
          <Card>
            <div className="flex items-center gap-2 mb-2">
              <User size={16} className="text-danger"/>
              <h2 className="font-bold">Customer account number</h2>
            </div>
            <p className="text-xs text-muted-2 mb-5">Ask the customer for their 14-digit NexBank account number.</p>
            {searchErr && <Alert variant="error" className="mb-4">{searchErr}</Alert>}
            <div className="flex gap-2">
              <input className="nb-input no-icon flex-1 font-mono tracking-wider" maxLength={14}
                placeholder="14-digit account number"
                value={accountNum}
                onChange={e => { setAccountNum(e.target.value.replace(/\D/g,'')); setSearchErr('') }}
                onKeyDown={e => e.key === 'Enter' && searchCustomer()}/>
              <Button loading={searching} variant="danger" onClick={searchCustomer} className="flex-shrink-0">
                <Search size={14}/> Find
              </Button>
            </div>
            <p className="text-xs text-muted-2 mt-2">{accountNum.length}/14 digits</p>
          </Card>
        )}

        {/* STEP 1 */}
        {step === 1 && customer && (
          <div className="space-y-4">
            <Card>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-danger/10 border border-danger/20 flex items-center justify-center text-danger font-bold text-lg">
                  {customer.firstname[0]}{customer.lastname[0]}
                </div>
                <div className="flex-1">
                  <div className="font-bold">{customer.firstname} {customer.lastname}</div>
                  <div className="text-xs text-muted-2">{customer.phone} · ••••{accountNum.slice(-4)}</div>
                  <div className="text-xs text-muted-2 mt-0.5">Gender: {customer.gender}</div>
                </div>
                <CheckCircle size={18} className="text-success"/>
              </div>
              {customer.withdrawBlocked && (
                <Alert variant="error" className="mt-3">
                  This customer has blocked withdrawal modals. They need to re-enable from their settings first.
                </Alert>
              )}
            </Card>

            <Card>
              <h2 className="font-bold mb-4">Withdrawal details</h2>
              <div className="relative mb-4">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted font-semibold text-sm">RWF</div>
                <input className="nb-input no-icon text-2xl font-black pl-16 py-4"
                  type="number" placeholder="0" min={500}
                  value={amount} onChange={e => setAmount(e.target.value)}/>
              </div>

              <div className="flex gap-2 flex-wrap mb-4">
                {[5000,10000,20000,50000,100000].map(a => (
                  <button key={a} onClick={() => setAmount(String(a))}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:bg-danger/20"
                    style={{background:'rgba(248,113,113,0.08)',border:'1px solid rgba(248,113,113,0.18)',color:'#F87171'}}>
                    {fmtRWF(a)}
                  </button>
                ))}
              </div>

              {/* Reason selector */}
              <div className="mb-4">
                <label className="block text-xs font-semibold text-muted mb-2">Withdrawal reason</label>
                <div className="grid grid-cols-2 gap-2">
                  {REASONS.map(r => (
                    <button key={r} onClick={() => setReason(r)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium text-left transition-all ${
                        reason === r
                          ? 'bg-gold/15 text-gold border border-gold/30'
                          : 'bg-white/4 text-muted-2 border border-white/6 hover:bg-white/8'
                      }`}>
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* Charge breakdown */}
              {amt > 0 && (
                <div className="p-3 rounded-xl mb-4 text-xs space-y-1.5"
                  style={{background:'rgba(240,244,255,0.03)',border:'1px solid rgba(240,244,255,0.06)'}}>
                  <div className="flex justify-between text-muted">
                    <span>Withdrawal amount</span>
                    <span className="text-danger font-bold">-{fmtRWF(amt)}</span>
                  </div>
                  <div className="flex justify-between text-muted">
                    <span>Bank charge</span>
                    <span className="text-warn font-semibold">-{fmtRWF(charge)}</span>
                  </div>
                  <div className="h-px bg-white/6"/>
                  <div className="flex justify-between font-bold">
                    <span>Total deducted from customer</span>
                    <span className="text-danger">-{fmtRWF(total)}</span>
                  </div>
                  <div className="flex justify-between text-muted pt-1">
                    <span>Your float after</span>
                    <span className="text-accent font-semibold">{fmtRWF(newFloat)}</span>
                  </div>
                </div>
              )}

              <Button size="full" variant="danger" onClick={handleAmountNext}
                disabled={!amount || amt < 500 || !reason || customer?.withdrawBlocked}>
                <ArrowUpRight size={14}/> Continue
              </Button>
            </Card>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && customer && (
          <Card>
            <h2 className="font-bold mb-5">Confirm withdrawal</h2>
            <div className="space-y-3 mb-5">
              {[
                ['Customer',    `${customer.firstname} ${customer.lastname}`],
                ['Phone',       customer.phone],
                ['Account',     `••••${accountNum.slice(-4)}`],
                ['Reason',      reason],
                ['Amount',      fmtRWF(amt)],
                ['Bank charge', fmtRWF(charge)],
                ['Total deducted', fmtRWF(total)],
                ['Float after', fmtRWF(newFloat)],
              ].map(([lbl, val]) => (
                <div key={lbl} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                  <span className="text-xs text-muted-2 font-medium">{lbl}</span>
                  <span className={`text-sm font-semibold ${
                    lbl==='Amount'||lbl==='Total deducted' ? 'text-danger' :
                    lbl==='Bank charge' ? 'text-warn' :
                    lbl==='Float after' ? 'text-accent' : ''
                  }`}>{val}</span>
                </div>
              ))}
            </div>
            <Alert variant="warn" className="mb-5">
              The customer will receive a popup asking them to enter their PIN to authorize this withdrawal.
            </Alert>
            <Button size="full" variant="danger" onClick={handleRequestAuth}>
              <ShieldAlert size={14}/> Request customer authorization
            </Button>
          </Card>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <Card className="text-center py-8">
            <div className="w-16 h-16 rounded-full border-2 border-success bg-success/8 flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={30} className="text-success"/>
            </div>
            <h2 className="text-xl font-black mb-1">Withdrawal complete!</h2>
            <p className="text-sm text-muted mb-1">
              <span className="text-white font-semibold">{customer?.firstname} {customer?.lastname}</span> withdrew{' '}
              <span className="text-danger font-bold">{fmtRWF(amt)}</span>
            </p>
            <p className="text-xs text-muted-2 mb-1">Charge: <span className="text-warn font-semibold">{fmtRWF(charge)}</span> · Reason: {reason}</p>
            <p className="text-xs text-muted-2 mb-6">
              Ref: <span className="font-mono text-gold">{txRef}</span> · Your float: <span className="text-accent font-semibold">{fmtRWF(newFloat)}</span>
            </p>
            <div className="flex gap-3 justify-center">
              <Button variant="ghost" size="sm" onClick={reset}>New withdrawal</Button>
              <Button size="sm" onClick={() => window.location.href='/agent/history'}>View history</Button>
            </div>
          </Card>
        )}

        {/* Customer PIN popup */}
        {showCustomerPin && (
          <CustomerAuthModal
            customer={customer}
            amount={amt}
            charge={charge}
            agentName={agentName}
            agentPhone={agentPhone}
            onClose={() => setShowCustomerPin(false)}
            onSuccess={handleCustomerAuthorized}/>
        )}

        {/* Agent PIN */}
        {showAgentPin && (
          <PinModal
            title="Your agent PIN"
            sub="Enter your PIN to finalize the withdrawal"
            onClose={() => setShowAgentPin(false)}
            onConfirm={handleAgentPin}
            loading={agentPinLoading}
            extra={
              <div className="p-3 rounded-xl mb-4 text-xs space-y-1"
                style={{background:'rgba(248,113,113,0.06)',border:'1px solid rgba(248,113,113,0.18)'}}>
                <div className="flex justify-between">
                  <span className="text-muted-2">Customer authorized</span>
                  <CheckCircle size={12} className="text-success"/>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-2">Amount</span>
                  <span className="font-bold text-danger">-{fmtRWF(amt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-2">Charge</span>
                  <span className="text-warn font-semibold">-{fmtRWF(charge)}</span>
                </div>
              </div>
            }/>
        )}
      </div>
    </DashboardLayout>
  )
}