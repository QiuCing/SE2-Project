import dayjs from 'dayjs'

export function nowStr(): string {
  return dayjs().format('YYYY-MM-DD HH:mm:ss')
}

export function formatDateTime(date: string): string {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

export function formatDate(date: string): string {
  return dayjs(date).format('YYYY-MM-DD')
}

export function formatPrice(price: number): string {
  return `¥${price.toFixed(2)}`
}

export function timeAgo(date: string): string {
  const now = dayjs()
  const target = dayjs(date)
  const diffMinutes = now.diff(target, 'minute')
  if (diffMinutes < 1) return '刚刚'
  if (diffMinutes < 60) return `${diffMinutes}分钟前`
  const diffHours = now.diff(target, 'hour')
  if (diffHours < 24) return `${diffHours}小时前`
  const diffDays = now.diff(target, 'day')
  if (diffDays < 30) return `${diffDays}天前`
  return formatDate(date)
}
