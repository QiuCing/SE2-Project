export interface ItemInfo {
  id: number
  sellerId: number
  title: string
  description: string
  price: number
  categoryId: number
  condition: string
  status: string
  viewCount: number
  favoriteCount: number
  createdAt: string
}

export interface ItemDetail extends ItemInfo {
  images: string[]
  updatedAt: string
}

export interface ItemPublishRequest {
  title: string
  description: string
  price: number
  categoryId: number
  condition: string
  imageUrls: string[]
}

export interface ItemPublishResponse {
  itemId: number
  status: string
  createdAt: string
}

export interface ItemFilterParams {
  keyword?: string
  categoryId?: number
  condition?: string
  minPrice?: number
  maxPrice?: number
  status?: string
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: string
}
