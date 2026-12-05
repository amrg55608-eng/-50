import { useState, useEffect, useCallback } from 'react'
import {
  collection, query, where, orderBy, onSnapshot,
  addDoc, updateDoc, doc, serverTimestamp
} from 'firebase/firestore'
import { db } from '../firebase'

export function usePatients({ dayKey, role }: { dayKey?: string; role?: 'assistant' | 'doctor' } = {}) {
  const [patients, setPatients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!dayKey) {
      setPatients([])
      setLoading(false)
      return
    }

    const patientsRef = collection(db, 'patients')
    const q = query(
      patientsRef,
      where('dayKey', '==', dayKey),
      orderBy('createdAt', 'asc')
    )

    const unsubscribe = onSnapshot(q,
      (snapshot) => {
        const data: any[] = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }))
        setPatients(data)
        setLoading(false)
      },
      (err) => {
        console.error('Patients snapshot error:', err)
        setError('فشل تحميل المرضى')
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [dayKey])

  const createPatient = useCallback(async (patientData: any): Promise<string> => {
    const now = new Date().toISOString()
    const newPatient = {
      ...patientData,
      createdAt: now,
      updatedAt: now,
      hasEdits: false,
      editLogs: [],
    }
    const docRef = await addDoc(collection(db, 'patients'), newPatient)
    return docRef.id
  }, [])

  const updatePatient = useCallback(async (id: string, updates: any): Promise<void> => {
    await updateDoc(doc(db, 'patients', id), {
      ...updates,
      updatedAt: serverTimestamp(),
    })
  }, [])

  const cancelPatient = useCallback(async (id: string, cancelledBy: 'assistant' | 'doctor'): Promise<void> => {
    const now = new Date().toISOString()
    await updateDoc(doc(db, 'patients', id), {
      isCancelled: true,
      status: 'cancelled',
      cancelledAt: now,
      cancelledBy,
      updatedAt: serverTimestamp(),
    })
  }, [])

  const editPatientWithLog = useCallback(async (
    id: string,
    updates: any,
    editedBy: 'assistant' | 'doctor'
  ): Promise<void> => {
    const patientRef = doc(db, 'patients', id)
    const currentPatient = patients.find((p: any) => p.id === id)
    if (!currentPatient) return

    const newLogs: any[] = []
    const now = new Date().toISOString()

    Object.entries(updates).forEach(([key, newValue]: any) => {
      const oldValue = (currentPatient as any)[key]
      if (oldValue !== newValue && newValue !== undefined) {
        newLogs.push({
          id: crypto.randomUUID(),
          field: key,
          oldValue: String(oldValue),
          newValue: String(newValue),
          editedAt: now,
          editedBy,
        })
      }
    })

    if (newLogs.length > 0) {
      await updateDoc(patientRef, {
        ...updates,
        hasEdits: true,
        editLogs: [...(currentPatient.editLogs || []), ...newLogs],
        updatedAt: serverTimestamp(),
      })
    }
  }, [patients])

  const closeDay = useCallback(async (dayKey: string, closedBy: 'assistant' | 'doctor'): Promise<void> => {
    const dayRef = doc(db, 'days', dayKey)
    const cashTotal = patients.filter((p: any) => !p.isCancelled && p.paymentMethod === 'cash')
      .reduce((sum: number, p: any) => sum + (p.paidAmount || 0), 0)
    const transferTotal = patients.filter((p: any) => !p.isCancelled && p.paymentMethod === 'transfer')
      .reduce((sum: number, p: any) => sum + (p.paidAmount || 0), 0)

    await updateDoc(dayRef, {
      isClosed: true,
      closedAt: new Date().toISOString(),
      closedBy,
      cashTotal,
      transferTotal,
      patientCount: patients.filter((p: any) => !p.isCancelled).length,
      newCount: patients.filter((p: any) => !p.isCancelled && p.visitType === 'new').length,
      consultationCount: patients.filter((p: any) => !p.isCancelled && p.visitType === 'consultation').length,
      serviceCount: patients.filter((p: any) => !p.isCancelled && p.visitType === 'service').length,
    })
  }, [patients])

  return {
    patients,
    loading,
    error,
    createPatient,
    updatePatient,
    cancelPatient,
    editPatientWithLog,
    closeDay,
  }
}