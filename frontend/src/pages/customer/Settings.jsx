import { useState } from 'react'
import {
  LayoutDashboard, SendHorizonal, QrCode, History, Settings,
  User, Lock, ShieldCheck, ShieldOff, Bell, Eye, EyeOff,
  CheckCircle, AlertTriangle, Phone, Mail, CreditCard,
  ChevronRight, Save, KeyRound, Fingerprint, LogOut
} from 'lucide-react'
import { Card, Button, Input, Alert, Modal, ModalHead, PinModal } from '../../components/ui'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import { getPasswordStrength, STRENGTH_COLORS, STRENGTH_LABELS } from '../../utils/helpers'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const NAV_ITEMS = [
  { path: '/customer/dashboard', label: 'Dashboard',    icon: LayoutDashboard },
  { path: '/customer/send',      label: 'Send',         icon: SendHorizonal },
  { path: '/customer/merchant',  label: 'Merchant',     icon: QrCode },
  { path: '/customer/history',   label: 'History',      icon: History },
  { path: '/customer/settings',  label: 'Settings',     icon: Settings },
]

// ---- CHANGE PIN MODAL ----
function ChangePinModal({ onClose }) {
  const [step, setStep] = useState(1) // 1=current PIN, 2=new PIN, 3=success
  const [currentPin, setCurrentPin] = useState('')
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const verifyCurrentPin = async () => {
    if (currentPin.length < 4) { setError('Enter your current PIN.'); return }
    setLoading(true)
    try {
      // await api.post('/auth/verify-pin', { pin: currentPin })
      await new Promise(r => setTimeout(r, 900))
      if (currentPin === '123456') { setStep(2); setError('') }
      else setError('Incorrect current PIN.')
    } catch { setError('PIN verification failed.') }
    finally { setLoading(false) }
  }

  const changePin = async () => {
    if (newPin.length < 4) { setError('PIN must be at least 4 digits.'); return }
    if (newPin !== confirmPin) { setError('New PINs do not match.'); return }
    if (newPin === currentPin) { setError('New PIN must be different from current PIN.'); return }
    setLoading(true)
    try {
      // await api.post('/auth/change-pin', { currentPin, newPin })
      await new Promise(r => setTimeout(r, 1100))
      setStep(3)
    } catch { setError('Failed to change PIN. Try again.') }
    finally { setLoading(false) }
  }

  return (
    <Modal onClose={onClose} maxWidth="max-w-sm">
      <ModalHead
        title={step === 3 ? 'PIN changed!' : 'Change PIN'}
        sub={step === 1 ? 'Verify your current PIN first' : step === 2 ? 'Set your new PIN' : 'Your PIN has been updated successfully'}
        iconEl={
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 ${step===3?'bg-success/10 border border-success/25':'bg-gold/10 border border-gold/25'}`}>
            {step === 3 ? <CheckCircle size={22} className="text-success"/> : <KeyRound size={22} className="text-gold"/>}
          </div>
        }/>
      <div className="px-8 pb-8 pt-4 space-y-4">
        {step === 3 ? (
          <Button size="full" onClick={onClose}>Done</Button>
        ) : (
          <>
            {error && <Alert variant="error">{error}</Alert>}
            {step === 1 ? (
              <>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1.5">Current PIN</label>
                  <div className="relative">
                    <input className="nb-input no-icon tracking-[6px] text-lg font-bold"
                      type={showCurrent ? 'text' : 'password'} maxLength={6}
                      placeholder="••••••" inputMode="numeric"
                      value={currentPin} onChange={e => { setCurrentPin(e.target.value.replace(/\D/g,'')); setError('') }}/>
                    <button type="button" onClick={() => setShowCurrent(s=>!s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-2 hover:text-gold">
                      {showCurrent ? <EyeOff size={14}/> : <Eye size={14}/>}
                    </button>
                  </div>
                </div>
                <Button size="full" loading={loading} onClick={verifyCurrentPin}>
                  Verify PIN
                </Button>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1.5">New PIN</label>
                  <div className="relative">
                    <input className="nb-input no-icon tracking-[6px] text-lg font-bold"
                      type={showNew ? 'text' : 'password'} maxLength={6}
                      placeholder="••••••" inputMode="numeric"
                      value={newPin} onChange={e => { setNewPin(e.target.value.replace(/\D/g,'')); setError('') }}/>
                    <button type="button" onClick={() => setShowNew(s=>!s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-2 hover:text-gold">
                      {showNew ? <EyeOff size={14}/> : <Eye size={14}/>}
                    </button>
                  </div>
                  <p className="text-xs text-muted-2 mt-1">4 to 6 digits</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1.5">Confirm new PIN</label>
                  <div className="relative">
                    <input className="nb-input no-icon tracking-[6px] text-lg font-bold"
                      type={showConfirm ? 'text' : 'password'} maxLength={6}
                      placeholder="••••••" inputMode="numeric"
                      value={confirmPin} onChange={e => { setConfirmPin(e.target.value.replace(/\D/g,'')); setError('') }}/>
                    <button type="button" onClick={() => setShowConfirm(s=>!s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-2 hover:text-gold">
                      {showConfirm ? <EyeOff size={14}/> : <Eye size={14}/>}
                    </button>
                  </div>
                  {confirmPin && newPin !== confirmPin &&
                    <p className="text-xs text-danger mt-1 flex items-center gap-1"><AlertTriangle size={10}/> PINs do not match</p>}
                </div>
                <Button size="full" loading={loading} onClick={changePin}>
                  <KeyRound size={14}/> Set new PIN
                </Button>
              </>
            )}
          </>
        )}
      </div>
    </Modal>
  )
}

// ---- CHANGE PASSWORD MODAL ----
function ChangePasswordModal({ onClose }) {
  const [form, setForm] = useState({ current: '', newPw: '', confirm: '' })
  const [show, setShow] = useState({ current: false, newPw: false, confirm: false })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const strength = getPasswordStrength(form.newPw)

  const set = (k, v) => { setForm(p => ({...p,[k]:v})); setError('') }
  const toggleShow = k => setShow(p => ({...p,[k]:!p[k]}))

  const submit = async () => {
    if (!form.current || !form.newPw || !form.confirm) { setError('All fields required.'); return }
    if (form.newPw !== form.confirm) { setError('New passwords do not match.'); return }
    if (strength < 3) { setError('New password is too weak.'); return }
    setLoading(true)
    try {
      // await api.post('/auth/change-password', form)
      await new Promise(r => setTimeout(r, 1100))
      setDone(true)
    } catch { setError('Failed to change password.') }
    finally { setLoading(false) }
  }

  return (
    <Modal onClose={onClose} maxWidth="max-w-sm">
      <ModalHead title={done?'Password updated!':'Change Password'}
        sub={done ? 'Your password has been changed successfully.' : 'Choose a strong new password'}
        iconEl={
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 ${done?'bg-success/10 border border-success/25':'bg-gold/10 border border-gold/25'}`}>
            {done ? <CheckCircle size={22} className="text-success"/> : <Lock size={22} className="text-gold"/>}
          </div>
        }/>
      <div className="px-8 pb-8 pt-4 space-y-4">
        {done ? (
          <Button size="full" onClick={onClose}>Done</Button>
        ) : (
          <>
            {error && <Alert variant="error">{error}</Alert>}
            {[
              { key:'current', label:'Current password', ph:'Enter current password' },
              { key:'newPw',   label:'New password',     ph:'Create new password' },
              { key:'confirm', label:'Confirm new password', ph:'Repeat new password' },
            ].map(({key, label, ph}) => (
              <div key={key}>
                <label className="block text-xs font-semibold text-muted mb-1.5">{label}</label>
                <div className="relative">
                  <input className="nb-input no-icon pr-10" style={{paddingLeft:14}}
                    type={show[key] ? 'text' : 'password'} placeholder={ph}
                    value={form[key]} onChange={e => set(key, e.target.value)}/>
                  <button type="button" onClick={() => toggleShow(key)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-2 hover:text-gold">
                    {show[key] ? <EyeOff size={14}/> : <Eye size={14}/>}
                  </button>
                </div>
                {key === 'newPw' && form.newPw && (
                  <div className="mt-1.5">
                    <div className="flex gap-1">
                      {[0,1,2,3].map(i => (
                        <div key={i} className="h-1 flex-1 rounded-full transition-all"
                          style={{background: i < strength ? STRENGTH_COLORS[strength] : 'rgba(240,244,255,0.07)'}}/>
                      ))}
                    </div>
                    {strength > 0 && <p className="text-[10px] mt-0.5" style={{color:STRENGTH_COLORS[strength]}}>{STRENGTH_LABELS[strength]}</p>}
                  </div>
                )}
              </div>
            ))}
            <Button size="full" loading={loading} onClick={submit}>
              <Lock size={14}/> Update password
            </Button>
          </>
        )}
      </div>
    </Modal>
  )
}

// ---- SETTING ROW ----
function SettingRow({ icon: Icon, iconColor = 'text-gold', iconBg = 'bg-gold/10', title, sub, action, danger }) {
  return (
    <div className={`flex items-center gap-3 py-3.5 border-b border-white/5 last:border-0 group ${danger ? 'cursor-pointer hover:bg-danger/4 -mx-4 px-4 rounded-xl transition-colors' : ''}`}
      onClick={danger ? action : undefined}>
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
        <Icon size={16} className={iconColor}/>
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold ${danger ? 'text-danger' : 'text-white'}`}>{title}</p>
        {sub && <p className="text-xs text-muted-2 mt-0.5">{sub}</p>}
      </div>
      {action && !danger && (
        <button onClick={action}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:opacity-80"
          style={{background:'rgba(201,168,76,0.08)',border:'1px solid rgba(201,168,76,0.2)',color:'#C9A84C'}}>
          Change <ChevronRight size={11}/>
        </button>
      )}
      {danger && <ChevronRight size={14} className="text-danger/60"/>}
    </div>
  )
}

// ---- TOGGLE ROW ----
function ToggleRow({ icon: Icon, iconColor, iconBg, title, sub, value, onChange }) {
  return (
    <div className="flex items-center gap-3 py-3.5 border-b border-white/5 last:border-0">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
        <Icon size={16} className={iconColor}/>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold">{title}</p>
        {sub && <p className="text-xs text-muted-2 mt-0.5">{sub}</p>}
      </div>
      <button onClick={() => onChange(!value)}
        className={`relative w-11 h-6 rounded-full transition-all duration-300 flex-shrink-0 ${value ? 'bg-success' : 'bg-white/15'}`}>
        <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-300 ${value ? 'left-5' : 'left-0.5'}`}/>
      </button>
    </div>
  )
}

// ---- MAIN COMPONENT ----
export default function SettingsPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  // Modals
  const [showChangePin, setShowChangePin] = useState(false)
  const [showChangePw,  setShowChangePw]  = useState(false)
  const [showPinToSave, setShowPinToSave] = useState(false)
  const [pinLoading,    setPinLoading]    = useState(false)

  // Profile form
  const [profile, setProfile] = useState({
    firstname: user?.firstname || 'Jean',
    lastname:  user?.lastname  || 'Mutabazi',
    email:     user?.email     || 'jean@example.com',
    phone:     user?.phone     || '0781234567',
  })
  const [profileDirty, setProfileDirty] = useState(false)

  // Security toggles
  const [withdrawBlocked,   setWithdrawBlocked]   = useState(false)
  const [loginNotifications,setLoginNotifications] = useState(true)
  const [txNotifications,   setTxNotifications]   = useState(true)
  const [twoFactor,         setTwoFactor]         = useState(false)

  const setP = (k, v) => { setProfile(p => ({...p,[k]:v})); setProfileDirty(true) }

  const handleSaveProfile = () => setShowPinToSave(true)

  const handlePinConfirm = async (pin) => {
    setPinLoading(true)
    try {
      // await api.put('/customer/profile', { ...profile, pin })
      await new Promise(r => setTimeout(r, 1000))
      if (pin === '123456') {
        setShowPinToSave(false)
        setProfileDirty(false)
        toast.success('Profile updated successfully!')
      } else {
        toast.error('Incorrect PIN.')
      }
    } catch { toast.error('Failed to update profile.') }
    finally { setPinLoading(false) }
  }

  const handleToggleWithdraw = (val) => {
    setWithdrawBlocked(val)
    toast.success(val ? '🔒 Withdrawal modal blocked for 24 hours' : '🔓 Withdrawal modal re-enabled')
  }

  const handleLogout = () => {
    logout()
    navigate('/')
    toast.success('Signed out successfully')
  }

  return (
    <DashboardLayout navItems={NAV_ITEMS} role="customer">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-black tracking-tight">Settings</h1>
          <p className="text-sm text-muted-2 mt-0.5">Manage your profile, security and preferences</p>
        </div>

        {/* PROFILE CARD */}
        <Card className="mb-4">
          {/* Avatar + account info */}
          <div className="flex items-center gap-4 pb-5 mb-5 border-b border-white/6">
            <div className="w-16 h-16 rounded-2xl bg-success/10 border border-success/20 flex items-center justify-center text-success text-xl font-black flex-shrink-0">
              {profile.firstname[0]}{profile.lastname[0]}
            </div>
            <div>
              <p className="font-black text-lg">{profile.firstname} {profile.lastname}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs font-mono text-gold/70">••••7842 6113 30</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-success/10 text-success border border-success/20 font-semibold">Active</span>
              </div>
              <p className="text-xs text-muted-2 mt-0.5">Customer account</p>
            </div>
          </div>

          {/* Profile form */}
          <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
            <User size={14} className="text-gold"/> Personal information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5">First name</label>
              <input className="nb-input no-icon" value={profile.firstname}
                onChange={e => setP('firstname', e.target.value)}/>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5">Last name</label>
              <input className="nb-input no-icon" value={profile.lastname}
                onChange={e => setP('lastname', e.target.value)}/>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5 flex items-center gap-1">
                <Mail size={10}/> Email
              </label>
              <input className="nb-input no-icon" type="email" value={profile.email}
                onChange={e => setP('email', e.target.value)}/>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5 flex items-center gap-1">
                <Phone size={10}/> Phone number
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2">🇷🇼</span>
                <input className="nb-input" style={{paddingLeft:'2.4rem'}} value={profile.phone}
                  onChange={e => setP('phone', e.target.value.replace(/\D/g,''))} maxLength={10}/>
              </div>
            </div>
          </div>

          {profileDirty && (
            <div className="flex items-center justify-between p-3 rounded-xl mb-4"
              style={{background:'rgba(201,168,76,0.06)',border:'1px solid rgba(201,168,76,0.18)'}}>
              <p className="text-xs text-muted-2">You have unsaved changes — PIN required to save.</p>
              <Button size="sm" onClick={handleSaveProfile}>
                <Save size={12}/> Save
              </Button>
            </div>
          )}

          {/* Read-only fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label:'National ID', val:'1 2000 7 ••••••••• 89', Icon: CreditCard },
              { label:'Account number', val:'••••••7842 6113 30', Icon: CreditCard },
            ].map(({label, val, Icon}) => (
              <div key={label} className="p-3 rounded-xl" style={{background:'rgba(10,22,40,0.5)',border:'1px solid rgba(240,244,255,0.05)'}}>
                <p className="text-[10px] text-muted-2 font-semibold uppercase tracking-wider mb-1">{label}</p>
                <p className="text-sm font-mono font-semibold text-muted">{val}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* SECURITY */}
        <Card className="mb-4">
          <h3 className="text-sm font-bold mb-1 flex items-center gap-2">
            <Lock size={14} className="text-gold"/> Security
          </h3>
          <p className="text-xs text-muted-2 mb-4">Manage your PIN, password and account security</p>

          <SettingRow icon={KeyRound} title="Change PIN" sub="Update your 4–6 digit transaction PIN"
            action={() => setShowChangePin(true)}/>
          <SettingRow icon={Lock} title="Change Password" sub="Update your account login password"
            action={() => setShowChangePw(true)}/>
          <ToggleRow icon={Fingerprint} iconColor="text-accent" iconBg="bg-accent/10"
            title="Two-factor authentication"
            sub="Require OTP on every login for extra security"
            value={twoFactor} onChange={v => { setTwoFactor(v); toast.success(v?'2FA enabled':'2FA disabled') }}/>
        </Card>

        {/* WITHDRAW BLOCK */}
        <Card className="mb-4">
          <h3 className="text-sm font-bold mb-1 flex items-center gap-2">
            <ShieldCheck size={14} className="text-gold"/> Fraud Protection
          </h3>
          <p className="text-xs text-muted-2 mb-4">Protect yourself from unauthorized agent withdrawal requests</p>

          <ToggleRow
            icon={withdrawBlocked ? ShieldOff : ShieldCheck}
            iconColor={withdrawBlocked ? 'text-danger' : 'text-success'}
            iconBg={withdrawBlocked ? 'bg-danger/10' : 'bg-success/10'}
            title="Block withdrawal modals"
            sub={withdrawBlocked
              ? 'Agents cannot trigger withdrawal popups on your account right now'
              : 'Agents can send you withdrawal authorization requests'}
            value={withdrawBlocked}
            onChange={handleToggleWithdraw}/>

          {withdrawBlocked && (
            <Alert variant="warn" className="mt-3">
              Withdrawal modals are currently blocked. Visit your nearest agent and ask them to re-enable from their portal when you want to withdraw.
            </Alert>
          )}
        </Card>

        {/* NOTIFICATIONS */}
        <Card className="mb-4">
          <h3 className="text-sm font-bold mb-1 flex items-center gap-2">
            <Bell size={14} className="text-gold"/> Notifications
          </h3>
          <p className="text-xs text-muted-2 mb-4">Choose what activity sends you email alerts</p>

          <ToggleRow icon={Bell} iconColor="text-gold" iconBg="bg-gold/10"
            title="Transaction alerts"
            sub="Email me on every deposit, withdrawal, send and receive"
            value={txNotifications}
            onChange={v => { setTxNotifications(v); toast.success(v?'Transaction alerts on':'Transaction alerts off') }}/>

          <ToggleRow icon={ShieldCheck} iconColor="text-accent" iconBg="bg-accent/10"
            title="Login notifications"
            sub="Email me whenever my account is signed into"
            value={loginNotifications}
            onChange={v => { setLoginNotifications(v); toast.success(v?'Login alerts on':'Login alerts off') }}/>
        </Card>

        {/* DANGER ZONE */}
        <Card>
          <h3 className="text-sm font-bold mb-1 flex items-center gap-2 text-danger">
            <AlertTriangle size={14}/> Account actions
          </h3>
          <p className="text-xs text-muted-2 mb-4">Irreversible or critical account actions</p>

          <SettingRow icon={LogOut} iconColor="text-danger" iconBg="bg-danger/10"
            title="Sign out" sub="End your current session on this device"
            danger action={handleLogout}/>
        </Card>

      </div>

      {/* Modals */}
      {showChangePin && <ChangePinModal onClose={() => setShowChangePin(false)}/>}
      {showChangePw  && <ChangePasswordModal onClose={() => setShowChangePw(false)}/>}
      {showPinToSave && (
        <PinModal
          title="Confirm profile update"
          sub="Enter your PIN to save changes to your profile"
          onClose={() => setShowPinToSave(false)}
          onConfirm={handlePinConfirm}
          loading={pinLoading}/>
      )}
    </DashboardLayout>
  )
}