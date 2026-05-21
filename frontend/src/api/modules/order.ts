import http from '@/api/client'
import type { OrderCreateRequest, OrderCreateResponse, OrderDetail } from '@/api/types/order'
import type { PageResult } from '@/api/types/api'

export const orderApi = {
  create(data: OrderCreateRequest): Promise<OrderCreateResponse> {
    return http.post('/orders', data)
  },
  list(params?: { status?: string; page?: number; pageSize?: number }): Promise<PageResult<OrderDetail>> {
    return http.get('/orders', { params })
  },
  getById(id: number): Promise<OrderDetail> {
    return http.get(`/orders/${id}`)
  },
  sendMessage(orderId: number, content: string): Promise<{ messageId: number; orderId: number; sentAt: string }> {
    return http.post(`/orders/${orderId}/messages`, { content })
  },
}
