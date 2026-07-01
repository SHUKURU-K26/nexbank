import { useState, useRef, useEffect } from 'react'
import {
  QrCode, Store, CheckCircle, ArrowLeft,
  LayoutDashboard, SendHorizonal, History, Settings, Keyboard
} from 'lucide-react'
import { Card, Button, Alert, PinModal } from '../../components/ui'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { fmtRWF } from '../../utils/helpers'
import toast from 'react-hot-toast'

const NAV_ITEMS = [
  { path: '/customer/dashboard', label: 'Dashboard',    icon: LayoutDashboard },
  { path: '/customer/send',      label: 'Send Money',   icon: SendHorizonal },
  { path: '/customer/merchant',  label: 'Pay Merchant', icon: QrCode },
  { path: '/customer/history',   label: 'History',      icon: History },
  { path: '/customer/settings',  label: 'Settings',     icon: Settings },
]

export default function MerchantPayPage() {
  const [step, setStep] = useState(0) // 0=scan, 1=amount, 2=confirm, 3=success
  const [merchantCode, setMerchantCode] = useState('')
  const [manualCode, setManualCode] = useState('')
  const [merchant, setMerchant] = useState(null)
  const [amount, setAmount] = useState('')
  const [scanMode, setScanMode] = useState(true) // true=QR, false=manual
  const [scanning, setScanning] = useState(false)
  const [looking, setLooking] = useState(false)
  const [showPin, setShowPin] = useState(false)
  const [pinLoading, setPinLoading] = useState(false)
  const [txRef, setTxRef] = useState('')
  const [error, setError] = useState('')
  const scannerRef = useRef(null)
  const scannerInstance = useRef(null)

  // Start QR scanner
  useEffect(() => {
    if (!scanMode || step !== 0) return
    let mounted = true

    const startScanner = async () => {
      try {
        const { Html5Qrcode } = await import('html5-qrcode')
        if (!mounted || !scannerRef.current) return
        scannerInstance.current = new Html5Qrcode('qr-reader')
        await scannerInstance.current.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decodedText) => {
            setMerchantCode(decodedText)
            stopScanner()
            lookupMerchant(decodedText)
          },
          () => {}
        )
        setScanning(true)
      } catch {
        setScanMode(false) // fallback to manual if camera unavailable
      }
    }

    startScanner()
    return () => { mounted = false; stopScanner() }
  }, [scanMode, step])

  const stopScanner = async () => {
    try {
      if (scannerInstance.current?.isScanning) {
        await scannerInstance.current.stop()
        scannerInstance.current.clear()
      }
    } catch {}
    setScanning(false)
  }

  const lookupMerchant = async (code) => {
    setLooking(true); setError('')
    try {
      // const res = await api.get(`/merchant/lookup/${code}`)
      await new Promise(r => setTimeout(r, 900))
      // Mock merchant
      if (code.startsWith('MRC') || code.length >= 6) {
        setMerchant({ name:'Kigali Fresh Market', owner:'Patrick Habimana', code, category:'Groceries' })
        setStep(1)
      } else {
        setError('Invalid merchant code. Please try again.')
      }
    } catch {
      setError('Merchant not found.')
    } finally {
      setLooking(false)
    }
  }

  const handleManualLookup = () => {
    if (manualCode.length < 6) { setError('Enter a valid merchant code.'); return }
    setMerchantCode(manualCode)
    lookupMerchant(manualCode)
  }

  const handlePinConfirm = async (pin) => {
    setPinLoading(true)
    try {
      // await api.post('/customer/pay-merchant', { merchantCode, amount: Number(amount), pin })
      await new Promise(r => setTimeout(r, 1300))
      if (pin === '123456') {
        setTxRef('NB' + Date.now().toString().slice(-8))
        setShowPin(false)
        setStep(3)
        toast.success('Payment successful!')
      } else {
        toast.error('Incorrect PIN.')
      }
    } catch {
      toast.error('Payment failed. Try again.')
    } finally {
      setPinLoading(false)
    }
  }

  const reset = () => {
    setStep(0); setMerchantCode(''); setManualCode('')
    setMerchant(null); setAmount(''); setError(''); setTxRef('')
    setScanMode(true)
  }

  const amt = Number(amount) || 0

  return (
    <DashboardLayout navItems={NAV_ITEMS} role="customer">
      <div className="max-w-lg mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          {step > 0 && step < 3 && (
            <button onClick={() => { setStep(s => s - 1); if(step===1) reset() }}
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{background:'rgba(240,244,255,0.05)',border:'1px solid rgba(240,244,255,0.07)'}}>
              <ArrowLeft size={16} className="text-muted"/>
            </button>
          )}
          <div>
            <h1 className="text-2xl font-black tracking-tight">Pay Merchant</h1>
            <p className="text-sm text-muted-2">Scan QR code or enter merchant code — zero fees</p>
          </div>
        </div>

        {/* STEP 0 — Scan / Enter code */}
        {step === 0 && (
          <Card>
            {/* Toggle scan / manual */}
            <div className="flex gap-1.5 p-1 rounded-xl mb-5" style={{background:'rgba(10,22,40,0.7)'}}>
              {[
                { id:true,  label:'Scan QR Code',    Icon: QrCode },
                { id:false, label:'Enter Code',      Icon: Keyboard },
              ].map(({id, label, Icon}) => (
                <button key={String(id)} onClick={() => { setScanMode(id); setError('') }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all ${
                    scanMode===id ? 'text-gold bg-gold/10 border border-gold/20' : 'text-muted-2 hover:text-muted'
                  }`}>
                  <Icon size={13}/> {label}
                </button>
              ))}
            </div>

            {error && <Alert variant="error" className="mb-4">{error}</Alert>}

            {scanMode ? (
              <div>
                <div id="qr-reader" ref={scannerRef}
                  className="w-full rounded-xl overflow-hidden mb-4"
                  style={{background:'rgba(10,22,40,0.8)',minHeight:260,border:'1px solid rgba(201,168,76,0.1)'}}/>
                {!scanning && (
                  <div className="text-center py-8">
                    <QrCode size={36} className="text-muted-2 mx-auto mb-2"/>
                    <p className="text-sm text-muted-2">Starting camera...</p>
                  </div>
                )}
                <p className="text-xs text-muted-2 text-center">Point your camera at the merchant's QR code</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1.5">Merchant code</label>
                  <div className="flex gap-2">
                    <input className="nb-input no-icon flex-1 font-mono tracking-wider uppercase"
                      placeholder="e.g. MRC-001234"
                      value={manualCode}
                      onChange={e => { setManualCode(e.target.value.toUpperCase()); setError('') }}
                      onKeyDown={e => e.key==='Enter' && handleManualLookup()}/>
                    <Button loading={looking} onClick={handleManualLookup} className="flex-shrink-0">
                      <Store size={14}/> Find
                    </Button>
                  </div>
                  <p className="text-xs text-muted-2 mt-1.5">Enter the code shown on the merchant's display</p>
                </div>
              </div>
            )}

            {looking && (
              <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-2">
                <div className="animate-spin-fast w-4 h-4 border-2 border-gold/30 border-t-gold rounded-full"/>
                Looking up merchant...
              </div>
            )}
          </Card>
        )}

        {/* STEP 1 — Amount */}
        {step === 1 && merchant && (
          <div className="space-y-4">
            {/* Merchant info card */}
            <Card>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gold/10 border border-gold/20 flex items-center justify-center">
                  <Store size={20} className="text-gold"/>
                </div>
                <div className="flex-1">
                  <div className="font-bold">{merchant.name}</div>
                  <div className="text-xs text-muted-2">{merchant.owner} · {merchant.category}</div>
                  <div className="text-xs font-mono text-gold/70 mt-0.5">{merchant.code}</div>
                </div>
                <CheckCircle size={16} className="text-success"/>
              </div>
            </Card>

            <Card>
              <h2 className="font-bold mb-4">Enter amount to pay</h2>
              <div className="relative mb-4">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted font-semibold text-sm">RWF</div>
                <input className="nb-input no-icon text-2xl font-black pl-16 py-4"
                  type="number" placeholder="0" min={1}
                  value={amount} onChange={e => setAmount(e.target.value)}/>
              </div>

              {/* Quick amounts */}
              <div className="flex gap-2 flex-wrap mb-5">
                {[1000,2000,5000,10000].map(a => (
                  <button key={a} onClick={() => setAmount(String(a))}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:bg-gold/15"
                    style={{background:'rgba(201,168,76,0.08)',border:'1px solid rgba(201,168,76,0.18)',color:'#C9A84C'}}>
                    {fmtRWF(a)}
                  </button>
                ))}
              </div>

              {/* Fee notice */}
              <div className="flex items-center gap-2 p-3 rounded-xl mb-4 text-xs"
                style={{background:'rgba(45,212,191,0.06)',border:'1px solid rgba(45,212,191,0.15)'}}>
                <CheckCircle size={13} className="text-success flex-shrink-0"/>
                <span className="text-success font-semibold">Zero fees</span>
                <span className="text-muted-2">— merchant payments are always free on NexBank</span>
              </div>

              <Button size="full" onClick={() => { if(amt<1){toast.error('Enter an amount');return} setStep(2) }} disabled={!amount||amt<1}>
                Continue
              </Button>
            </Card>
          </div>
        )}

        {/* STEP 2 — Confirm */}
        {step === 2 && merchant && (
          <Card>
            <h2 className="font-bold mb-5">Confirm payment</h2>
            <div className="space-y-3 mb-5">
              {[
                ['Merchant',  merchant.name],
                ['Code',      merchant.code],
                ['Category',  merchant.category],
                ['Amount',    fmtRWF(amt)],
                ['Fee',       'FREE'],
              ].map(([lbl, val]) => (
                <div key={lbl} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                  <span className="text-xs text-muted-2 font-medium">{lbl}</span>
                  <span className={`text-sm font-semibold ${lbl==='Amount'?'text-gold':lbl==='Fee'?'text-success':''}`}>{val}</span>
                </div>
              ))}
            </div>
            <Alert variant="info" className="mb-5">Enter your PIN to authorize this payment.</Alert>
            <Button size="full" onClick={() => setShowPin(true)}>
              <Store size={15}/> Pay {fmtRWF(amt)}
            </Button>
          </Card>
        )}

        {/* STEP 3 — Success */}
        {step === 3 && (
          <Card className="text-center py-8">
            <div className="w-16 h-16 rounded-full border-2 border-success bg-success/8 flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={30} className="text-success"/>
            </div>
            <h2 className="text-xl font-black mb-1">Payment successful!</h2>
            <p className="text-sm text-muted mb-1">
              <span className="text-white font-semibold">{fmtRWF(amt)}</span> paid to{' '}
              <span className="text-white font-semibold">{merchant?.name}</span>
            </p>
            <p className="text-xs text-muted-2 mb-2">Zero fees charged</p>
            <p className="text-xs text-muted-2 mb-6">Ref: <span className="font-mono text-gold">{txRef}</span></p>
            <div className="flex gap-3 justify-center">
              <Button variant="ghost" size="sm" onClick={reset}>Pay again</Button>
              <Button size="sm" onClick={() => window.location.href='/customer/history'}>View history</Button>
            </div>
          </Card>
        )}

        {/* PIN Modal */}
        {showPin && (
          <PinModal
            title="Authorize payment"
            sub={`Enter your PIN to pay ${fmtRWF(amt)} to ${merchant?.name}`}
            onClose={() => setShowPin(false)}
            onConfirm={handlePinConfirm}
            loading={pinLoading}
            extra={
              <div className="p-3 rounded-xl mb-4 text-xs text-center"
                style={{background:'rgba(201,168,76,0.06)',border:'1px solid rgba(201,168,76,0.15)'}}>
                Paying <span className="font-bold text-gold">{fmtRWF(amt)}</span> to{' '}
                <span className="font-bold text-white">{merchant?.name}</span>
                <span className="block text-success mt-0.5 font-semibold">No fees charged</span>
              </div>
            }/>
        )}
      </div>
    </DashboardLayout>
  )
}