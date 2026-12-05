import React from 'react'
import { useTranslation } from '../i18n'

interface CancelConfirmationProps {
  patientName: string
  onConfirm: () => void
  onCancel: () => void
}

export function CancelConfirmation({
  patientName,
  onConfirm,
  onCancel,
}: CancelConfirmationProps) {
  const { translate } = useTranslation()

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="card p-8 max-w-md w-full text-center">
        <h3 className="text-xl font-bold text-red-600 mb-4">
          {translate('confirmCancel')}
        </h3>
        <p className="text-medical-600 mb-8">
          {translate('confirmCancelMsg')}
        </p>
        <div className="flex gap-4">
          <button
            onClick={onCancel}
            className="btn btn-outline flex-1"
          >
            {translate('cancel')}
          </button>
          <button
            onClick={onConfirm}
            className="btn btn-danger flex-1"
          >
            {translate('confirm')}
          </button>
        </div>
      </div>
    </div>
  )
}