import axios from 'axios'
import type { AxiosRequestConfig } from 'axios'
import authHandlers from './auth.mock'
import itemHandlers from './item.mock'
import orderHandlers from './order.mock'
import reviewHandlers from './review.mock'

export interface MockHandler {
  method: string
  pattern: RegExp
  handler: (config: AxiosRequestConfig) => Promise<any>
}

const allHandlers: MockHandler[] = [
  ...authHandlers,
  ...itemHandlers,
  ...orderHandlers,
  ...reviewHandlers,
]

export function setupMock() {
  const originalAdapter = axios.defaults.adapter

  axios.defaults.adapter = async function (config: AxiosRequestConfig) {
    const handler = allHandlers.find(
      (h) => h.method === config.method?.toUpperCase() && h.pattern.test(config.url || '')
    )
    if (handler) {
      try {
        const data = await handler.handler(config)
        return {
          data: { code: 0, message: 'success', data, timestamp: new Date().toISOString() },
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        }
      } catch (error: any) {
        if (error.response) {
          return {
            data: error.response.data,
            status: error.response.status,
            statusText: 'Error',
            headers: {},
            config,
          }
        }
        return {
          data: { code: 50000, message: 'Mock Error', data: null, timestamp: new Date().toISOString() },
          status: 500,
          statusText: 'Error',
          headers: {},
          config,
        }
      }
    }
    return (originalAdapter as any)(config)
  }


}
