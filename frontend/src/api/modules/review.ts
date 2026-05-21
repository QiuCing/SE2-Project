import http from '@/api/client'
import type { ReviewSubmitRequest, ReviewSubmitResponse, ReviewInfo, ReviewFilterParams } from '@/api/types/review'
import type { PageResult } from '@/api/types/api'

export const reviewApi = {
  submit(data: ReviewSubmitRequest): Promise<ReviewSubmitResponse> {
    return http.post('/reviews', data)
  },
  list(params?: ReviewFilterParams): Promise<PageResult<ReviewInfo>> {
    return http.get('/reviews', { params })
  },
}
