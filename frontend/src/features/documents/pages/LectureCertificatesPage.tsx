import { useState } from "react"
import { Icon } from "@/shared/ui/Icon"
import { PageHeading } from "@/shared/ui/PageHeading"
import {
  mockRegistrationRequests,
  systemState,
  mockUserNotifications,
  mockLectures,
  mockUploadedDocuments,
  mockDocumentRequests,
  mockDocumentArchive,
} from "@/mocks/legacyData"
import {
  AcademicDocumentRequest,
  ArchivedDocument,
  Profile,
  SessionUser,
  UploadedDocumentStatus,
} from "@/shared/types"
import {
  mockCpfForUser,
  downloadExport,
  formatLectureDate,
  lectureCertificateContent,
} from "@/features/overview/legacyHelpers"

export function LectureCertificatesPage({ user }: { user: SessionUser }) {
  const certificates = mockLectures.flatMap((lecture) =>
    lecture.certificatesIssued
      ? lecture.participants
          .filter(
            (participant) =>
              participant.present &&
              (participant.name === user.name ||
                (user.name === "Facilitador" && participant.role === "Facilitador")),
          )
          .map((participant) => ({ lecture, participant }))
      : [],
  )
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Documentos pessoais"
        title="Certificados e declarações"
        description="Acesse os certificados liberados pela Secretaria após a confirmação de presença."
        action={<span className="badge badge-blue">{certificates.length} disponíveis</span>}
      />
      <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
        <h2 className="text-lg font-extrabold">Certificados de palestra</h2>
        <div className="mt-5 space-y-3">
          {certificates.length ? (
            certificates.map(({ lecture, participant }) => (
              <div
                key={lecture.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-100 p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <span className="card-icon bg-blue-soft text-brand-blue">
                    <Icon name="certificate" />
                  </span>
                  <div>
                    <div className="text-sm font-extrabold">Certificado de Palestra</div>
                    <div className="mt-1 text-xs text-muted">
                      {lecture.title} · {formatLectureDate(lecture.date)}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() =>
                    downloadExport(
                      `Certificado - ${lecture.title}`,
                      lectureCertificateContent(lecture, participant),
                      "pdf",
                    )
                  }
                  className="rounded-xl bg-brand-orange px-5 py-3 text-xs font-extrabold text-white"
                >
                  Baixar PDF
                </button>
              </div>
            ))
          ) : (
            <div className="rounded-2xl bg-slate-50 p-8 text-center text-xs text-muted">
              Os certificados aparecerão aqui após a emissão pela Secretaria.
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
