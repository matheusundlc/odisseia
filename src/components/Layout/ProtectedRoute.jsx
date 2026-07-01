import { Navigate, useLocation } from "react-router-dom"
import { useAuth } from "../../hooks/useAuth.js"

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return null // evita flash de redirecionamento antes da sessão carregar

  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location }} />
  }

  return children
}
