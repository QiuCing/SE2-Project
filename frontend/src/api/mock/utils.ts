import type { AxiosRequestConfig } from 'axios'
import type { PageResult } from '@/api/types/api'

export function getParams(config: AxiosRequestConfig): Record<string, string> {
  const params: Record<string, string> = {}
  if (config.params) {
    for (const [key, value] of Object.entries(config.params)) {
      if (value !== undefined && value !== null && value !== '') {
        params[key] = String(value)
      }
    }
  }
  return params
}

export function paginatedResponse<T>(list: T[], page: number, pageSize: number, total?: number): PageResult<T> {
  const start = (page - 1) * pageSize
  const end = start + pageSize
  return {
    page,
    pageSize,
    total: total ?? list.length,
    list: list.slice(start, end),
  }
}

export function delay(ms = 300): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function makeError(code: number, message: string) {
  return { response: { status: code, data: { code, message, data: null, timestamp: new Date().toISOString() } } }
}
