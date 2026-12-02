import { useEffect } from 'react'
import { formatLocalDate } from '../logic/checkin'
import { useProgressStore } from '../store/progressStore'

export function DailyCheckin() {
  const recordCheckin = useProgressStore((state) => state.recordCheckin)

  useEffect(() => {
    recordCheckin(formatLocalDate(new Date()))
  }, [recordCheckin])

  return null
}
