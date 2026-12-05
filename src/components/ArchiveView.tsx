import React from 'react'
import { useEffect, useState } from 'react'
import { useAuth } from '../auth'
import { useTranslation } from '../i18n'
import { useDays } from '../hooks/useDays'
import { PATIENT_STATUSES, visitTypeToStatus } from '../types'

interface ArchiveViewProps {
  onClose: () => void
}

export function ArchiveView({ onClose }: ArchiveViewProps) {
  const { auth } = useAuth()
  const { translate } = useTranslation()
  const { days } = useDays()
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [selectedDay, setSelectedDay] = useState<{
    patients: any[]
    dayKey: string
    dayLock: any | null
    isClosed: boolean
    statusText: string
  } | null>(null)

  useEffect(() => {
    if (days.length > 0 && !selectedDate) {
      setSelectedDate(days[0].date)
      setSelectedDay({
        patients: [],
        dayKey: days[0].date,
        dayLock: days[0],
        isClosed: days[0].isClosed,
        statusText: days[0].isClosed ? translate('dayClosed') : translate('dayOpen'),
      })
    }
  }, [days])

  const handleDateChange = (date: string) => {
    setSelectedDate(date)
    const dayData = days.find((d: any) => d.date === date)
    if (dayData) {
      setSelectedDay({
        patients: [],
        dayKey: dayData.date,
        dayLock: dayData,
        isClosed: dayData.isClosed,
        statusText: dayData.isClosed ? translate('dayClosed') : translate('dayOpen'),
      })
    } else {
      setSelectedDay({
        patients: [],
        dayKey: date,
        dayLock: null,
        isClosed: false,
        statusText: translate('dayOpen'),
      })
    }
  }

  return (
    <div className="min-h-screen bg-medical-50 p-4">
      {/* Header */}
      <header className="mb-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-medical-navy">
            {translate('archive')}
          </h1>
          <button
            onClick={onClose}
            className="btn btn-outline"
            style={{ padding: '6px 12px' }}
          >
            {translate('close')}
          </button>
        </div>
      </header>

      {/* Date Picker */}
      <section className="mb-6">
        <h2 className="text-base font-semibold text-medical-700 mb-4 capitalize">
          {translate('selectDate')}
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {days.map((day: any) => (
            <button
              key={day.date}
              onClick={() => handleDateChange(day.date)}
              className={`btn ${selectedDate === day.date ? 'bg-medical-500 text-white' : 'bg-medical-100 text-medical-600'} w-full py-3 rounded text-sm transition capitalize`}
            >
              {formatArabicDate(day.date)} {translate(day.isClosed ? 'locked' : 'open')}
            </button>
          ))}
        </div>
      </section>

      {/* Selected Day Details */}
      {selectedDay && (
        <section className="mb-6">
          <div className="card p-4 rounded-xl mb-4">
            <h3 className="text-base font-semibold text-medical-700 mb-3">
              {translate('dayDetails')} {formatArabicDate(selectedDay.dayKey)}
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-medical-500 capitalize">{translate('patientCount')}</p>
                <p className="text-2xl font-bold text-medical-600">
                  {selectedDay.patients.length}
                </p>
              </div>
              <div>
                <p className="text-sm text-medical-500 capitalize">{translate('cashTotal')}</p>
                <p className="text-2xl font-bold text-medical-600">
                  {selectedDay.dayLock?.cashTotal || 0} {translate('egp')}
                </p>
              </div>
              <div>
                <p className="text-sm text-medical-500 capitalize">{translate('transferTotal')}</p>
                <p className="text-2xl font-bold text-medical-600">
                  {selectedDay.dayLock?.transferTotal || 0} {translate('egp')}
                </p>
              </div>
              <div>
                <p className="text-sm text-medical-500 capitalize">{translate('lockStatus')}</p>
                <p className={`text-2xl font-bold ${selectedDay.dayLock?.isClosed ? 'text-red-600' : 'text-green-600'}`}>
                  {selectedDay.statusText}
                </p>
              </div>
            </div>
          </div>

          {selectedDay.isClosed && (
            <p className="mt-4 text-medical-500 text-sm italic">
              {translate('dayLockedNoEdits')}
            </p>
          )}

          <h4 className="text-sm font-semibold text-medical-700 mt-4 capitalize">
            {translate('patientList')}
          </h4>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {selectedDay.patients.map((patient: any) => (
              <div
                key={patient.id}
                className={`card p-3 rounded-xl transition ${PATIENT_STATUSES.find((s: any) => s.value === patient.status)?.color ?? ''}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium capitalize">{patient.name}</span>
                  <span className="text-xs capitalize text-medical-400">
                    {visitTypeToStatus[patient.visitType as keyof typeof visitTypeToStatus] ?? patient.visitType}
                  </span>
                  <span className={`text-xs font-bold ${PATIENT_STATUSES.find((s: any) => s.value === patient.status)?.color ?? 'text-medical-500'}`}>
                    {translate(patient.status)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {selectedDay.dayLock?.editLogs && selectedDay.dayLock.editLogs.length > 0 && (
            <section className="mt-4">
              <h4 className="text-sm font-semibold text-medical-700 mb-3 capitalize">
                {translate('editLogs')}
              </h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {selectedDay.dayLock.editLogs.map((log: any) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl bg-medical-50 border border-medical-100 mb-2"
                  >
                    <p className="text-xs text-medical-500 mb-1">
                      {log.field}: {log.oldValue} → {log.newValue}
                    </p>
                    <p className="text-xs text-medical-400">
                      {log.editedBy} - {new Date(log.editedAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </section>
      )} else if (days.length === 0) {
        <p className="text-medical-500 text-center py-12">
          {translate('noData')}
        </p>
      }

      {/* Back button at bottom */}
      <div className="mt-8 text-center">
        <button
          onClick={onClose}
          className="btn btn-outline"
          style={{ padding: '8px 16px' }}
        >
          {translate('close')}
        </button>
      </div>
    </div>
  )
}

function formatArabicDate(isoDate: string): string {
  const d = new Date(isoDate)
  return `${d.getDate()}/${(d.getMonth() + 1)}/${d.getFullYear()}`
}