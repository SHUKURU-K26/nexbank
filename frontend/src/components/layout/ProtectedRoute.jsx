import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function ProtectedRoute({ role }) {
  const { user, isAuth } = useAuth()
  if (!isAuth) return <Navigate to="/login" replace/>
  if (role && user?.role !== role) return <Navigate to={`/${user?.role}/dashboard`} replace/>
  return <Outlet/>
}