import { Eye, EyeOff, AlertTriangle, CheckCircle, Info, X } from 'lucide-react'
import { useState } from 'react'

/* ===== BUTTON ===== */
export function Button({ children, variant = 'primary', size = 'md', className = '', disabled, loading, onClick, type = 'button' }) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed'
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-5 py-2.5 text-sm', lg: 'px-7 py-3 text-base', full: 'w-full py-3 text-sm' }
  const variants = {
    primary:  'bg-gradient-to-r from-gold-dark to-gold text-navy hover:shadow-[0_6px_24px_rgba(201,168,76,0.35)] hover:-translate-y-0.5',
    outline:  'border border-gold/40 text-gold bg-transparent hover:bg-gold hover:text-navy',
    ghost:    'bg-white/5 text-muted hover:bg-white/10 hover:text-white border border-white/8',
    danger:   'bg-danger/10 text-danger border border-danger/25 hover:bg-danger/20',
    success:  'bg-success/10 text-success border border-success/25 hover:bg-success/20',
    accent:   'bg-accent/10 text-accent border border-accent/20 hover:bg-accent/20',
  }
  return (
    <button type={type} disabled={disabled || loading} onClick={onClick}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}>
      {loading && <span className="animate-spin-fast"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg></span>}
      {children}
    </button>
  )
}

/* ===== INPUT ===== */
export function Input({ label, icon: Icon, hint, error, type = 'text', className = '', rightEl, ...props }) {
  const [show, setShow] = useState(false)
  const isPass = type === 'password'
  return (
    <div className="space-y-1">
      {label && <label className="block text-xs font-semibold text-muted">{label}</label>}
      <div className="relative">
        {Icon && <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-2 pointer-events-none"/>}
        <input
          type={isPass ? (show ? 'text' : 'password') : type}
          className={`nb-input ${Icon ? '' : 'no-icon'} ${error ? 'border-danger/40' : ''} ${className}`}
          {...props}
        />
        {isPass && (
          <button type="button" onClick={()=>setShow(s=>!s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-2 hover:text-gold transition-colors">
            {show ? <EyeOff size={14}/> : <Eye size={14}/>}
          </button>
        )}
        {rightEl && <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightEl}</div>}
      </div>
      {hint && !error && <p className="text-xs text-muted-2">{hint}</p>}
      {error && <p className="text-xs text-danger flex items-center gap-1"><AlertTriangle size={11}/> {error}</p>}
    </div>
  )
}

/* ===== CARD ===== */
export function Card({ children, className = '', hover = false, onClick }) {
  return (
    <div onClick={onClick}
      className={`bg-surface/40 border border-white/5 rounded-card p-5 ${hover ? 'card-hover cursor-pointer' : ''} ${className}`}>
      {children}
    </div>
  )
}

/* ===== STAT CARD ===== */
export function StatCard({ title, value, icon: Icon, iconColor = 'text-gold', iconBg = 'bg-gold/10', sub, trend, className = '' }) {
  return (
    <Card className={className}>
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center`}>
          <Icon size={18} className={iconColor}/>
        </div>
        {trend !== undefined && (
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${trend >= 0 ? 'text-success bg-success/10' : 'text-danger bg-danger/10'}`}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="text-xl font-bold text-white mb-0.5">{value}</div>
      <div className="text-xs font-semibold text-muted-2">{title}</div>
      {sub && <div className="text-xs text-muted-2 mt-1">{sub}</div>}
    </Card>
  )
}

/* ===== BADGE ===== */
export function Badge({ children, variant = 'default' }) {
  const variants = {
    default: 'bg-white/8 text-muted',
    gold:    'bg-gold/10 text-gold border border-gold/20',
    success: 'bg-success/10 text-success border border-success/20',
    danger:  'bg-danger/10 text-danger border border-danger/20',
    accent:  'bg-accent/10 text-accent border border-accent/20',
    warn:    'bg-warn/10 text-warn border border-warn/20',
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-600 ${variants[variant]}`}>
      {children}
    </span>
  )
}

/* ===== ALERT ===== */
export function Alert({ children, variant = 'info', className = '' }) {
  const variants = {
    info:    { bg: 'bg-accent/8 border-accent/20 text-accent',   Icon: Info },
    success: { bg: 'bg-success/8 border-success/20 text-success', Icon: CheckCircle },
    error:   { bg: 'bg-danger/8 border-danger/20 text-danger',    Icon: AlertTriangle },
    warn:    { bg: 'bg-warn/8 border-warn/20 text-warn',          Icon: AlertTriangle },
  }
  const { bg, Icon } = variants[variant]
  return (
    <div className={`flex items-start gap-2 p-3 rounded-lg border text-sm ${bg} ${className}`}>
      <Icon size={15} className="mt-0.5 flex-shrink-0"/>
      <span>{children}</span>
    </div>
  )
}

/* ===== MODAL WRAPPER ===== */
export function Modal({ children, onClose, maxWidth = 'max-w-md' }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn"
      style={{background:'rgba(5,12,25,0.88)',backdropFilter:'blur(10px)'}}>
      <div className={`relative w-full ${maxWidth} max-h-[92vh] overflow-y-auto rounded-modal border border-gold/15 animate-slideUp`}
        style={{background:'#0F2040',boxShadow:'0 24px 80px rgba(0,0,0,0.5)'}}>
        {onClose && (
          <button onClick={onClose}
            className="absolute top-3.5 right-3.5 w-8 h-8 rounded-lg bg-white/4 text-muted hover:bg-danger/12 hover:text-danger transition-all flex items-center justify-center">
            <X size={14}/>
          </button>
        )}
        {children}
      </div>
    </div>
  )
}

/* ===== MODAL HEAD ===== */
export function ModalHead({ icon: Icon, iconEl, title, sub, children }) {
  return (
    <div className="text-center pt-8 pb-0 px-8">
      {iconEl || (Icon && (
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-gold-dark to-gold flex items-center justify-center mx-auto mb-3">
          <Icon size={22} className="text-navy"/>
        </div>
      ))}
      <h2 className="text-xl font-bold mb-1">{title}</h2>
      {sub && <p className="text-sm text-muted">{sub}</p>}
      {children}
    </div>
  )
}

/* ===== DIVIDER ===== */
export function Divider({ label }) {
  return (
    <div className="flex items-center gap-3 my-4">
      <div className="flex-1 h-px bg-white/6"/>
      {label && <span className="text-xs text-muted-2">{label}</span>}
      <div className="flex-1 h-px bg-white/6"/>
    </div>
  )
}

/* ===== OTP INPUT GROUP ===== */
export function OtpInput({ values, onChange, inputRefs }) {
  const handleChange = (i, val) => {
    if (val && !/^\d$/.test(val)) return
    const n = [...values]; n[i] = val; onChange(n)
    if (val && i < 5) inputRefs.current[i + 1]?.focus()
  }
  const handleKey = (i, e) => {
    if (e.key === 'Backspace' && !values[i] && i > 0) {
      inputRefs.current[i - 1]?.focus()
      const n = [...values]; n[i - 1] = ''; onChange(n)
    }
  }
  return (
    <div className="flex gap-2 justify-center my-4">
      {values.map((v, i) => (
        <input key={i} ref={el => inputRefs.current[i] = el}
          className="otp-input" maxLength={1} value={v}
          onChange={e => handleChange(i, e.target.value)}
          onKeyDown={e => handleKey(i, e)}
          inputMode="numeric" autoFocus={i === 0}/>
      ))}
    </div>
  )
}

/* ===== PASSWORD STRENGTH ===== */
export function PasswordStrength({ strength }) {
  const colors = ['', '#F87171', '#F59E0B', '#A3E635', '#2DD4BF']
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong']
  return (
    <div className="mt-1.5">
      <div className="flex gap-1">
        {[0,1,2,3].map(i => (
          <div key={i} className="str-seg" style={{background: i < strength ? colors[strength] : undefined}}/>
        ))}
      </div>
      {strength > 0 && <p className="text-xs mt-1" style={{color: colors[strength]}}>{labels[strength]} password</p>}
    </div>
  )
}

/* ===== SPINNER ===== */
export function Spinner({ size = 16 }) {
  return (
    <svg className="animate-spin-fast" width={size} height={size} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
    </svg>
  )
}

/* ===== EMPTY STATE ===== */
export function EmptyState({ icon: Icon, title, sub }) {
  return (
    <div className="text-center py-12">
      <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-3">
        <Icon size={24} className="text-muted-2"/>
      </div>
      <p className="font-semibold text-muted">{title}</p>
      {sub && <p className="text-sm text-muted-2 mt-1">{sub}</p>}
    </div>
  )
}

/* ===== PIN MODAL ===== */
export function PinModal({ title = 'Enter your PIN', sub, onConfirm, onClose, loading, extra }) {
  const [pin, setPin] = useState(['', '', '', '', '', ''])
  const refs = { current: [] }

  const handleChange = (i, val) => {
    if (val && !/^\d$/.test(val)) return
    const n = [...pin]; n[i] = val; setPin(n)
    if (val && i < 5) refs.current[i + 1]?.focus()
  }
  const handleKey = (i, e) => {
    if (e.key === 'Backspace' && !pin[i] && i > 0) {
      refs.current[i - 1]?.focus()
      const n = [...pin]; n[i - 1] = ''; setPin(n)
    }
  }

  return (
    <Modal onClose={onClose} maxWidth="max-w-sm">
      <ModalHead title={title} sub={sub}
        iconEl={
          <div className="w-12 h-12 rounded-2xl bg-gold/10 border border-gold/25 flex items-center justify-center mx-auto mb-3">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#C9A84C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
          </div>
        }/>
      {extra && <div className="px-8 pt-3">{extra}</div>}
      <div className="px-8 pb-8">
        <div className="flex gap-2 justify-center my-5">
          {pin.map((v, i) => (
            <input key={i} ref={el => refs.current[i] = el}
              className="otp-input" maxLength={1} value={v ? '•' : ''}
              onChange={e => handleChange(i, e.target.value)}
              onKeyDown={e => handleKey(i, e)}
              type="password" inputMode="numeric" autoFocus={i === 0}/>
          ))}
        </div>
        <Button size="full" loading={loading} onClick={() => onConfirm(pin.join(''))}>
          Confirm PIN
        </Button>
      </div>
    </Modal>
  )
}