import { useState } from 'react'
import { SendHorizonal, Search, User, CheckCircle, LayoutDashboard, History, Settings, QrCode, ArrowLeft } from 'lucide-react'
import { Card, Button, Input, Alert, PinModal } from '../../components/ui'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { fmtRWF, calcWithdrawCharge } from '../../utils/helpers'
import api from '../../utils/api'
import toast from 'react-hot-toast'

const NAV_ITEMS = [
  { path: '/customer/dashboard', label: 'Dashboard',   icon: LayoutDashboard },
  { path: '/customer/send',      label: 'Send Money',  icon: SendHorizonal },
  { path: '/customer/merchant',  label: 'Pay Merchant',icon: QrCode },
  { path: '/customer/history',   label: 'History',     icon: History },
  { path: '/customer/settings',  label: 'Settings',    icon: Settings },
]

const STEPS = ['recipient', 'amount', 'confirm', 'success']

export default function SendMoneyPage() {
  const [step, setStep] = useState(0)
  const [accountNum, setAccountNum] = useState('')
  const [recipient, setRecipient] = useState(null)
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [searching, setSearching] = useState(false)
  const [searchErr, setSearchErr] = useState('')
  const [showPin, setShowPin] = useState(false)
  const [pinLoading, setPinLoading] = useState(false)
  const [txRef, setTxRef] = useState('')

  const searchAccount = async () => {
    if (accountNum.length < 14) { setSearchErr('Enter a valid 14-digit account number.'); return }
    setSearching(true); setSearchErr('')
    try {
      // const res = await api.get(`/customer/lookup/${accountNum}`)
      // setRecipient(res.data)
      await new Promise(r => setTimeout(r, 900))
      // Mock recipient
      setRecipient({ firstname:'Alice', lastname:'Uwimana', phone:'0781234567', accountNumber: accountNum })
      setStep(1)
    } catch (err) {
      setSearchErr(err.response?.data?.detail || 'Account not found. Check the number and try again.')
    } finally {
      setSearching(false)
    }
  }

  const handleAmountNext = () => {
    const amt = Number(amount)
    if (!amt || amt < 100) { toast.error('Minimum send amount is RWF 100.'); return }
    setStep(2)
  }

  const handlePinConfirm = async (pin) => {
    setPinLoading(true)
    try {
      // const res = await api.post('/customer/send', { toAccount: accountNum, amount: Number(amount), note, pin })
      await new Promise(r => setTimeout(r, 1300))
      if (pin === '123456') {
        setTxRef('NB' + Date.now().toString().slice(-8))
        setShowPin(false)
        setStep(3)
        toast.success('Money sent successfully!')
      } else {
        toast.error('Incorrect PIN. Try again.')
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Transaction failed.')
    } finally {
      setPinLoading(false)
    }
  }

  const reset = () => {
    setStep(0); setAccountNum(''); setRecipient(null)
    setAmount(''); setNote(''); setSearchErr(''); setTxRef('')
  }

  const amt = Number(amount) || 0

  return (
    <DashboardLayout navItems={NAV_ITEMS} role="customer">
      <div className="max-w-lg mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          {step > 0 && step < 3 && (
            <button onClick={() => setStep(s => s - 1)}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:bg-white/8"
              style={{background:'rgba(240,244,255,0.05)',border:'1px solid rgba(240,244,255,0.07)'}}>
              <ArrowLeft size={16} className="text-muted"/>
            </button>
          )}
          <div>
            <h1 className="text-2xl font-black tracking-tight">Send Money</h1>
            <p className="text-sm text-muted-2">Transfer to any NexBank member instantly</p>
          </div>
        </div>

        {/* Step indicators */}
        {step < 3 && (
          <div className="flex gap-2 mb-6">
            {['Recipient','Amount','Confirm'].map((s, i) => (
              <div key={s} className="flex items-center gap-2 flex-1">
                <div className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold flex-shrink-0 transition-all ${
                  i < step ? 'bg-success text-navy' : i === step ? 'bg-gold text-navy' : 'bg-white/8 text-muted-2'
                }`}>
                  {i < step ? <CheckCircle size={12}/> : i + 1}
                </div>
                <span className={`text-xs font-medium ${i === step ? 'text-gold' : 'text-muted-2'}`}>{s}</span>
                {i < 2 && <div className="flex-1 h-px" style={{background: i < step ? '#2DD4BF22' : 'rgba(240,244,255,0.06)'}}/>}
              </div>
            ))}
          </div>
        )}

        {/* STEP 0 — Recipient */}
        {step === 0 && (
          <Card>
            <div className="flex items-center gap-2 mb-2">
              <User size={16} className="text-gold"/>
              <h2 className="font-bold">Recipient account</h2>
            </div>
            <p className="text-xs text-muted-2 mb-5">Enter the 14-digit NexBank account number of the person you want to send to.</p>
            {searchErr && <Alert variant="error" className="mb-4">{searchErr}</Alert>}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input className="nb-input no-icon font-mono tracking-wider" maxLength={14}
                  placeholder="12345678901234"
                  value={accountNum} onChange={e => { setAccountNum(e.target.value.replace(/\D/g,'')); setSearchErr('') }}
                  onKeyDown={e => e.key === 'Enter' && searchAccount()}/>
              </div>
              <Button loading={searching} onClick={searchAccount} className="flex-shrink-0">
                <Search size={15}/> Search
              </Button>
            </div>
            <p className="text-xs text-muted-2 mt-2">{accountNum.length}/14 digits</p>
          </Card>
        )}

        {/* STEP 1 — Amount */}
        {step === 1 && recipient && (
          <div className="space-y-4">
            {/* Recipient card */}
            <Card>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-success/10 border border-success/20 flex items-center justify-center text-success font-bold">
                  {recipient.firstname[0]}{recipient.lastname[0]}
                </div>
                <div>
                  <div className="font-bold">{recipient.firstname} {recipient.lastname}</div>
                  <div className="text-xs text-muted-2">{recipient.phone} · ••••{accountNum.slice(-4)}</div>
                </div>
                <CheckCircle size={18} className="text-success ml-auto"/>
              </div>
            </Card>

            <Card>
              <h2 className="font-bold mb-4">Enter amount</h2>
              <div className="relative mb-4">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted font-semibold text-sm">RWF</div>
                <input className="nb-input no-icon text-2xl font-black pl-16 py-4"
                  type="number" placeholder="0" min={100}
                  value={amount} onChange={e => setAmount(e.target.value)}/>
              </div>
              {/* Quick amounts */}
              <div className="flex gap-2 flex-wrap mb-4">
                {[5000,10000,20000,50000].map(a => (
                  <button key={a} onClick={() => setAmount(String(a))}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:bg-gold/15"
                    style={{background:'rgba(201,168,76,0.08)',border:'1px solid rgba(201,168,76,0.18)',color:'#C9A84C'}}>
                    {fmtRWF(a)}
                  </button>
                ))}
              </div>

              <Input label="Reason / note (optional)"
                placeholder="e.g. Lunch split, School fees..."
                value={note} onChange={e => setNote(e.target.value)} className="no-icon"/>

              <div className="mt-4 p-3 rounded-xl text-xs space-y-1.5" style={{background:'rgba(240,244,255,0.03)',border:'1px solid rgba(240,244,255,0.06)'}}>
                <div className="flex justify-between text-muted"><span>Amount</span><span className="text-white font-semibold">{fmtRWF(amt)}</span></div>
                <div className="flex justify-between text-muted"><span>Transfer fee</span><span className="text-success font-semibold">FREE</span></div>
                <div className="h-px bg-white/6 my-1"/>
                <div className="flex justify-between font-bold"><span>Total</span><span className="text-gold">{fmtRWF(amt)}</span></div>
              </div>

              <Button size="full" className="mt-4" onClick={handleAmountNext} disabled={!amount || Number(amount) < 100}>
                <SendHorizonal size={15}/> Continue
              </Button>
            </Card>
          </div>
        )}

        {/* STEP 2 — Confirm */}
        {step === 2 && recipient && (
          <Card>
            <h2 className="font-bold mb-5">Confirm transfer</h2>
            <div className="space-y-3 mb-5">
              {[
                ['To', `${recipient.firstname} ${recipient.lastname}`],
                ['Account', `••••${accountNum.slice(-4)}`],
                ['Phone', recipient.phone],
                ['Amount', fmtRWF(amt)],
                ['Transfer fee', 'FREE'],
                ['Note', note || '—'],
              ].map(([lbl, val]) => (
                <div key={lbl} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                  <span className="text-xs text-muted-2 font-medium">{lbl}</span>
                  <span className={`text-sm font-semibold ${lbl==='Amount'?'text-gold':''}`}>{val}</span>
                </div>
              ))}
            </div>
            <Alert variant="info" className="mb-5">
              You'll be asked to enter your PIN to authorize this transfer.
            </Alert>
            <Button size="full" onClick={() => setShowPin(true)}>
              <SendHorizonal size={15}/> Send {fmtRWF(amt)}
            </Button>
          </Card>
        )}

        {/* STEP 3 — Success */}
        {step === 3 && (
          <Card className="text-center py-8">
            <div className="w-16 h-16 rounded-full border-2 border-success bg-success/8 flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={30} className="text-success"/>
            </div>
            <h2 className="text-xl font-black mb-1">Money sent!</h2>
            <p className="text-sm text-muted mb-1">
              <span className="text-white font-semibold">{fmtRWF(amt)}</span> sent to{' '}
              <span className="text-white font-semibold">{recipient?.firstname} {recipient?.lastname}</span>
            </p>
            <p className="text-xs text-muted-2 mb-6">Ref: <span className="font-mono text-gold">{txRef}</span></p>
            <div className="flex gap-3 justify-center">
              <Button variant="ghost" size="sm" onClick={reset}>Send again</Button>
              <Button size="sm" onClick={() => window.location.href='/customer/history'}>View history</Button>
            </div>
          </Card>
        )}

        {/* PIN Modal */}
        {showPin && (
          <PinModal
            title="Authorize transfer"
            sub={`Enter your PIN to send ${fmtRWF(amt)} to ${recipient?.firstname}`}
            onClose={() => setShowPin(false)}
            onConfirm={handlePinConfirm}
            loading={pinLoading}
            extra={
              <div className="p-3 rounded-xl mb-4 text-xs text-center" style={{background:'rgba(45,212,191,0.06)',border:'1px solid rgba(45,212,191,0.15)'}}>
                Sending <span className="font-bold text-gold">{fmtRWF(amt)}</span> to{' '}
                <span className="font-bold text-white">{recipient?.firstname} {recipient?.lastname}</span>
              </div>
            }/>
        )}
      </div>
    </DashboardLayout>
  )
}