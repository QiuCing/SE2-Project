export interface OrderCreateRequest {
  itemId: number
  price: number
  paymentMethod: string
}

export interface OrderCreateResponse {
  orderId: number
  status: string
  createdAt: string
}

export interface OrderMessage {
  id: number
  senderId: number
  content: string
  sentAt: string
  isRead: boolean
}

export interface OrderDetail {
  id: number
  itemId: number
  buyerId: number
  sellerId: number
  price: number
  status: string
  messages: OrderMessage[]
  createdAt: string
  updatedAt: string
}
