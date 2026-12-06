import { describe, expect, it } from "vitest"
import * as fixtures from "../src/mocks/fixtures/legacy"
import { operationalReport, reportCsv } from "../src/features/reports/operational"

describe("relatórios operacionais", () => {
  it("inclui cursos e turmas em atividade nos limites do período", () => {
    for (const type of ["Cursos", "Turmas"] as const) {
      const row = type === "Cursos" ? fixtures.courseData[0] : fixtures.classData[0]
      const report = operationalReport(fixtures, type, row.end, row.end)
      expect(report.rows.map((item) => item.id)).toContain(String(row.id))
      expect(operationalReport(fixtures, type, "2100-01-01").rows).toEqual([])
    }
  })

  it("filtra inscrições pela data e conserva as solicitações antigas na consulta geral", () => {
    const data = {
      ...fixtures,
      mockEnrollmentRequests: [
        { ...fixtures.mockEnrollmentRequests[0], id: 99, requested: "2026-12-06T12:00:00Z" },
        fixtures.mockEnrollmentRequests[1],
      ],
    }
    expect(operationalReport(data, "Inscrições").rows).toHaveLength(2)
    expect(
      operationalReport(data, "Inscrições", "2026-12-06", "2026-12-06").rows.map((r) => r.id),
    ).toEqual(["99"])
  })

  it("lista uma vez cada aluno matriculado nas turmas do intervalo", () => {
    const group = fixtures.classData[0]
    const data = {
      ...fixtures,
      classData: [group, { ...group, id: 99 }],
      mockClassRosters: {
        [group.id]: [fixtures.studentData[0]],
        99: [fixtures.studentData[0]],
      },
    }
    expect(operationalReport(data, "Alunos", group.start, group.end).rows).toHaveLength(1)
    expect(operationalReport(data, "Alunos", "2100-01-01").rows).toEqual([])
  })

  it("exporta somente os resultados visíveis, preservando acentos, delimitadores e aspas", () => {
    const data = {
      ...fixtures,
      courseData: [
        {
          ...fixtures.courseData[0],
          title: 'Oficina; "Saúde"',
          start: "2026-12-06",
          end: "2026-12-06",
        },
        { ...fixtures.courseData[1], title: "Curso antigo" },
      ],
    }
    const report = operationalReport(data, "Cursos", "2026-12-06", "2026-12-06")
    const csv = reportCsv(report)
    expect(csv.split("\r\n")).toHaveLength(2)
    expect(csv).toContain('"Oficina; ""Saúde"""')
    expect(csv).not.toContain("Curso antigo")
  })
})
