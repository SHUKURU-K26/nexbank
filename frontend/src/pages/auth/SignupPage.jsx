import { useState, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { User, Phone, CreditCard, Calendar, Mail, Lock, Landmark, CheckCircle } from 'lucide-react'
import { Button, Input, Alert, OtpInput, PasswordStrength, Divider } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { isValidRwandaPhone, isValidNationalId, isValidEmail, getPasswordStrength, fmtTimer } from '../../utils/helpers'
import api from '../../utils/api'
import toast from 'react-hot-toast'

export default function SignupPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(1) // 1=personal, 2=credentials, 3=otp, 4=success
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [otpVals, setOtpVals] = useState(['','','','','',''])
  const [otpTimer, setOtpTimer] = useState(300)
  const [pwStr, setPwStr] = useState(0)
  const otpRefs = useRef([])
  const timerRef = useRef(null)

  const [form, setForm] = useState({
    firstname: '', lastname: '', phone: '', nationalId: '', dob: '',
    email: '', password: '', confirm: ''
  })
  const [createdUser, setCreatedUser] = useState(null)

  const set = (k, v) => {
    setForm(p => ({...p, [k]: v}))
    setError('')
    if (k === 'password') setPwStr(getPasswordStrength(v))
  }

  const startTimer = () => {
    clearInterval(timerRef.current)
    setOtpTimer(300)
    timerRef.current = setInterval(() => setOtpTimer(t => { if(t <= 1) clearInterval(timerRef.current); return Math.max(0, t-1) }), 1000)
  }

  const submitStep1 = e => {
    e.preventDefault(); setError('')
    if (!form.firstname || !form.lastname || !form.phone || !form.nationalId || !form.dob) {
      setError('All fields are required.'); return
    }
    if (!isValidRwandaPhone(form.phone)) {
      setError('Enter a valid Rwanda phone number (e.g. 0781234567).'); return
    }
    if (!isValidNationalId(form.nationalId)) {
      setError('National ID must be exactly 16 digits.'); return
    }
    const age = (Date.now() - new Date(form.dob)) / (365.25 * 86400000)
    if (age < 18) { setError('You must be at least 18 years old.'); return }
    setStep(2)
  }

  const submitStep2 = async e => {
    e.preventDefault(); setError('')
    if (!form.email || !form.password || !form.confirm) { setError('All fields are required.'); return }
    if (!isValidEmail(form.email)) { setError('Enter a valid email address.'); return }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return }
    if (pwStr < 3) { setError('Password is too weak. Add uppercase, numbers and special characters.'); return }
    setLoading(true)
    try {
      await api.post('/auth/register', { ...form })
      setStep(3)
      startTimer()
      toast.success('OTP sent to your email!')
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const submitOtp = async e => {
    e.preventDefault(); setError('')
    const code = otpVals.join('')
    if (code.length < 6) { setError('Enter the complete 6-digit code.'); return }
    setLoading(true)
    try {
      const res = await api.post('/auth/verify-otp', { email: form.email, otp: code })
      setCreatedUser(res.data.user)
      setStep(4)
      clearInterval(timerRef.current)
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid or expired OTP code.')
    } finally {
      setLoading(false)
    }
  }

  const resendOtp = async () => {
    try {
      await api.post('/auth/resend-otp', { email: form.email })
      startTimer()
      setOtpVals(['','','','','',''])
      toast.success('New OTP sent!')
    } catch { toast.error('Failed to resend OTP.') }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 py-10"
      style={{background:'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(22,43,85,0.5), #0A1628)'}}>

      {/* Logo */}
      <div className="absolute top-6 left-6 flex items-center gap-2 text-lg font-black cursor-pointer" onClick={()=>navigate('/')}>
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-gold-dark to-gold flex items-center justify-center">
          <Landmark size={14} className="text-navy"/>
        </div>
        Nex<span className="text-gold">Bank</span>
      </div>

      <div className="w-full max-w-md animate-slideUp mt-8">

        {/* SUCCESS STATE */}
        {step === 4 && (
          <div className="rounded-modal border border-gold/12 p-8 text-center" style={{background:'#0F2040'}}>
            <div className="w-16 h-16 rounded-full border-2 border-success bg-success/8 flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={30} className="text-success"/>
            </div>
            <h1 className="text-xl font-bold mb-2">Account created!</h1>
            <p className="text-sm text-muted mb-4">
              Welcome to NexBank, <strong className="text-white">{createdUser?.firstname}</strong>. 
              Your 14-digit account number has been sent to your email.
            </p>
            <Alert variant="success" className="mb-5 text-left">
              Check your inbox — your account number and welcome details are on their way.
            </Alert>
            <Button size="full" onClick={() => navigate('/customer/dashboard')}>
              Go to my dashboard
            </Button>
          </div>
        )}

        {/* OTP STEP */}
        {step === 3 && (
          <div className="rounded-modal border border-gold/12 p-8" style={{background:'#0F2040'}}>
            <div className="text-center mb-5">
              <div className="w-12 h-12 rounded-2xl bg-gold/10 border border-gold/25 flex items-center justify-center mx-auto mb-3">
                <Mail size={20} className="text-gold"/>
              </div>
              <h1 className="text-xl font-bold">Verify your email</h1>
              <p className="text-sm text-muted mt-1">
                Enter the 6-digit code sent to <strong className="text-white">{form.email}</strong>
              </p>
            </div>

            {error && <Alert variant="error" className="mb-4">{error}</Alert>}

            <Alert variant={otpTimer > 0 ? 'info' : 'error'} className="mb-4">
              {otpTimer > 0 ? <>Code expires in <strong>{fmtTimer(otpTimer)}</strong></> : 'Code expired. Please resend.'}
            </Alert>

            <form onSubmit={submitOtp}>
              <OtpInput values={otpVals} onChange={setOtpVals} inputRefs={otpRefs}/>
              <Button type="submit" size="full" loading={loading} disabled={otpTimer === 0} className="mt-2">
                Verify and continue
              </Button>
            </form>
            <p className="text-center text-sm text-muted mt-4">
              Didn't get it?{' '}
              <span className="text-gold font-semibold cursor-pointer hover:underline" onClick={resendOtp}>Resend code</span>
            </p>
          </div>
        )}

        {/* STEP 1 & 2 */}
        {step <= 2 && (
          <div className="rounded-modal border border-gold/12 p-8" style={{background:'#0F2040'}}>
            <div className="text-center mb-5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-gold-dark to-gold flex items-center justify-center mx-auto mb-3">
                <User size={20} className="text-navy"/>
              </div>
              <h1 className="text-xl font-bold">Create account</h1>
              <p className="text-sm text-muted mt-0.5">Step {step} of 2 — {step === 1 ? 'Personal details' : 'Login credentials'}</p>
              {/* Progress */}
              <div className="flex gap-2 mt-3">
                {[1,2].map(s => (
                  <div key={s} className="flex-1 h-1 rounded-full transition-all"
                    style={{background: s <= step ? 'var(--gold)' : 'rgba(240,244,255,0.08)'}}/>
                ))}
              </div>
            </div>

            {error && <Alert variant="error" className="mb-4">{error}</Alert>}

            {step === 1 ? (
              <form onSubmit={submitStep1} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Input label="First name" icon={User} placeholder="John"
                    value={form.firstname} onChange={e => set('firstname', e.target.value)}/>
                  <Input label="Last name" icon={User} placeholder="Doe"
                    value={form.lastname} onChange={e => set('lastname', e.target.value)}/>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">Rwanda phone number</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base">🇷🇼</span>
                    <input className="nb-input" style={{paddingLeft:'2.4rem'}}
                      placeholder="0781234567" maxLength={10}
                      value={form.phone} onChange={e => set('phone', e.target.value.replace(/\D/g,''))}/>
                  </div>
                  <p className="text-xs text-muted-2 mt-1">10 digits, starts with 072, 073, 078 or 079</p>
                </div>

                <div>
                  <Input label="National ID number" icon={CreditCard}
                    placeholder="16-digit National ID" maxLength={16}
                    value={form.nationalId} onChange={e => set('nationalId', e.target.value.replace(/\D/g,''))}
                    hint={`${form.nationalId.length}/16 digits`}/>
                </div>

                <div>
                  <Input label="Date of birth" icon={Calendar} type="date"
                    value={form.dob} onChange={e => set('dob', e.target.value)}
                    max={new Date(Date.now() - 18*365.25*86400000).toISOString().split('T')[0]}
                    hint="You must be at least 18 years old"/>
                </div>

                <Button type="submit" size="full">Continue →</Button>
              </form>
            ) : (
              <form onSubmit={submitStep2} className="space-y-4">
                <Input label="Email address" icon={Mail} type="email"
                  placeholder="you@example.com"
                  value={form.email} onChange={e => set('email', e.target.value)}/>

                <div>
                  <Input label="Password" icon={Lock} type="password"
                    placeholder="Create a strong password"
                    value={form.password} onChange={e => set('password', e.target.value)}/>
                  {form.password && <PasswordStrength strength={pwStr}/>}
                  <p className="text-xs text-muted-2 mt-1">Min 8 chars · uppercase · number · special character</p>
                </div>

                <Input label="Confirm password" icon={Lock} type="password"
                  placeholder="Repeat your password"
                  value={form.confirm} onChange={e => set('confirm', e.target.value)}
                  error={form.confirm && form.password !== form.confirm ? 'Passwords do not match' : ''}/>

                <Button type="submit" size="full" loading={loading}>
                  Create my account
                </Button>
                <p className="text-center text-xs text-muted-2 cursor-pointer hover:text-muted" onClick={() => {setStep(1);setError('')}}>
                  ← Back to step 1
                </p>
              </form>
            )}

            <Divider label="already a member?"/>
            <p className="text-center text-sm text-muted">
              Have an account?{' '}
              <Link to="/login" className="text-gold font-semibold hover:underline">Sign in</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}