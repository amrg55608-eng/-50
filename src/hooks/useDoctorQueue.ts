import { useState, useEffect } from 'react'
import { usePatients } from './usePatients'

export function useDoctorQueue() {
  const today = new Date().toISOString().split('T')[0]
  return usePatients({ dayKey: today, role: 'doctor' })
}