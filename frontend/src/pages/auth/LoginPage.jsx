import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, Lock, ShieldCheck, Store, User, Landmark } from 'lucide-react'
import { Button, Input, Alert, Modal, ModalHead, Divider } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import api from '../../utils/api'
import toast from 'react-hot-toast'

const ROLES = [
  { id: 'customer', label: 'Customer',    Icon: User,        placeholder: 'you@example.com' },
  { id: 'agent',    label: 'Agent',       Icon: Store,       placeholder: 'agent@nexbank.rw' },
  { id: 'admin',    label: 'Manager',     Icon: ShieldCheck, placeholder: 'manager@nexbank.rw' },
]

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState('customer')
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (k, v) => { setForm(p => ({...p, [k]: v})); setError('') }

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    if (!form.email || !form.password) { setError('Please fill in all fields.'); return }
    setLoading(true)
    try {
      const res = await api.post('/auth/login', { ...form, role })
      login(res.data.user, res.data.access_token)
      toast.success(`Welcome back, ${res.data.user.firstname}!`)
      navigate(`/${role}/dashboard`)
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }

  const activeRole = ROLES.find(r => r.id === role)

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{background:'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(22,43,85,0.5), #0A1628)'}}>

      {/* Logo top */}
      <div className="absolute top-6 left-6 flex items-center gap-2 text-lg font-black cursor-pointer" onClick={()=>navigate('/')}>
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-gold-dark to-gold flex items-center justify-center">
          <Landmark size={14} className="text-navy"/>
        </div>
        Nex<span className="text-gold">Bank</span>
      </div>

      <div className="w-full max-w-md animate-slideUp">
        {/* Role Tabs */}
        <div className="flex gap-1.5 p-1 rounded-xl mb-5" style={{background:'rgba(10,22,40,0.8)'}}>
          {ROLES.map(r => (
            <button key={r.id} onClick={() => setRole(r.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-all ${
                role === r.id ? 'text-gold bg-gold/10 border border-gold/20' : 'text-muted-2 hover:text-muted'
              }`}>
              <r.Icon size={13}/> {r.label}
            </button>
          ))}
        </div>

        {/* Card */}
        <div className="rounded-modal border border-gold/12 p-8" style={{background:'#0F2040'}}>
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-gold-dark to-gold flex items-center justify-center mx-auto mb-3">
              <activeRole.Icon size={20} className="text-navy"/>
            </div>
            <h1 className="text-xl font-bold">Welcome back</h1>
            <p className="text-sm text-muted mt-0.5">Sign in to your {activeRole.label} portal</p>
          </div>

          {error && <Alert variant="error" className="mb-4">{error}</Alert>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Email address" icon={Mail} type="email"
              placeholder={activeRole.placeholder}
              value={form.email} onChange={e => set('email', e.target.value)}/>

            <Input label="Password" icon={Lock} type="password"
              placeholder="Enter your password"
              value={form.password} onChange={e => set('password', e.target.value)}
              rightEl={
                <span className="text-xs text-gold cursor-pointer font-semibold hover:underline">
                  Forgot?
                </span>
              }/>

            <Button type="submit" size="full" loading={loading}>
              Sign in as {activeRole.label}
            </Button>
          </form>

          {role === 'customer' && (
            <>
              <Divider label="new to nexbank?"/>
              <p className="text-center text-sm text-muted">
                No account yet?{' '}
                <Link to="/signup" className="text-gold font-semibold hover:underline">Create one free</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}