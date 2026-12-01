import { Modal } from "@/shared/ui/Modal"
import { canView } from "@/app/router/permissions"
import { useState } from "react"
import { DashboardView, Profile } from "@/shared/types"
import { navigation } from "@/app/router/navigation"
import { Brand } from "@/shared/ui/Brand"
import { Icon } from "@/shared/ui/Icon"

export function Sidebar({
  open,
  desktopOpen,
  setOpen,
  active,
  setActive,
  profile,
  onLogout,
}: {
  open: boolean
  desktopOpen: boolean
  setOpen: (open: boolean) => void
  active: DashboardView
  setActive: (view: DashboardView) => void
  profile: Profile
  onLogout: () => void
}) {
  const [supportOpen, setSupportOpen] = useState(false)

  const visibleNavigation = navigation
    .filter((item) => canView(profile, item.id))
    .sort((a, b) => {
      if (profile !== "Secretária") return 0
      const order: DashboardView[] = [
        "overview",
        "projects",
        "courses",
        "classes",
        "students",
        "lectures",
        "documents",
        "documentArchive",
        "reports",
        "attendance",
      ]
      return order.indexOf(a.id) - order.indexOf(b.id)
    })

  return (
    <>
      {open && (
        <button
          aria-label="Fechar menu"
          title="Fechar menu"
          className="fixed inset-0 z-30 bg-ink/40 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 max-w-[85vw] flex-col overflow-y-auto bg-ink px-5 py-7 text-white transition-transform duration-300 ${
          (open ? "translate-x-0" : "-translate-x-full") +
          (desktopOpen ? " lg:translate-x-0" : " lg:-translate-x-full")
        }`}
      >
        <div className="px-2 [&_*]:text-white">
          <Brand />
        </div>
        <nav className="mt-12 flex-1 space-y-1">
          {visibleNavigation.map((item) => (
            <button
              key={item.label}
              onClick={() => {
                setActive(item.id)
                setOpen(false)
              }}
              aria-current={active === item.id ? "page" : undefined}
              className={`sidebar-link ${active === item.id ? "sidebar-link-active" : ""}`}
            >
              <Icon name={item.icon} className="size-5" />
              <span>
                {item.id === "documents" && profile === "Aluno"
                  ? "Documentos"
                  : item.id === "attendance" && (profile === "Aluno" || profile === "Professor")
                    ? profile === "Aluno"
                      ? "Frequências/Notas"
                      : "Notas"
                    : item.id === "attendance" && profile === "Secretária"
                      ? "Lembretes"
                      : item.id === "students" &&
                          (profile === "Coordenador" || profile === "Secretária")
                        ? "Usuários e acessos"
                        : item.id === "students" && profile === "Administrador"
                          ? "Gestão de Usuários"
                          : item.id === "materials" && profile === "Facilitador"
                            ? "Envio de materiais"
                            : item.id === "documents" && profile === "Facilitador"
                              ? "Certificados e Declarações"
                              : item.id === "lectures" && profile === "Facilitador"
                                ? "Minhas Palestras"
                                : item.id === "reports" && profile === "Administrador"
                                  ? "Relatórios Gerenciais"
                                  : item.label}
              </span>
            </button>
          ))}
        </nav>
        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
          <div className="mb-3 flex size-9 items-center justify-center rounded-xl bg-brand-teal/20 text-brand-teal">
            <Icon name="help" className="size-5" />
          </div>
          <div className="text-sm font-bold">Central de ajuda</div>
          <p className="mt-1 text-xs leading-5 text-white/55">
            Dúvidas sobre a plataforma? Estamos aqui para ajudar.
          </p>
          <button
            onClick={() => setSupportOpen(true)}
            className="mt-3 text-xs font-bold text-brand-orange"
          >
            Acessar suporte
          </button>
        </div>
        <button
          onClick={onLogout}
          className="mt-3 flex h-11 w-full items-center gap-3 rounded-xl px-4 text-xs font-bold text-white/55 transition hover:bg-brand-orange/15 hover:text-brand-orange"
        >
          <Icon name="arrow" className="size-4 rotate-180" />
          Sair do sistema
        </button>
      </aside>
      <Modal open={supportOpen} title="Como podemos ajudar?" onClose={() => setSupportOpen(false)}>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            setSupportOpen(false)
          }}
          className="w-full"
        >
          <p className="mt-2 text-sm text-muted">
            Envie sua dúvida para a equipe de suporte da ESPFOR.
          </p>
          <div className="mt-6 space-y-4">
            <select aria-label="Assunto do suporte" className="standalone-input">
              <option>Acesso à plataforma</option>
              <option>Cursos e inscrições</option>
              <option>Documentos e certificados</option>
              <option>Outro assunto</option>
            </select>
            <textarea
              aria-label="Descreva sua dúvida"
              required
              className="form-textarea"
              placeholder="Descreva sua dúvida ou problema"
            />
            <button className="primary-button">
              Enviar solicitação <Icon name="arrow" className="size-5" />
            </button>
          </div>
        </form>
      </Modal>
    </>
  )
}
