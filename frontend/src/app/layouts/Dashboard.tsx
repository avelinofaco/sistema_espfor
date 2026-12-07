import { useSyncExternalStore } from "react"
import { useDemoPreference } from "@/shared/lib/useDemoPreference"
import { resetAcademicDemo, getMockMode, mockKeys } from "@/mocks/repositories/academic"
import { useState } from "react"
import { Icon } from "@/shared/ui/Icon"
import { Sidebar } from "./Sidebar"
import { can, canManage, viewLabels } from "@/app/router/permissions"
import { getDemoRevision, subscribeDemo, mockUserNotifications } from "@/mocks/legacyData"
import { downloadDocument } from "@/features/overview/legacyHelpers"
import type { CalendarEvent, DashboardView, SessionUser } from "@/shared/types"
import { Cursos } from "@/features/courses/pages/Cursos"
import { CursosAluno } from "@/features/courses/pages/CursosAluno"
import { CursosSecretaria } from "@/features/enrollment/pages/CursosSecretaria"
import { Projetos } from "@/features/projects/pages/Projetos"
import { Turmas } from "@/features/classes/pages/Turmas"
import { LecturesPage, SpeakerMaterialsPage } from "@/features/lectures/pages/Palestras"
import { SecretaryLecturesPage } from "@/features/lectures/pages/SecretaryLecturesPage"
import { AttendancePage } from "@/features/attendance/pages/Acompanhamento"
import { FrequenciaProfessor } from "@/features/attendance/pages/FrequenciaProfessor"
import { VisaoGeralAluno } from "@/features/overview/pages/VisaoGeralAluno"
import { VisaoGeralPerfil } from "@/features/overview/pages/VisaoGeralPerfil"
import { VisaoGeralCoordenador } from "@/features/overview/pages/VisaoGeralCoordenador"
import { StudentDocumentsPage } from "@/features/documents/pages/StudentDocumentsPage"
import { SecretaryDocumentsPage } from "@/features/documents/pages/SecretaryDocumentsPage"
import { DocumentArchivePage } from "@/features/documents/pages/DocumentArchivePage"
import { LectureCertificatesPage } from "@/features/documents/pages/LectureCertificatesPage"
import { MaterialsPage } from "@/features/materials/pages/MaterialsPage"
import { ReportsPage } from "@/features/reports/pages/ReportsPage"
import { ManagementReportsPage } from "@/features/reports/pages/ManagementReportsPage"
import { StudentsPage } from "@/features/users/pages/StudentsPage"
import { AdminUserManagementPage } from "@/features/users/pages/AdminUserManagementPage"
import { SettingsPage } from "@/features/settings/pages/SettingsPage"
import { AuxiliaryTablesPage } from "@/features/settings/pages/AuxiliaryTablesPage"
import { SystemSettingsPage } from "@/features/settings/pages/SystemSettingsPage"
import { AuditLogsPage } from "@/features/audit/pages/AuditLogsPage"

export function Dashboard({
  activeView,
  setActiveView,
  user,

  onUpdateUser,

  onLogout,
}: {
  activeView: DashboardView
  setActiveView: (view: DashboardView) => void
  user: SessionUser

  onUpdateUser: (user: SessionUser) => void

  onLogout: () => void
}) {
  useSyncExternalStore(subscribeDemo, getDemoRevision)
  const [menuOpen, setMenuOpen] = useState(false)

  const [desktopOpen, setDesktopOpen] = useState(true)

  const [profileMenuOpen, setProfileMenuOpen] = useState(false)

  const [notificationOpen, setNotificationOpen] = useState(false)

  const [, setLectureVersion] = useState(0)

  const [calendarEvents, setCalendarEvents] = useDemoPreference<CalendarEvent[]>("calendar", [
    {
      id: 1,
      date: "Hoje, 14:00",
      title: "Aula de Vigilância em Saúde",
      type: "Aula",
      audience: "Aluno",
    },

    {
      id: 2,
      date: "Hoje, 17:00",
      title: "Prazo da atividade avaliativa",
      type: "Prazo",
      audience: "Aluno",
    },
  ])

  const userNotifications = mockUserNotifications.filter((notification) =>
    notification.userId
      ? notification.userId === user.userId
      : notification.user
        ? notification.user === user.name
        : notification.role === user.profile,
  )

  function renderPage() {
    switch (activeView) {
      case "projects":
        return <Projetos readOnly={!canManage(user.profile, "projects")} />

      case "courses":
        if (user.profile === "Aluno") return <CursosAluno user={user} />

        if (user.profile === "Secretária") return <CursosSecretaria profile={user.profile} />

        return <Cursos />

      case "classes":
        return user.profile === "Professor" ? (
          <FrequenciaProfessor />
        ) : (
          <Turmas profile={user.profile} />
        )

      case "students":
        return user.profile === "Administrador" ? (
          <AdminUserManagementPage />
        ) : (
          <StudentsPage profile={user.profile} />
        )

      case "attendance":
        return (
          <AttendancePage
            user={user}
            profile={user.profile}
            events={calendarEvents}
            setEvents={setCalendarEvents}
          />
        )

      case "documents":
        if (user.profile === "Aluno") return <StudentDocumentsPage user={user} />

        if (user.profile === "Facilitador") return <LectureCertificatesPage user={user} />

        return <SecretaryDocumentsPage profile={user.profile} />

      case "documentArchive":
        return user.profile === "Secretária" ? <DocumentArchivePage /> : null

      case "reports":
        return user.profile === "Administrador" ? (
          <ManagementReportsPage />
        ) : (
          <ReportsPage profile={user.profile} />
        )

      case "auditLogs":
        return user.profile === "Administrador" ? <AuditLogsPage /> : null

      case "materials":
        return user.profile === "Facilitador" ? (
          <SpeakerMaterialsPage
            user={user}
            onChange={() => setLectureVersion((version) => version + 1)}
          />
        ) : (
          <MaterialsPage readOnly={user.profile === "Aluno"} user={user} />
        )

      case "lectures":
        return can("lecture.write", user.profile) ? (
          <SecretaryLecturesPage onChange={() => setLectureVersion((version) => version + 1)} />
        ) : (
          <LecturesPage user={user} onNavigate={setActiveView} />
        )

      case "auxiliaryTables":
        return user.profile === "Administrador" ? <AuxiliaryTablesPage /> : null

      case "system":
        return user.profile === "Administrador" ? <SystemSettingsPage /> : null

      case "settings":
        return (
          <>
            <SettingsPage user={user} onUpdate={onUpdateUser} />
            <section className="mx-auto mt-6 max-w-7xl rounded-2xl bg-white p-5">
              <h2 className="font-bold">Ambiente de demonstração</h2>
              <p className="mt-2 text-sm text-muted">
                Use somente dados e arquivos fictícios. O armazenamento é local e não é segurança
                real.
              </p>
              <label className="field-label mt-3" htmlFor="mock-mode">
                Cenário dos repositórios assíncronos
              </label>
              <select
                id="mock-mode"
                className="standalone-input"
                defaultValue={getMockMode()}
                onChange={(event) => localStorage.setItem(mockKeys.mode, event.target.value)}
              >
                <option value="normal">Normal</option>
                <option value="empty">Vazio</option>
                <option value="error">Falha</option>
              </select>
              <button
                type="button"
                className="secondary-button mt-4"
                onClick={() => {
                  if (window.confirm("Restaurar todos os dados fictícios e arquivos locais?"))
                    void resetAcademicDemo().catch((error) => window.alert(String(error)))
                }}
              >
                Resetar demonstração
              </button>
            </section>
          </>
        )

      case "overview":
        if (user.profile === "Coordenador")
          return <VisaoGeralCoordenador onNavigate={setActiveView} />
        return user.profile === "Aluno" ? (
          <VisaoGeralAluno
            user={user}
            reminders={calendarEvents}
            onNavigate={setActiveView}
            onLectureChange={() => setLectureVersion((version) => version + 1)}
          />
        ) : (
          <VisaoGeralPerfil user={user} onNavigate={setActiveView} />
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-[80] focus:bg-white focus:p-3"
      >
        Pular para o conteúdo
      </a>
      <Sidebar
        open={menuOpen}
        desktopOpen={desktopOpen}
        setOpen={setMenuOpen}
        active={activeView}
        setActive={setActiveView}
        profile={user.profile}
        onLogout={onLogout}
      />
      <div className={desktopOpen ? "min-w-0 lg:pl-72" : "min-w-0"}>
        <header className="sticky top-0 z-20 flex h-20 min-w-0 items-center gap-2 border-b border-slate-200/70 bg-white/90 px-2 backdrop-blur-xl sm:px-8 lg:px-10">
          <button
            aria-label="Abrir menu"
            title="Abrir menu"
            onClick={() => setMenuOpen(true)}
            className="icon-button lg:hidden"
          >
            <Icon name="menu" />
          </button>
          <button
            type="button"
            aria-label="Alternar menu lateral"
            aria-expanded={desktopOpen}
            onClick={() => setDesktopOpen((v) => !v)}
            className="icon-button hidden lg:flex"
          >
            <Icon name="menu" />
          </button>
          <nav aria-label="Localização" className="min-w-0 truncate text-sm text-muted">
            {user.profile} / {viewLabels[activeView]}
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-3">
            <div className="relative">
              <button
                onClick={() => setNotificationOpen((value) => !value)}
                aria-label="Notificações"
                title="Notificações"
                className="icon-button relative"
              >
                <Icon name="bell" />
                {userNotifications.length > 0 && (
                  <span className="absolute right-2.5 top-2.5 size-2 rounded-full border-2 border-white bg-brand-orange" />
                )}
              </button>
              {notificationOpen && (
                <div className="absolute right-[-3rem] sm:right-0 top-14 z-50 w-[min(20rem,calc(100vw-1rem))] animate-reveal rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                  <div className="flex items-center justify-between px-2 pb-3">
                    <div className="text-sm font-extrabold">Notificações</div>
                    <span className="badge badge-orange">{userNotifications.length}</span>
                  </div>
                  <div className="max-h-80 space-y-2 overflow-y-auto">
                    {userNotifications.length ? (
                      userNotifications.map((notification) => (
                        <div key={notification.id} className="rounded-xl bg-slate-50 p-3">
                          <div className="text-xs font-extrabold">{notification.title}</div>
                          <p className="mt-1 text-xs leading-5 text-muted">
                            {notification.message}
                          </p>
                          {notification.downloadUrl ? (
                            <a
                              href={notification.downloadUrl}
                              download={notification.downloadFileName ?? "documento-espfor.pdf"}
                              className="mt-3 inline-flex rounded-lg bg-brand-orange px-3 py-2 text-xs font-extrabold text-white"
                            >
                              Baixar documento
                            </a>
                          ) : notification.downloadContent ? (
                            <button
                              onClick={() =>
                                downloadDocument(
                                  notification.downloadTitle ?? "Documento ESPFOR",

                                  notification.downloadContent ?? "",
                                )
                              }
                              className="mt-3 rounded-lg bg-brand-orange px-3 py-2 text-xs font-extrabold text-white"
                            >
                              Baixar documento
                            </button>
                          ) : null}
                        </div>
                      ))
                    ) : (
                      <div className="py-8 text-center text-xs text-muted">
                        Nenhuma notificação nova.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="mx-1 hidden h-8 w-px bg-slate-200 sm:block" />
            <div className="relative">
              <button
                onClick={() => setProfileMenuOpen((value) => !value)}
                className="flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-slate-100"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-teal-soft text-sm font-extrabold text-brand-teal">
                  {user.name

                    .split(" ")

                    .map((part) => part[0])

                    .slice(0, 2)

                    .join("")

                    .toUpperCase()}
                </span>
                <span className="hidden text-left sm:block">
                  <span className="block text-sm font-bold">{user.name}</span>
                  <span className="block text-xs font-medium text-muted">{user.profile}</span>
                </span>
                <Icon
                  name="chevron"
                  className={`hidden size-4 text-muted transition sm:block ${
                    profileMenuOpen ? "-rotate-90" : "rotate-90"
                  }`}
                />
              </button>
              {profileMenuOpen && (
                <div className="absolute right-0 top-14 z-50 w-56 animate-reveal rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="border-b border-slate-100 px-3 py-2 sm:hidden">
                    <div className="text-xs font-extrabold">{user.name}</div>
                    <div className="mt-1 text-xs text-muted">{user.profile}</div>
                  </div>
                  <button
                    onClick={() => {
                      setActiveView("settings")

                      setProfileMenuOpen(false)
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-xs font-bold hover:bg-slate-50"
                  >
                    <Icon name="user" className="size-4 text-brand-teal" />
                    Configurações do perfil
                  </button>
                  <button
                    onClick={onLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-xs font-bold text-brand-orange hover:bg-orange-soft"
                  >
                    <Icon name="arrow" className="size-4 rotate-180" />
                    Sair do sistema
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main id="main-content" className="min-w-0 px-3 py-8 sm:px-8 lg:px-10 lg:py-10">
          {renderPage()}
        </main>
      </div>
    </div>
  )
}
