import { useState, useEffect, useCallback } from 'react'
import {
  collection, query, where, orderBy, onSnapshot,
  addDoc, updateDoc, doc, serverTimestamp, getDocs, limit
} from 'firebase/firestore'
import { db } from '../firebase'

export function useDays() {
  const [days, setDays] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const daysRef = collection(db, 'days')
    const q = query(daysRef, orderBy('date', 'desc'), limit(100))

    const unsubscribe = onSnapshot(q,
      (snapshot) => {
        const data: any[] = snapshot.docs.map(doc => ({
          ...doc.data()
        }))
        setDays(data)
        setLoading(false)
      },
      (err) => {
        console.error('Days snapshot error:', err)
        setError('فشل تحميل الأيام')
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [])

  const getDay = useCallback(async (date: string): Promise<any | null> => {
    const dayRef = doc(db, 'days', date)
    const snap = await getDocs(query(collection(db, 'days'), where('date', '==', date)))
    if (snap.empty) return null
    return snap.docs[0].data()
  }, [])

  const createOrUpdateDay = useCallback(async (day: any): Promise<void> => {
    const existing = await getDay(day.date)
    if (existing) {
      await updateDoc(doc(db, 'days', day.date), day)
    } else {
      await addDoc(collection(db, 'days'), day)
    }
  }, [getDay])

  return { days, loading, error, getDay, createOrUpdateDay }
}