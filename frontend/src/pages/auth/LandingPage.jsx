import { useNavigate } from 'react-router-dom'
import {
  ShieldCheck, Zap, QrCode, BarChart3, Users, FileText,
  ArrowRight, ArrowDownLeft, Store, Landmark, Facebook,
  Twitter, Linkedin, Instagram
} from 'lucide-react'

import NavBar from '../../components/layout/Navbar'

const TICKERS = [
  {pair:'USD/RWF',val:'1,290.50',up:true,chg:'+0.12%'},
  {pair:'EUR/RWF',val:'1,405.20',up:true,chg:'+0.18%'},
  {pair:'GBP/RWF',val:'1,640.75',up:false,chg:'-0.07%'},
  {pair:'USD/KES',val:'128.40',up:true,chg:'+0.21%'},
  {pair:'USD/UGX',val:'3,742.00',up:false,chg:'-0.14%'},
  {pair:'USD/TZS',val:'2,540.00',up:true,chg:'+0.09%'},
  {pair:'AED/RWF',val:'351.25',up:true,chg:'+0.05%'},
  {pair:'CNY/RWF',val:'178.90',up:false,chg:'-0.11%'},
  {pair:'JPY/RWF',val:'8.72',up:true,chg:'+0.03%'},
  {pair:'AUD/RWF',val:'845.30',up:false,chg:'-0.08%'},
]

const FEATURES = [
  { Icon: ShieldCheck, title:'Bank-grade security', txt:'PIN-protected transactions, end-to-end encryption and real-time fraud detection on every operation.' },
  { Icon: Zap,         title:'Instant transfers',   txt:'Send money to any NexBank member in seconds with live settlement and instant notifications.' },
  { Icon: QrCode,      title:'QR merchant payments',txt:'Scan QR codes at merchant partners and pay instantly — zero fees, no typing required.' },
  { Icon: BarChart3,   title:'Smart analytics',     txt:'Visual dashboards with spending breakdowns, top withdrawal reasons and budget planning tools.' },
  { Icon: Users,       title:'Agent network',        txt:'Deposit and withdraw cash at any of 2,400+ agents nationwide — banking without borders.' },
  { Icon: FileText,    title:'PDF reports',          txt:'Download detailed bank statements and financial reports in professional PDF format on demand.' },
]

const STEPS = [
  { num:'01', title:'Register',       txt:'Fill in your name, Rwanda phone, 16-digit National ID, email and date of birth.' },
  { num:'02', title:'Verify email',   txt:'Enter the 6-digit OTP sent to your email (valid 5 minutes) to confirm your identity.' },
  { num:'03', title:'Get your number',txt:'Your unique 14-digit account number is generated and emailed to you instantly.' },
  { num:'04', title:'Start banking',  txt:'Deposit via an agent, send money, pay merchants, and track everything from your dashboard.' },
]

const SECURITY = [
  { Icon: ShieldCheck, title:'PIN verification',  txt:'Every balance view and transaction requires your secure PIN.' },
  { Icon: Zap,         title:'OTP expiry',         txt:'One-time codes expire after exactly 5 minutes for maximum security.' },
  { Icon: Store,       title:'Withdraw block',     txt:'Temporarily block withdrawal modals to prevent unauthorized agent fraud.' },
  { Icon: ShieldCheck, title:'Encrypted data',     txt:'All data encrypted at rest and in transit using AES-256 standards.' },
]

function Ticker() {
  const items = [...TICKERS, ...TICKERS]
  return (
    <div className="overflow-hidden h-9 flex items-center"
      style={{background:'rgba(201,168,76,0.04)',borderBottom:'1px solid rgba(201,168,76,0.1)'}}>
      <div className="ticker-track flex gap-12 whitespace-nowrap">
        {items.map((t, i) => (
          <span key={i} className="inline-flex items-center gap-2 text-xs font-medium">
            <span className="text-muted-2 font-semibold">{t.pair}</span>
            <span className="text-white font-bold">{t.val}</span>
            <span className={t.up ? 'text-success' : 'text-danger'}>
              {t.up ? '↑' : '↓'} {t.chg}
            </span>
            <span className="text-white/10 ml-3">|</span>
          </span>
        ))}
      </div>
    </div>
  )
}

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen">
      <NavBar onLogin={() => navigate('/login')} onSignup={() => navigate('/signup')}/>
      <div className="mt-[68px]">
        <Ticker/>
      </div>

      {/* ===== HERO ===== */}
      <section className="min-h-[calc(100vh-104px)] grid grid-cols-1 lg:grid-cols-2 items-center px-[6%] py-16 gap-10 relative overflow-hidden">
        {/* Glows */}
        <div className="absolute inset-0 pointer-events-none"
          style={{background:'radial-gradient(ellipse 70% 70% at 100% 50%, rgba(22,43,85,0.55), transparent)'}}/>
        <div className="absolute w-[600px] h-[600px] -right-32 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{background:'radial-gradient(circle, rgba(201,168,76,0.07), transparent 65%)'}}/>
        <div className="absolute w-[400px] h-[400px] -left-20 bottom-0 pointer-events-none"
          style={{background:'radial-gradient(circle, rgba(74,158,255,0.05), transparent 65%)'}}/>

        {/* LEFT */}
        <div className="relative z-10 animate-fadeUp">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold text-gold uppercase tracking-wider mb-6"
            style={{background:'rgba(201,168,76,0.08)',border:'1px solid rgba(201,168,76,0.22)'}}>
            <ShieldCheck size={11}/> Rwanda's most secure digital bank
          </div>

          <h1 className="font-black tracking-tight leading-[1.06] mb-5"
            style={{fontSize:'clamp(2.3rem,4.5vw,4rem)',letterSpacing:'-2.5px'}}>
            Banking that<br/>works for <span className="gradient-text">everyone</span>
          </h1>

          <p className="text-muted text-lg leading-[1.75] max-w-[480px] mb-8">
            NexBank connects customers, agents, and managers on one secure platform. Deposit, withdraw, send money, and pay merchants — in real time with bank-grade encryption.
          </p>

          <div className="flex gap-3 flex-wrap mb-10">
            <button onClick={() => navigate('/signup')}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-navy font-bold text-sm transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(201,168,76,0.4)]"
              style={{background:'linear-gradient(135deg,#A07830,#C9A84C)'}}>
              <Users size={15}/> Open free account
            </button>
            <button onClick={() => navigate('/login')}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-sm border transition-all hover:border-gold/50 hover:text-gold"
              style={{background:'transparent',border:'1.5px solid rgba(240,244,255,0.12)',color:'var(--text)'}}>
              <ArrowRight size={15}/> Sign in
            </button>
          </div>

          {/* Stats */}
          <div className="flex gap-8 pt-6" style={{borderTop:'1px solid rgba(240,244,255,0.07)'}}>
            {[['50K+','Active members'],['2,400+','Agents nationwide'],['RWF 2.1B','Monthly volume']].map(([val,lbl])=>(
              <div key={lbl}>
                <div className="text-2xl font-black text-gold tracking-tight">{val}</div>
                <div className="text-xs text-muted-2 font-medium mt-0.5">{lbl}</div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT — floating card */}
        <div className="relative z-10 hidden lg:flex justify-center items-center">
          <div className="relative w-[310px]">
            {/* Bank card */}
            <div className="animate-float rounded-[22px] p-7 relative overflow-hidden"
              style={{background:'linear-gradient(135deg,#162B55,#243F78)',border:'1px solid rgba(201,168,76,0.2)',boxShadow:'0 24px 80px rgba(0,0,0,0.5)'}}>
              <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full"
                style={{background:'radial-gradient(circle,rgba(201,168,76,0.1),transparent)'}}/>
              {/* Chip */}
              <div className="w-10 h-8 rounded-lg mb-6 relative overflow-hidden"
                style={{background:'linear-gradient(135deg,#A07830,#C9A84C)'}}>
                <div className="absolute top-1/2 left-0 right-0 h-px bg-white/20"/>
                <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/20"/>
              </div>
              <div className="font-mono text-sm tracking-[3px] text-muted mb-6 font-semibold">•••• •••• •••• 7842</div>
              <div className="flex justify-between items-end">
                <div>
                  <div className="text-[10px] text-muted-2 uppercase tracking-widest">Account holder</div>
                  <div className="text-sm font-bold mt-0.5">Jean P. Mutabazi</div>
                  <div className="text-[10px] text-muted-2 uppercase tracking-widest mt-2">Valid thru</div>
                  <div className="text-xs font-bold mt-0.5">12/28</div>
                </div>
                <div className="text-2xl font-black text-gold tracking-tight">NB</div>
              </div>
            </div>

            {/* Notif 1 */}
            <div className="absolute -bottom-5 -left-12 flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl"
              style={{background:'rgba(10,22,40,0.96)',border:'1px solid rgba(201,168,76,0.15)',backdropFilter:'blur(16px)',animation:'float 5s 0.5s ease-in-out infinite'}}>
              <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{background:'rgba(45,212,191,0.12)'}}>
                <ArrowDownLeft size={14} className="text-success"/>
              </div>
              <div>
                <div className="text-xs font-bold">+RWF 50,000</div>
                <div className="text-[10px] text-muted-2">Deposit from Agent #024</div>
              </div>
            </div>

            {/* Notif 2 */}
            <div className="absolute -top-5 -right-10 flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl"
              style={{background:'rgba(10,22,40,0.96)',border:'1px solid rgba(201,168,76,0.15)',backdropFilter:'blur(16px)',animation:'float 4s 1s ease-in-out infinite'}}>
              <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{background:'rgba(201,168,76,0.12)'}}>
                <Store size={14} className="text-gold"/>
              </div>
              <div>
                <div className="text-xs font-bold">Merchant paid</div>
                <div className="text-[10px] text-muted-2">-RWF 12,500 · QR scan</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="py-20 px-[6%]">
        <div className="text-xs font-bold tracking-[3px] uppercase text-gold mb-2">Why NexBank</div>
        <h2 className="font-black tracking-tight mb-3" style={{fontSize:'clamp(1.7rem,3vw,2.6rem)',letterSpacing:'-1.2px'}}>
          Built different.<br/>Built for Rwanda.
        </h2>
        <p className="text-muted max-w-lg text-sm leading-relaxed">
          Everything you need from a modern bank — secured with PIN verification, instant notifications, and powerful analytics.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
          {FEATURES.map(({Icon, title, txt}, i) => (
            <div key={i} className="card-hover group relative rounded-card p-6 overflow-hidden"
              style={{background:'rgba(22,43,85,0.4)',border:'1px solid rgba(240,244,255,0.05)'}}>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{background:'linear-gradient(135deg,rgba(201,168,76,0.04),transparent)'}}/>
              <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 relative"
                style={{background:'rgba(201,168,76,0.08)',border:'1px solid rgba(201,168,76,0.15)'}}>
                <Icon size={18} className="text-gold"/>
              </div>
              <div className="font-bold text-sm mb-1.5 relative">{title}</div>
              <div className="text-xs text-muted leading-relaxed relative">{txt}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="py-20 px-[6%]" style={{background:'rgba(15,32,64,0.4)'}}>
        <div className="text-xs font-bold tracking-[3px] uppercase text-gold mb-2">The process</div>
        <h2 className="font-black tracking-tight mb-2" style={{fontSize:'clamp(1.7rem,3vw,2.6rem)',letterSpacing:'-1.2px'}}>
          Up and running<br/>in minutes
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10">
          {STEPS.map((s, i) => (
            <div key={i} className="text-center">
              <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 text-gold font-black text-lg"
                style={{border:'2px solid rgba(201,168,76,0.3)',background:'#0A1628'}}>
                {s.num}
              </div>
              <div className="font-bold text-sm mb-1">{s.title}</div>
              <div className="text-xs text-muted leading-relaxed">{s.txt}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== ROLES ===== */}
      <section className="py-20 px-[6%]">
        <div className="text-xs font-bold tracking-[3px] uppercase text-gold mb-2">Three portals</div>
        <h2 className="font-black tracking-tight mb-2" style={{fontSize:'clamp(1.7rem,3vw,2.6rem)',letterSpacing:'-1.2px'}}>
          Choose your role
        </h2>
        <p className="text-muted text-sm max-w-lg">Each user type gets a fully tailored dashboard — designed for how they actually use the system.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          {[
            { role:'admin', label:'Bank Manager', color:'#C9A84C', bg:'rgba(201,168,76,0.08)', border:'rgba(201,168,76,0.2)',
              Icon: ShieldCheck, desc:'Full control. Approve merchants, manage agents, generate bank-wide reports and monitor live currency exchange rates.', cta:'Admin portal', path:'/login' },
            { role:'agent', label:'Bank Agent', color:'#4A9EFF', bg:'rgba(74,158,255,0.08)', border:'rgba(74,158,255,0.2)',
              Icon: Store, desc:'The bridge between cash and digital. Handle customer deposits and withdrawals with real-time PIN authorization.', cta:'Agent portal', path:'/login' },
            { role:'customer', label:'Customer', color:'#2DD4BF', bg:'rgba(45,212,191,0.08)', border:'rgba(45,212,191,0.2)',
              Icon: Users, desc:'Send money, pay merchants with QR codes, track every transaction and plan your budget with smart analytics.', cta:'Open account', path:'/signup' },
          ].map(({label, color, bg, border, Icon, desc, cta, path}) => (
            <div key={label} className="card-hover rounded-card p-6 cursor-pointer" style={{background: bg, border:`1px solid ${border}`}}
              onClick={() => navigate(path)}>
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{background: bg, border:`1px solid ${border}`}}>
                <Icon size={24} style={{color}}/>
              </div>
              <div className="font-bold text-center mb-2">{label}</div>
              <div className="text-xs text-muted text-center leading-relaxed mb-4">{desc}</div>
              <button className="w-full py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all hover:opacity-80"
                style={{background: bg, border:`1px solid ${border}`, color}}>
                <ArrowRight size={13}/> {cta}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ===== SECURITY STRIP ===== */}
      <div className="py-12 px-[6%]" style={{background:'rgba(201,168,76,0.03)',borderTop:'1px solid rgba(201,168,76,0.08)',borderBottom:'1px solid rgba(201,168,76,0.08)'}}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {SECURITY.map(({Icon, title, txt}, i) => (
            <div key={i} className="text-center">
              <Icon size={26} className="text-gold mx-auto mb-2"/>
              <div className="font-bold text-sm mb-1">{title}</div>
              <div className="text-xs text-muted leading-relaxed">{txt}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ===== FOOTER ===== */}
      <footer className="py-8 px-[6%] flex flex-col md:flex-row justify-between items-center gap-4"
        style={{background:'rgba(5,12,25,0.95)',borderTop:'1px solid rgba(240,244,255,0.05)'}}>
        <div className="flex items-center gap-2 text-lg font-black">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-gold-dark to-gold flex items-center justify-center">
            <Landmark size={12} className="text-navy"/>
          </div>
          Nex<span className="text-gold">Bank</span>
        </div>
        <p className="text-xs text-muted-2">© 2026 NexBank Rwanda. Licensed by BNR. All rights reserved.</p>
        <div className="flex gap-4">
          {[Facebook, Twitter, Linkedin, Instagram].map((Icon, i) => (
            <Icon key={i} size={17} className="text-muted-2 cursor-pointer hover:text-gold transition-colors"/>
          ))}
        </div>
      </footer>
    </div>
  )
}