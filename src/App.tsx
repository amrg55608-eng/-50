import { BookingForm } from './components/BookingForm'

function App() {
  const today = new Date().toISOString().split('T')[0]

  return (
    <BookingForm dayKey={today} />
  )
}

export default App