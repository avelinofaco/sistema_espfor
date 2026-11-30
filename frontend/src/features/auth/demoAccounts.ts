import type { SessionUser } from "../../shared/types"
export const demoAccounts: Record<string, SessionUser> = {
  "coordenador@espfor.demo": {
    userId: "demo-coordenador",
    name: "Coordenador",
    profile: "Coordenador",
  },
  "secretaria@espfor.demo": {
    userId: "demo-secretaria",
    name: "Secretária",
    profile: "Secretária",
  },
  "professor@espfor.demo": { userId: "demo-professor", name: "Professor", profile: "Professor" },
  "aluno@espfor.demo": { userId: "demo-aluno", name: "Aluno", profile: "Aluno" },
  "palestrante@espfor.demo": {
    userId: "demo-palestrante",
    name: "Lívia Andrade",
    profile: "Facilitador",
  },
  "facilitador@espfor.demo": {
    userId: "demo-palestrante",
    name: "Lívia Andrade",
    profile: "Facilitador",
  },
  "administrador@espfor.demo": {
    userId: "demo-administrador",
    name: "Administrador",
    profile: "Administrador",
  },
}
