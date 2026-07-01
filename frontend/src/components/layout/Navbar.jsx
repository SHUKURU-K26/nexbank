import { useState } from 'react'
import { Landmark, Menu, X } from 'lucide-react'
import { Button } from '../ui'

export default function NavBar({ onLogin, onSignup }) {
  const [open, setOpen] = useState(false)

  const links = ['Features', 'How it works', 'Agents', 'About']

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-[68px] flex items-center justify-between px-[6%]"
      style={{background:'rgba(10,22,40,0.92)',backdropFilter:'blur(24px)',borderBottom:'1px solid rgba(201,168,76,0.12)'}}>

      {/* Logo */}
      <div className="flex items-center gap-2.5 text-xl font-black tracking-tight cursor-pointer">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-gold-dark to-gold flex items-center justify-center">
          <Landmark size={16} className="text-navy"/>
        </div>
        Nex<span className="text-gold">Bank</span>
      </div>

      {/* Desktop links */}
      <div className="hidden md:flex items-center gap-8">
        {links.map(l => (
          <span key={l} className="text-sm font-medium text-muted cursor-pointer hover:text-gold transition-colors">{l}</span>
        ))}
      </div>

      {/* Desktop buttons */}
      <div className="hidden md:flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onLogin}>Sign in</Button>
        <Button size="sm" onClick={onSignup}>Open account</Button>
      </div>

      {/* Mobile hamburger */}
      <button className="md:hidden text-muted hover:text-white" onClick={()=>setOpen(o=>!o)}>
        {open ? <X size={22}/> : <Menu size={22}/>}
      </button>

      {/* Mobile menu */}
      {open && (
        <div className="absolute top-[68px] left-0 right-0 p-4 flex flex-col gap-3"
          style={{background:'rgba(10,22,40,0.98)',borderBottom:'1px solid rgba(201,168,76,0.12)'}}>
          {links.map(l => (
            <span key={l} className="text-sm font-medium text-muted py-1 cursor-pointer hover:text-gold">{l}</span>
          ))}
          <div className="flex gap-2 pt-2 border-t border-white/6">
            <Button variant="outline" size="sm" className="flex-1" onClick={()=>{onLogin();setOpen(false)}}>Sign in</Button>
            <Button size="sm" className="flex-1" onClick={()=>{onSignup();setOpen(false)}}>Open account</Button>
          </div>
        </div>
      )}
    </nav>
  )
}