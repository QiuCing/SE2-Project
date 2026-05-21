export interface ReviewSubmitRequest {
  orderId: number
  reviewedId: number
  rating: number
  content?: string
  imageUrls?: string[]
}

export interface ReviewSubmitResponse {
  reviewId: number
  createdAt: string
}

export interface ReviewInfo {
  id: number
  orderId: number
  reviewerId: number
  reviewedId: number
  rating: number
  content: string | null
  createdAt: string
}

export interface ReviewFilterParams {
  orderId?: number
  reviewedId?: number
  page?: number
  pageSize?: number
}
