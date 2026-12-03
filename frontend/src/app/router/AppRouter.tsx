import { InstitutionalBrandProvider } from "@/features/settings/InstitutionalBrandProvider"
import { AcademicProvider } from "@/app/providers/AcademicProvider"
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useParams,
} from "react-router-dom"
import { Dashboard } from "@/app/layouts/Dashboard"
import { Login } from "@/features/auth/pages/Login"
import { Register } from "@/features/auth/pages/Register"
import { SupportPage } from "@/features/auth/pages/SupportPage"
import { useDemoSession } from "@/app/providers/session"
import { canView, dashboardPath, roleSlug, viewLabels } from "./permissions"
import type { SessionUser } from "@/shared/types"
function Feedback({ code, user }: { code: 403 | 404; user: SessionUser | null }) {
  return (
    <main className="mx-auto max-w-lg p-8">
      <h1 className="text-3xl font-bold">
        {code} — {code === 403 ? "Acesso não autorizado" : "Página não encontrada"}
      </h1>
      <Link
        className="mt-6 inline-block text-teal-dark underline"
        to={user ? dashboardPath(user.profile) : "/login"}
      >
        Voltar ao início
      </Link>
    </main>
  )
}
function PrivatePage({
  user,
  update,
}: {
  user: SessionUser | null
  update: (next: SessionUser | null) => void
}) {
  const { perfil, view } = useParams()
  const navigate = useNavigate()
  if (!user) return <Navigate to="/login" replace />
  if (perfil !== roleSlug[user.profile]) return <Feedback code={403} user={user} />
  if (!view) return <Navigate to={dashboardPath(user.profile)} replace />
  if (!Object.prototype.hasOwnProperty.call(viewLabels, view))
    return <Feedback code={404} user={user} />
  if (!canView(user.profile, view)) return <Feedback code={403} user={user} />
  return (
    <Dashboard
      user={user}
      activeView={view}
      setActiveView={(next) => navigate(dashboardPath(user.profile, next))}
      onUpdateUser={update}
      onLogout={() => {
        update(null)
        navigate("/login", { replace: true })
      }}
    />
  )
}
function AppRoutes() {
  const { user, update } = useDemoSession()
  const navigate = useNavigate()
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to={user ? dashboardPath(user.profile) : "/login"} replace />}
      />
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to={dashboardPath(user.profile)} replace />
          ) : (
            <Login
              onLogin={(next) => {
                update(next)
                navigate(dashboardPath(next.profile), { replace: true })
              }}
              onRegister={() => navigate("/cadastro")}
              onSupport={() => navigate("/suporte")}
            />
          )
        }
      />
      <Route
        path="/cadastro"
        element={
          user ? (
            <Navigate to={dashboardPath(user.profile)} replace />
          ) : (
            <Register onBack={() => navigate("/login")} />
          )
        }
      />
      <Route path="/suporte" element={<SupportPage onBack={() => navigate("/login")} />} />
      <Route path="/app/:perfil" element={<PrivatePage user={user} update={update} />} />
      <Route path="/app/:perfil/:view" element={<PrivatePage user={user} update={update} />} />
      <Route path="*" element={<Feedback code={404} user={user} />} />
    </Routes>
  )
}
export function AppRouter() {
  return (
    <AcademicProvider>
      <InstitutionalBrandProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </InstitutionalBrandProvider>
    </AcademicProvider>
  )
}
