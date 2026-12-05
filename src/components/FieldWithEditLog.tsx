import React, { useState, useEffect } from 'react'
import { useTranslation } from '../i18n'
import { usePatients } from '../hooks/usePatients'

interface FieldWithEditLogProps {
  patientId: string
  patientName: string
  dayKey: string
  field: string
  initialValue: string
  renderField: (value: string) => React.ReactNode
  onSave: (value: string) => void
  role: 'assistant' | 'doctor'
}

export function FieldWithEditLog({
  patientId,
  patientName,
  dayKey,
  field,
  initialValue,
  renderField,
  onSave,
  role,
}: FieldWithEditLogProps) {
  const { translate } = useTranslation()
  const { editPatientWithLog } = usePatients()
  const [isEditing, setIsEditing] = useState(false)
  const [currentValue, setCurrentValue] = useState(initialValue)

  useEffect(() => {
    setCurrentValue(initialValue)
  }, [initialValue])

  const handleSave = async () => {
    await editPatientWithLog(patientId, { [field]: currentValue }, role)
    setCurrentValue(currentValue)
    setIsEditing(false)
  }

  const handleCancel = () => {
    setCurrentValue(initialValue)
    setIsEditing(false)
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        {isEditing ? (
          <>
            {renderField(currentValue)}
            <button
              onClick={handleCancel}
              className="btn btn-outline btn-sm"
              style={{ padding: '4px 8px' }}
            >
              {translate('cancel')}
            </button>
            <button
              onClick={handleSave}
              className="btn btn-primary btn-sm"
              style={{ padding: '4px 8px' }}
            >
              {translate('save')}
            </button>
          </>
        ) : (
          <>
            {renderField(initialValue)}
            <button
              onClick={() => setIsEditing(true)}
              className="btn btn-outline btn-sm text-xs"
              style={{ padding: '4px 6px' }}
            >
              {translate('edit')}
            </button>
          </>
        )}
      </div>
    </div>
  )
}