import React, { useState, useEffect } from 'react'
import { usePatients } from '../hooks/usePatients'
import { VISIT_TYPES } from '../types'

interface BookingFormProps {
  dayKey: string
}

export function BookingForm({ dayKey }: BookingFormProps) {
  const { patients, createPatient } = usePatients({ dayKey })

  // Form state
  const [patientName, setPatientName] = useState('')
  const [visitType, setVisitType] = useState<'new' | 'consultation' | 'service'>('new')
  const [paidAmount, setPaidAmount] = useState('')
  const [price, setPrice] = useState(300)

  // Update price when visit type changes
  useEffect(() => {
    const selectedType = VISIT_TYPES.find(v => v.value === visitType)
    setPrice(selectedType?.defaultPrice ?? 300)
    if (!paidAmount) setPaidAmount(String(selectedType?.defaultPrice ?? 300))
  }, [visitType])

  // Statistics
  const activePatients = patients.filter(p => !p.isCancelled)
  const totalBookings = activePatients.length
  const totalPaid = activePatients.reduce((sum, p) => sum + (p.paidAmount || 0), 0)
  const totalUnpaid = activePatients.reduce((sum, p) => sum + ((p.price || 0) - (p.paidAmount || 0)), 0)

  const handleAddBooking = async () => {
    if (!patientName.trim()) return

    await createPatient({
      name: patientName,
      visitType,
      price,
      paidAmount: parseFloat(paidAmount) || 0,
      paymentMethod: 'cash',
      note: '',
      status: 'waiting',
      dayKey,
    })

    setPatientName('')
    setPaidAmount(String(price))
    setVisitType('new')
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 rtl">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <header className="text-center">
          <h1 className="text-2xl font-bold text-teal-800">نظام حجز العيادة</h1>
          <p className="text-gray-500 mt-1">إدارة الحجوزات والمدفوعات</p>
        </header>

        {/* Booking Form */}
        <section className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">إضافة حجز جديد</h2>
          <form onSubmit={(e) => { e.preventDefault(); handleAddBooking(); }} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">اسم المريض</label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                placeholder="أدخل اسم المريض"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">نوع الزيارة</label>
              <div className="flex gap-2 flex-wrap">
                {VISIT_TYPES.map(({ value, label, defaultPrice }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      setVisitType(value)
                      setPrice(defaultPrice)
                      setPaidAmount(String(defaultPrice))
                    }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                      visitType === value
                        ? 'bg-teal-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {label} - {defaultPrice} ج.م
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">المبلغ المدفوع (ج.م)</label>
              <input
                type="number"
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                min="0"
                step="50"
              />
            </div>

            <button
              type="button"
              onClick={handleAddBooking}
              disabled={!patientName.trim()}
              className="w-full py-3 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              إضافة الحجز
            </button>
          </form>
        </section>

        {/* Statistics Cards */}
        <section className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 text-center">
            <p className="text-sm text-gray-500">إجمالي الحجوزات</p>
            <p className="text-3xl font-bold text-teal-700 mt-1">{totalBookings}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 text-center">
            <p className="text-sm text-gray-500">إجمالي المدفوع</p>
            <p className="text-3xl font-bold text-green-700 mt-1">{totalPaid.toLocaleString()} ج.م</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 text-center">
            <p className="text-sm text-gray-500">إجمالي المتبقي</p>
            <p className="text-3xl font-bold text-red-700 mt-1">{totalUnpaid.toLocaleString()} ج.م</p>
          </div>
        </section>

        {/* Bookings List */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-800">قائمة الحجوزات</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {activePatients.length === 0 ? (
              <div className="px-6 py-12 text-center text-gray-400">
                لا توجد حجوزات بعد
              </div>
            ) : (
              activePatients.map((patient) => (
                <div key={patient.id} className="px-6 py-4 hover:bg-gray-50 transition">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center">
                        <span className="text-teal-700 font-semibold">
                          {patient.name.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{patient.name}</p>
                        <p className="text-sm text-gray-500">
                          {VISIT_TYPES.find(v => v.value === patient.visitType)?.label} - {patient.price} ج.م
                        </p>
                      </div>
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-green-700">
                        مدفوع: {patient.paidAmount || 0} ج.م
                      </p>
                      <p className="text-sm text-red-600">
                        باقي: {(patient.price || 0) - (patient.paidAmount || 0)} ج.م
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  )
}