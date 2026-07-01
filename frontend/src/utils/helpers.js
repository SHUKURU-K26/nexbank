// Format RWF amount
export const fmtRWF = (amount) =>
  `RWF ${Number(amount).toLocaleString('en-RW', { minimumFractionDigits: 0 })}`

// Format date
export const fmtDate = (date) =>
  new Date(date).toLocaleDateString('en-RW', { day: '2-digit', month: 'short', year: 'numeric' })

// Format datetime
export const fmtDateTime = (date) =>
  new Date(date).toLocaleString('en-RW', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })

// Validate Rwanda phone
export const isValidRwandaPhone = (phone) => /^07[2389]\d{7}$/.test(phone)

// Validate National ID (16 digits)
export const isValidNationalId = (id) => /^\d{16}$/.test(id)

// Validate email
export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

// Password strength (0-4)
export const getPasswordStrength = (pw) => {
  let s = 0
  if (pw.length >= 8) s++
  if (/[A-Z]/.test(pw)) s++
  if (/[0-9]/.test(pw)) s++
  if (/[^A-Za-z0-9]/.test(pw)) s++
  return s
}

// Calculate withdrawal charge
// 500–10000 RWF → 100 RWF
// Every additional 10000 → +100 RWF
export const calcWithdrawCharge = (amount) => {
  if (amount < 500) return 0
  const blocks = Math.ceil(amount / 10000)
  return blocks * 100
}

// Generate random 14-digit account number (for display/demo)
export const genAccountNumber = () => {
  const ts = Date.now().toString().slice(-8)
  const rand = Math.floor(Math.random() * 1000000).toString().padStart(6, '0')
  return ts + rand
}

// Mask account number: show last 4 digits
export const maskAccount = (acc) =>
  acc ? `•••• •••• ${acc.slice(-4)}` : '••••'

// Format OTP timer
export const fmtTimer = (secs) =>
  `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`

// Strength colors
export const STRENGTH_COLORS = ['', '#F87171', '#F59E0B', '#A3E635', '#2DD4BF']
export const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong']

// Transaction type colors
export const TX_COLORS = {
  deposit:  { bg: 'rgba(45,212,191,0.1)',  text: '#2DD4BF', icon: 'ArrowDownLeft' },
  withdraw: { bg: 'rgba(248,113,113,0.1)', text: '#F87171', icon: 'ArrowUpRight' },
  send:     { bg: 'rgba(248,113,113,0.1)', text: '#F87171', icon: 'Send' },
  receive:  { bg: 'rgba(45,212,191,0.1)',  text: '#2DD4BF', icon: 'ArrowDownLeft' },
  merchant: { bg: 'rgba(201,168,76,0.1)',  text: '#C9A84C', icon: 'Store' },
}