import http from '@/api/client'
import type { ItemInfo, ItemDetail, ItemPublishRequest, ItemPublishResponse, ItemFilterParams } from '@/api/types/item'
import type { PageResult } from '@/api/types/api'

export const itemApi = {
  list(params?: ItemFilterParams): Promise<PageResult<ItemInfo>> {
    return http.get('/items', { params })
  },
  getById(id: number): Promise<ItemDetail> {
    return http.get(`/items/${id}`)
  },
  create(data: ItemPublishRequest): Promise<ItemPublishResponse> {
    return http.post('/items', data)
  },
  update(id: number, data: Partial<ItemPublishRequest>): Promise<void> {
    return http.put(`/items/${id}`, data)
  },
}
