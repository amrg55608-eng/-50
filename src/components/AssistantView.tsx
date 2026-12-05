import React from 'react'
import { useEffect, useState } from 'react'
import { useAuth } from '../auth'
import { useTranslation } from '../i18n'
import { useQueue } from '../hooks/useQueue'
import { usePatients } from '../hooks/usePatients'
import { FieldWithEditLog } from '../components/FieldWithEditLog'
import { CancelConfirmation } from '../components/CancelConfirmation'
import { EditLog } from '../components/EditLog'
import { PATIENT_STATUSES, visitTypeToStatus } from '../types'

interface AssistantViewProps {
  dayKey: string
}

export function AssistantView({ dayKey }: AssistantViewProps) {
  const { auth } = useAuth()
  const { translate } = useTranslation()
  const { patients } = useQueue()
  const { editPatientWithLog, cancelPatient } = usePatients()

  const [patientName, setPatientName] = useState('')
  const [selectedVisitType, setSelectedVisitType] = useState<'new' | 'consultation' | 'service'>('new')
  const [paidAmount, setPaidAmount] = useState('300')
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'transfer'>('cash')
  const [note, setNote] = useState('')
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [patientToCancel, setPatientToCancel] = useState<string | null>(null)
  const [showCloseDayModal, setShowCloseDayModal] = useState(false)

  // Financial counters
  const totalCash = patients
    .filter((p: any) => !p.isCancelled && p.paymentMethod === 'cash')
    .reduce((sum: number, p: any) => sum + (p.paidAmount || 0), 0)
  const totalTransfers = patients
    .filter((p: any) => !p.isCancelled && p.paymentMethod === 'transfer')
    .reduce((sum: number, p: any) => sum + (p.paidAmount || 0), 0)
  const totalRevenue = totalCash + totalTransfers
  const newCases = patients.filter((p: any) => !p.isCancelled && p.visitType === 'new').length
  const consultationCases = patients.filter((p: any) => !p.isCancelled && p.visitType === 'consultation').length
  const serviceCases = patients.filter((p: any) => !p.isCancelled && p.visitType === 'service').length

  const handleSubmit = async () => {
    if (!patientName.trim()) return

    const visitTypeDefault = { new: 300, consultation: 100, service: 100 }[selectedVisitType] ?? 300

    await editPatientWithLog(
      '',
      {
        name: patientName,
        visitType: selectedVisitType,
        price: visitTypeDefault,
        paidAmount: parseFloat(paidAmount) || 0,
        paymentMethod,
        note: note.trim(),
        status: 'waiting',
        dayKey,
      },
      'assistant'
    )

    setPatientName('')
    setPaidAmount('300')
    setNote('')
    setSelectedVisitType('new')
  }

  const handleCancelPatient = async (id: string) => {
    setPatientToCancel(id)
    setShowCancelModal(true)
  }

  const confirmCancel = async () => {
    if (patientToCancel) {
      await cancelPatient(patientToCancel, 'assistant')
      setShowCancelModal(false)
      setPatientToCancel(null)
    }
  }

  const handleCloseDay = () => {
    setShowCloseDayModal(true)
  }

  const confirmCloseDay = async () => {
    setShowCloseDayModal(false)
  }

  return (
    <div className="min-h-screen bg-medical-50 p-4">
      {/* Header */}
      <header className="mb-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-medical-navy">
            {translate('quickEntry')}
          </h1>
          <div className="flex items-center gap-3">
            <span className="text-medical-500 text-sm">
              {translate('today')} {dayKey}
            </span>
            {auth.role === 'assistant' && (
              <button
                onClick={handleCloseDay}
                className="btn btn-outline text-sm px-3 py-1"
                title={translate('closeDay')}
              >
                {translate('closeDay')}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Quick Entry Form */}
      <section className="mb-6">
        <h2 className="text-base font-semibold text-medical-700 mb-4 capitalize">
          {translate('quickPatientEntry')}
        </h2>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            handleSubmit()
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-medical-600 mb-2 capitalize">
                {translate('patientName')}
              </label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="input"
                required
                aria-label={translate('patientName')}
              />
            </div>

            <div>
              <label className="block text-sm text-medical-600 mb-2 capitalize">
                {translate('visitType')}
              </label>
              <div className="space-y-1">
                {[ 'new', 'consultation', 'service' ].map((vt) => (
                  <button
                    key={vt}
                    onClick={() => setSelectedVisitType(vt as any)}
                    className={`btn ${selectedVisitType === vt ? 'bg-medical-500 text-white' : 'bg-medical-100 text-medical-600'} inline-flex items-center gap-2 px-3 py-2 rounded text-sm transition`}
                    aria-label={vt}
                  >
                    {vt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm text-medical-600 mb-2 capitalize">
                {translate('price')}
              </label>
              <p className="text-lg font-bold text-medical-600">
                {({ new: 300, consultation: 100, service: 100 } as any)[selectedVisitType] ?? 300}
                {translate('egp')}
              </p>
            </div>

            <div>
              <label className="block text-sm text-medical-600 mb-2 capitalize">
                {translate('paidAmount')}
              </label>
              <input
                type="number"
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
                className="input"
                min="0"
                step="100"
                aria-label={translate('paidAmount')}
              />
              {translate('egp')}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-medical-600 mb-2 capitalize">
                {translate('paymentMethod')}
              </label>
              <div className="space-y-1">
                {['cash', 'transfer'].map((pm) => (
                  <button
                    key={pm}
                    onClick={() => setPaymentMethod(pm as any)}
                    className={['btn', paymentMethod === pm ? 'bg-medical-500 text-white' : 'bg-medical-100 text-medical-600', 'inline-flex items-center gap-2 px-3 py-2 rounded text-sm transition'].join(' ')}
                    aria-label={pm === 'cash' ? 'كاش' : 'تحويل (إنستاباي / محفظة)'}
                  >
                    {pm === 'cash' ? 'كاش' : 'تحويل'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm text-medical-600 mb-2 capitalize">
                {translate('note')}
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="input h-20 rounded-xl px-3 py-2 resize-none text-sm"
                aria-label={translate('note')}
                placeholder={translate('optionalNote')}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-full py-3 mt-4"
            disabled={!patientName.trim()}
          >
            {translate('addPatient')}
          </button>
        </form>
      </section>

      {/* Live Queue */}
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
                <div className="flex items-center gap-3">
                  <span className="font-medium">{patient.name}</span>
                  <span className="text-xs text-medical-400 capitalize">
                    {visitTypeToStatus[patient.visitType as keyof typeof visitTypeToStatus] ?? patient.visitType}
                  </span>
                </div>
                <span className={`text-xs font-bold ${PATIENT_STATUSES.find((s: any) => s.value === patient.status)?.color ?? 'text-medical-500'}`}>
                  {translate(patient.status)}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <button
                  onClick={() => editPatientWithLog(patient.id, { name: patient.name }, 'assistant')}
                  className="btn btn-outline text-xs px-2 py-1"
                  title={translate('edit')}
                >
                  {translate('edit')}
                </button>
                {patient.status !== 'cancelled' && (
                  <button
                    onClick={() => handleCancelPatient(patient.id)}
                    className="btn btn-danger text-xs px-2 py-1"
                    title={translate('cancelBooking')}
                  >
                    {translate('cancelBooking')}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Edit Logs area */}
      {auth.role === 'assistant' && (
        <section className="mt-6">
          <h2 className="text-base font-semibold text-medical-700 mb-4 capitalize">
            {translate('editLogs')}
          </h2>
          <EditLog entries={[]} />
        </section>
      )}

      {/* Shift Summary Footer */}
      <footer className="mt-6 pt-6 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-medical-500 capitalize">{translate('totalCash')}</p>
            <p className="text-2xl font-bold text-medical-600">
              {totalCash} {translate('egp')}
            </p>
          </div>
          <div>
            <p className="text-sm text-medical-500 capitalize">{translate('totalTransfers')}</p>
            <p className="text-2xl font-bold text-medical-600">
              {totalTransfers} {translate('egp')}
            </p>
          </div>
          <div>
            <p className="text-sm text-medical-500 capitalize">{translate('totalRevenue')}</p>
            <p className="text-2xl font-bold text-medical-700">
              {totalRevenue} {translate('egp')}
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}