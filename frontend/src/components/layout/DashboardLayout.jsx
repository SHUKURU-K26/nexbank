import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Landmark, LogOut, ChevronLeft, ChevronRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function DashboardLayout({ children, navItems, role }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)

  const roleColors = {
    customer: { accent: '#2DD4BF', bg: 'rgba(45,212,191,0.1)', border: 'rgba(45,212,191,0.2)' },
    agent:    { accent: '#4A9EFF', bg: 'rgba(74,158,255,0.1)', border: 'rgba(74,158,255,0.2)' },
    admin:    { accent: '#C9A84C', bg: 'rgba(201,168,76,0.1)', border: 'rgba(201,168,76,0.2)' },
  }
  const rc = roleColors[role] || roleColors.customer

  const doLogout = () => { logout(); navigate('/') }

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/')

  return (
    <div className="flex min-h-screen" style={{background:'#0A1628'}}>

      {/* ====== DESKTOP SIDEBAR ====== */}
      <aside className={`hidden md:flex flex-col fixed top-0 left-0 bottom-0 z-40 transition-all duration-300 ${collapsed ? 'w-[68px]' : 'w-[230px]'}`}
        style={{background:'rgba(15,32,64,0.98)',borderRight:'1px solid rgba(240,244,255,0.05)'}}>

        {/* Logo */}
        <div className={`h-[68px] flex items-center gap-2.5 px-4 border-b border-white/5 flex-shrink-0 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center bg-gradient-to-br from-gold-dark to-gold">
            <Landmark size={16} className="text-navy"/>
          </div>
          {!collapsed && <span className="text-base font-black tracking-tight">Nex<span className="text-gold">Bank</span></span>}
        </div>

        {/* User pill */}
        {!collapsed && (
          <div className="mx-3 mt-4 mb-2 p-3 rounded-xl" style={{background: rc.bg, border: `1px solid ${rc.border}`}}>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold mb-1.5"
              style={{background: rc.accent + '22', color: rc.accent}}>
              {user?.firstname?.[0]}{user?.lastname?.[0]}
            </div>
            <div className="text-xs font-bold text-white truncate">{user?.firstname} {user?.lastname}</div>
            <div className="text-[10px] capitalize mt-0.5" style={{color: rc.accent}}>{role} portal</div>
          </div>
        )}

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-0.5">
          {navItems.map(item => {
            const Icon = item.icon
            const active = isActive(item.path)
            return (
              <button key={item.path} onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  active ? 'text-white' : 'text-muted hover:text-white hover:bg-white/5'
                } ${collapsed ? 'justify-center' : ''}`}
                style={active ? {background: rc.bg, color: rc.accent, border: `1px solid ${rc.border}`} : {}}>
                <Icon size={17} style={active ? {color: rc.accent} : {}}/>
                {!collapsed && <span>{item.label}</span>}
                {!collapsed && item.badge && (
                  <span className="ml-auto text-xs px-1.5 py-0.5 rounded-full bg-danger/20 text-danger font-semibold">{item.badge}</span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Collapse + Logout */}
        <div className="p-2 border-t border-white/5 space-y-1">
          <button onClick={doLogout}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted hover:text-danger hover:bg-danger/8 transition-all ${collapsed ? 'justify-center' : ''}`}>
            <LogOut size={16}/>
            {!collapsed && 'Sign out'}
          </button>
          <button onClick={() => setCollapsed(c => !c)}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-muted-2 hover:text-muted transition-all ${collapsed ? 'justify-center' : ''}`}>
            {collapsed ? <ChevronRight size={14}/> : <><ChevronLeft size={14}/><span>Collapse</span></>}
          </button>
        </div>
      </aside>

      {/* ====== MAIN CONTENT ====== */}
      <main className={`flex-1 transition-all duration-300 ${collapsed ? 'md:ml-[68px]' : 'md:ml-[230px]'} pb-20 md:pb-0`}>
        {/* Top bar - mobile */}
        <div className="md:hidden flex items-center justify-between px-4 h-14 sticky top-0 z-30"
          style={{background:'rgba(10,22,40,0.95)',backdropFilter:'blur(16px)',borderBottom:'1px solid rgba(240,244,255,0.05)'}}>
          <div className="flex items-center gap-2 text-base font-black">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-gradient-to-br from-gold-dark to-gold">
              <Landmark size={12} className="text-navy"/>
            </div>
            Nex<span className="text-gold">Bank</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
              style={{background: rc.bg, color: rc.accent, border: `1px solid ${rc.border}`}}>
              {user?.firstname?.[0]}{user?.lastname?.[0]}
            </div>
          </div>
        </div>

        {/* Page content */}
        <div className="p-4 md:p-6 lg:p-8">
          {children}
        </div>
      </main>

      {/* ====== MOBILE BOTTOM NAV ====== */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around px-2"
        style={{background:'rgba(10,22,40,0.97)',backdropFilter:'blur(20px)',borderTop:'1px solid rgba(240,244,255,0.07)',height:64,paddingBottom:'env(safe-area-inset-bottom)'}}>
        {navItems.slice(0, 5).map(item => {
          const Icon = item.icon
          const active = isActive(item.path)
          return (
            <button key={item.path} onClick={() => navigate(item.path)}
              className="flex flex-col items-center justify-center gap-1 flex-1 h-full relative transition-all"
              style={{color: active ? rc.accent : '#7A9AC8'}}>
              {item.badge && (
                <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-danger text-white text-[9px] font-bold flex items-center justify-center">{item.badge}</span>
              )}
              <div className={`p-1.5 rounded-xl transition-all ${active ? 'scale-110' : ''}`}
                style={active ? {background: rc.bg} : {}}>
                <Icon size={19}/>
              </div>
              <span className="text-[9px] font-semibold truncate max-w-[52px]">{item.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}