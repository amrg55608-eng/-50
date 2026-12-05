export type Role = 'assistant' | 'doctor'

export type VisitType = 'new' | 'consultation' | 'service'

export type PaymentMethod = 'cash' | 'transfer'

export type PatientStatus = 'waiting' | 'in_exam' | 'done' | 'cancelled'

export interface EditLogEntry {
  id: string
  field: string
  oldValue: string
  newValue: string
  editedAt: string
  editedBy: Role
}

export interface Patient {
  id: string
  name: string
  visitType: VisitType
  price: number
  paidAmount: number
  paymentMethod: PaymentMethod
  note: string
  status: PatientStatus
  createdAt: string
  updatedAt: string
  cancelledAt?: string
  cancelledBy?: Role
  isCancelled: boolean
  hasEdits: boolean
  editLogs: EditLogEntry[]
  dayKey: string
}

export interface DayLock {
  date: string
  isClosed: boolean
  closedAt?: string
  closedBy?: Role
  cashTotal: number
  transferTotal: number
  patientCount: number
  newCount: number
  consultationCount: number
  serviceCount: number
}

export const VISIT_TYPES: { value: VisitType; label: string; defaultPrice: number }[] = [
  { value: 'new', label: 'كشف جديد', defaultPrice: 300 },
  { value: 'consultation', label: 'استشارة', defaultPrice: 100 },
  { value: 'service', label: 'خدمة إضافية', defaultPrice: 100 },
]

export const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'cash', label: 'كاش' },
  { value: 'transfer', label: 'تحويل (إنستاباي / محفظة)' },
]

export const PATIENT_STATUSES: { value: PatientStatus; label: string; color: string }[] = [
  { value: 'waiting', label: 'في الانتظار', color: 'bg-amber-100 text-amber-800' },
  { value: 'in_exam', label: 'داخل الكشف', color: 'bg-blue-100 text-blue-800' },
  { value: 'done', label: 'تم الكشف', color: 'bg-green-100 text-green-800' },
  { value: 'cancelled', label: 'ملغي', color: 'bg-red-100 text-red-800 line-through' },
]

export const ROLES: { value: Role; label: string }[] = [
  { value: 'assistant', label: 'المساعدة' },
  { value: 'doctor', label: 'الدكتور' },
]

export const visitTypeToStatus: Record<VisitType, string> = {
  new: 'new',
  consultation: 'consultation',
  service: 'service',
}