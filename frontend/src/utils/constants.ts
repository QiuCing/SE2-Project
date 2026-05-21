export const ITEM_STATUS_MAP: Record<string, string> = {
  DRAFT: '草稿',
  PUBLISHED: '在售',
  SOLD: '已售出',
  REMOVED: '已下架',
}

export const ITEM_CONDITION_MAP: Record<string, string> = {
  NEW: '全新',
  LIKE_NEW: '几乎全新',
  GOOD: '良好',
  FAIR: '一般',
}

export const ORDER_STATUS_MAP: Record<string, string> = {
  PENDING: '待付款',
  PAID: '已付款',
  SHIPPED: '已发货',
  COMPLETED: '已完成',
  CANCELLED: '已取消',
  REFUNDED: '已退款',
}

export const PAYMENT_METHOD_MAP: Record<string, string> = {
  WALLET: '钱包',
  ALIPAY: '支付宝',
  WECHATPAY: '微信支付',
}
