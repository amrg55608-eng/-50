import React, { useState } from 'react'
import { useAuth } from '../auth'
import { useTranslation } from '../i18n'

export function RoleGate() {
  const { auth, login, logout } = useAuth()
  const { translate } = useTranslation()
  const [showPin, setShowPin] = useState(false)
  const [pin, setPin] = useState('')
  const [role, setRole] = useState<'assistant' | 'doctor' | null>(null)
  const [isTrying, setIsTrying] = useState(false)

  const handleLogin = async () => {
    setIsTrying(true)
    const success = await login(role!, pin)
    if (success) {
      setShowPin(false)
      setPin('')
      setRole(null)
    } else {
      setIsTrying(false)
    }
  }

  if (auth.isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-medical-50 flex flex-col items-center justify-center">
      <div className="card w-full max-w-md p-8 text-center">
        <h2 className="text-2xl font-bold text-medical-navy mb-6">
          {translate('roleSelection')}
        </h2>

        <div className="mb-6">
          <button
            onClick={() => setRole('assistant')}
            className={`btn ${role === 'assistant' ? 'bg-medical-500 text-white' : 'bg-medical-100 text-medical-600'}`}
            disabled={isTrying}
            style={{ width: '100%' }}
          >
            {translate('roleAssistant')}
          </button>
        </div>

        <div className="mb-6">
          <button
            onClick={() => setRole('doctor')}
            className={`btn ${role === 'doctor' ? 'bg-medical-500 text-white' : 'bg-medical-100 text-medical-600'}`}
            disabled={isTrying}
            style={{ width: '100%' }}
          >
            {translate('roleDoctor')}
          </button>
        </div>

        {role && (
          <div>
            <p className="text-sm text-medical-500 mb-4">
              {translate('enterPin')}:
            </p>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="input w-full mb-4"
              placeholder={translate('enterPin')}
            />
            <button
              onClick={handleLogin}
              className="btn btn-primary w-full"
              disabled={isTrying}
            >
              {translate('submit')}
            </button>
          </div>
        )}

        {!role && (
          <p className="text-sm text-medical-500">
            {translate('selectRoleFirst')}
          </p>
        )}

        {auth.isAuthenticated && role && (
          <button
            onClick={logout}
            className="btn btn-outline mt-4 w-full"
          >
            {translate('logout')}
          </button>
        )}
      </div>
    </div>
  )
}