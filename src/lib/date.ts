import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'

dayjs.locale('pt-br')

export function formatDate(date: string | null | undefined): string {
  if (!date) return '-'
  return dayjs(date).format('DD/MM/YYYY')
}

export function formatDateTime(date: string | null | undefined): string {
  if (!date) return '-'
  return dayjs(date).format('DD/MM/YYYY HH:mm')
}

export function formatDateISO(date: string): string {
  return dayjs(date).format('YYYY-MM-DD')
}

export function formatTime(date: string | null | undefined): string {
  if (!date) return '-'
  return dayjs(date).format('HH:mm:ss')
}

export function timeAgo(date: string | null | undefined): string {
  if (!date) return '-'
  const now = dayjs()
  const target = dayjs(date)
  const diffSeconds = now.diff(target, 'second')

  if (diffSeconds < 60) return `${diffSeconds}s atrás`
  const diffMinutes = now.diff(target, 'minute')
  if (diffMinutes < 60) return `${diffMinutes}min atrás`
  const diffHours = now.diff(target, 'hour')
  if (diffHours < 24) return `${diffHours}h atrás`
  return formatDateTime(date)
}
