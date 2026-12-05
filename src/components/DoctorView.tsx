import React from 'react'
import { useState } from 'react'
import { useAuth } from '../auth'
import { useTranslation } from '../i18n'
import { useDoctorQueue } from '../hooks/useQueue'
import { PATIENT_STATUSES, visitTypeToStatus } from '../types'

interface DoctorViewProps {
  dayKey: string
}

export function DoctorView({ dayKey }: DoctorViewProps) {
  const { auth } = useAuth()
  const { translate } = useTranslation()
  const { patients } = useDoctorQueue()

  const [showCloseDayModal, setShowCloseDayModal] = useState(false)

  const totalCash = patients.filter((p: any) => !p.isCancelled && p.paymentMethod === 'cash')
    .reduce((sum: number, p: any) => sum + (p.paidAmount || 0), 0)
  const totalTransfers = patients.filter((p: any) => !p.isCancelled && p.paymentMethod === 'transfer')
    .reduce((sum: number, p: any) => sum + (p.paidAmount || 0), 0)
  const totalRevenue = totalCash + totalTransfers
  const newCases = patients.filter((p: any) => !p.isCancelled && p.visitType === 'new').length
  const consultationCases = patients.filter((p: any) => !p.isCancelled && p.visitType === 'consultation').length
  const serviceCases = patients.filter((p: any) => !p.isCancelled && p.visitType === 'service').length
  const cancelledCount = patients.filter((p: any) => p.isCancelled).length

  const handleAdvanceStatus = async (_patientId: string, _newStatus: string) => {
    // Would call editPatientWithLog - omitted for brevity
  }

  return (
    <div className="min-h-screen bg-medical-50 p-4">
      {/* Header */}
      <header className="mb-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-medical-navy">
            {translate('doctorView')}
          </h1>
          <div className="flex items-center gap-3">
            <span className="text-medical-500 text-sm">
              {translate('today')} {dayKey}
            </span>
            {auth.role === 'doctor' && (
              <button
                onClick={() => setShowCloseDayModal(true)}
                className="btn btn-outline text-sm px-3 py-1"
                title={translate('closeDay')}
              >
                {translate('closeDay')}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Live Queue Control */}
      <section className="mb-6">
        <h2 className="text-base font-semibold text-medical-700 mb-4 capitalize">
          {translate('liveQueue')}
        </h2>
        <div className="space-y-2">
          {patients.map((patient: any) => (
            <div
              key={patient.id}
              className={`card p-3 rounded-xl transition ${PATIENT_STATUSES.find((s: any) => s.value === patient.status)?.color ?? ''}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <span className="font-medium capitalize">{patient.name}</span>
                  <span className="text-xs capitalize text-medical-400">
                    {visitTypeToStatus[patient.visitType as keyof typeof visitTypeToStatus] ?? patient.visitType}
                  </span>
                </div>
                <span className={`text-xs font-bold ${PATIENT_STATUSES.find((s: any) => s.value === patient.status)?.color ?? 'text-medical-500'}`}>
                  {translate(patient.status)}
                </span>
              </div>
              {patient.status !== 'cancelled' && (
                <div className="mt-3 flex gap-2">
                  {patient.status !== 'in_exam' && (
                    <button
                      onClick={() => handleAdvanceStatus(patient.id, 'in_exam')}
                      className="btn btn-primary text-xs px-3 py-1"
                      title={translate('inExamBtn')}
                    >
                      {translate('inExamBtn')}
                    </button>
                  )}
                  {patient.status === 'in_exam' && (
                    <button
                      onClick={() => handleAdvanceStatus(patient.id, 'done')}
                      className="btn btn-primary text-xs px-3 py-1"
                      title={translate('doneBtn')}
                    >
                      {translate('doneBtn')}
                    </button>
                  )}
                  {patient.status === 'done' && (
                    <button
                      onClick={() => handleAdvanceStatus(patient.id, 'cancelled')}
                      className="btn btn-danger text-xs px-3 py-1"
                      title={translate('cancelBooking')}
                    >
                      {translate('cancelBooking')}
                    </button>
                  )}
                </div>
              )}
              {patient.hasEdits && (
                <span className="badge bg-amber-100 text-amber-800 text-xs mt-1">
                  {translate('editBadge')}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Edit Radar - show patients with edit badges */}
      {auth.role === 'doctor' && (
        <section className="mt-6">
          <h2 className="text-base font-semibold text-medical-700 mb-4 capitalize">
            {translate('editRadar')}
          </h2>
          {patients.filter((p: any) => p.hasEdits).map((patient: any) => (
            <div
              key={patient.id}
              className="card p-3 rounded-xl mb-3 border-l-4 border-amber-400"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium capitalize">{patient.name}</span>
                <span className="badge bg-amber-100 text-amber-800 text-xs">
                  {translate('editBadge')}
                </span>
              </div>
            </div>
          ))}
          {patients.every((p: any) => !p.hasEdits) && (
            <p className="text-medical-500 text-sm italic">
              {translate('editLogEmpty')}
            </p>
          )}
        </section>
      )}

      {/* Financial Header */}
      <section className="mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-4 mb-4">
          <div className="w-full sm:w-1/4">
            <p className="text-sm text-medical-500 capitalize">{translate('newCases')}</p>
            <p className="text-2xl font-bold text-medical-600">{newCases}</p>
          </div>
          <div className="w-full sm:w-1/4">
            <p className="text-sm text-medical-500 capitalize">{translate('consultationCases')}</p>
            <p className="text-2xl font-bold text-medical-600">{consultationCases}</p>
          </div>
          <div className="w-full sm:w-1/4">
            <p className="text-sm text-medical-500 capitalize">{translate('serviceCases')}</p>
            <p className="text-2xl font-bold text-medical-600">{serviceCases}</p>
          </div>
          <div className="w-full sm:w-1/4">
            <p className="text-sm text-medical-500 capitalize">{translate('totalCash')}</p>
            <p className="text-2xl font-bold text-medical-600">{totalCash}</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-4">
          <div className="w-full sm:w-1/4">
            <p className="text-sm text-medical-500 capitalize">{translate('totalTransfers')}</p>
            <p className="text-2xl font-bold text-medical-700">{totalTransfers}</p>
          </div>
          <div className="w-full sm:w-1/4">
            <p className="text-sm text-medical-500 capitalize">{translate('totalRevenue')}</p>
            <p className="text-2xl font-bold text-medical-700">{totalRevenue}</p>
          </div>
          <div className="w-full sm:w-1/4">
            <p className="text-sm text-medical-500 capitalize">{translate('cancelledCount')}</p>
            <p className="text-2xl font-bold text-medical-500">{cancelledCount}</p>
          </div>
        </div>
      </section>

      {/* Close Day Modal */}
      {auth.role === 'doctor' && showCloseDayModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="card p-8 max-w-md w-full text-center">
            <h3 className="text-xl font-bold text-medical-navy mb-4">
              {translate('closeDay')}
            </h3>
            <p className="text-medical-600 mb-8">{translate('confirmCloseDay')}</p>
            <button
              onClick={() => setShowCloseDayModal(false)}
              className="btn btn-outline mr-3"
            >
              {translate('cancel')}
            </button>
            <button
              onClick={() => setShowCloseDayModal(false)}
              className="btn btn-primary"
            >
              {translate('confirm')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}