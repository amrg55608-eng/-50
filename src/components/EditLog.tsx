import React from 'react'
import { useTranslation } from '../i18n'

interface EditLogEntry {
  id: string
  field: string
  oldValue: string
  newValue: string
  editedAt: string
  editedBy: string
}

interface EditLogProps {
  entries: EditLogEntry[]
  title?: string
}

export function EditLog({ entries, title = 'سجل التعديلات' }: EditLogProps) {
  const { translate } = useTranslation()

  if (entries.length === 0) {
    return (
      <p className="text-medical-500 text-sm italic">
        {translate('editLogEmpty')}
      </p>
    )
  }

  return (
    <div>
      <h4 className="text-sm font-semibold text-medical-700 mb-4">
        {title}
      </h4>
      {entries.map((entry: EditLogEntry) => (
        <div
          key={entry.id}
          className="p-3 rounded-xl bg-medical-50 border border-medical-100 mb-3"
        >
          <p className="text-xs text-medical-500 mb-1">
            <strong>{entry.field}</strong> {entry.oldValue} → {entry.newValue}
          </p>
          <p className="text-xs text-medical-400">
            {entry.editedBy} - {entry.editedAt}
          </p>
        </div>
      ))}
    </div>
  )
}