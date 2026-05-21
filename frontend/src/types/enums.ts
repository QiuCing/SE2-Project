export enum ItemStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  SOLD = 'SOLD',
  REMOVED = 'REMOVED',
}

export enum ItemCondition {
  NEW = 'NEW',
  LIKE_NEW = 'LIKE_NEW',
  GOOD = 'GOOD',
  FAIR = 'FAIR',
}

export enum OrderStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  SHIPPED = 'SHIPPED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

export enum PaymentMethod {
  WALLET = 'WALLET',
  ALIPAY = 'ALIPAY',
  WECHATPAY = 'WECHATPAY',
}

export enum NotificationType {
  ORDER = 'ORDER',
  MESSAGE = 'MESSAGE',
  SYSTEM = 'SYSTEM',
  PROMOTION = 'PROMOTION',
}
