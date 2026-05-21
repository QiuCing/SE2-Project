import dayjs from 'dayjs'
import type { MockHandler } from './index'
import { delay, makeError, getParams, paginatedResponse } from './utils'
import { mockItems } from './item.mock'
import { getUserIdFromHeader } from './session'

let messageIdCounter = 5000

function getTimeStr(offsetSeconds: number): string {
  return dayjs().add(offsetSeconds, 'second').format('YYYY-MM-DD HH:mm:ss')
}

const mockOrders: Record<number, any> = {
  3001: {
    id: 3001, itemId: 2001, buyerId: 1002, sellerId: 1001, price: 28.0,
    status: 'PENDING',
    messages: [{ id: 5001, senderId: 1002, content: '你好，请问可以今天交易吗？', sentAt: getTimeStr(-600), isRead: true }],
    createdAt: getTimeStr(-1200), updatedAt: getTimeStr(-600),
  },
  3002: {
    id: 3002, itemId: 2002, buyerId: 1001, sellerId: 1003, price: 150.0,
    status: 'PAID',
    messages: [{ id: 5002, senderId: 1001, content: '我下午3点有空', sentAt: getTimeStr(-400), isRead: true }],
    createdAt: getTimeStr(-1000), updatedAt: getTimeStr(-400),
  },
  3003: {
    id: 3003, itemId: 2003, buyerId: 1003, sellerId: 1001, price: 35.0,
    status: 'COMPLETED',
    messages: [
      { id: 5003, senderId: 1003, content: '在哪里交易？', sentAt: getTimeStr(-800), isRead: true },
      { id: 5004, senderId: 1001, content: '图书馆二楼吧', sentAt: getTimeStr(-700), isRead: true },
    ],
    createdAt: getTimeStr(-2000), updatedAt: getTimeStr(-100),
  },
  3004: {
    id: 3004, itemId: 2004, buyerId: 1002, sellerId: 1003, price: 20.0,
    status: 'SHIPPED',
    messages: [{ id: 5005, senderId: 1002, content: '什么时候能送到？', sentAt: getTimeStr(-200), isRead: true }],
    createdAt: getTimeStr(-800), updatedAt: getTimeStr(-200),
  },
  3005: {
    id: 3005, itemId: 2005, buyerId: 1001, sellerId: 1002, price: 45.0,
    status: 'CANCELLED',
    messages: [],
    createdAt: getTimeStr(-3000), updatedAt: getTimeStr(-500),
  },
}

function getOrCreateOrder(orderId: number) {
  if (!mockOrders[orderId]) {
    mockOrders[orderId] = {
      id: orderId, itemId: 2001, buyerId: 1002, sellerId: 1001, price: 28.0,
      status: 'PENDING',
      messages: [{ id: ++messageIdCounter, senderId: 1002, content: '你好！', sentAt: getTimeStr(-60), isRead: true }],
      createdAt: dayjs().subtract(2, 'minute').format('YYYY-MM-DD HH:mm:ss'),
      updatedAt: dayjs().subtract(1, 'minute').format('YYYY-MM-DD HH:mm:ss'),
    }
  }
  return mockOrders[orderId]
}

const orderHandlers: MockHandler[] = [
  {
    method: 'POST',
    pattern: /^\/orders$/,
    handler: async (config) => {
      await delay(400)
      const orderId = 3000 + Object.keys(mockOrders).length + 1
      const body = JSON.parse(config.data || '{}')
      const buyerId = getUserIdFromHeader((config.headers as any)?.Authorization || '')
      const item = mockItems.find((i: any) => i.id === body.itemId)
      const sellerId = item ? item.sellerId : 1001
      getOrCreateOrder(orderId)
      mockOrders[orderId].buyerId = buyerId
      mockOrders[orderId].sellerId = sellerId
      mockOrders[orderId].itemId = body.itemId
      mockOrders[orderId].price = body.price
      return { orderId, status: 'PENDING', createdAt: getTimeStr(0) }
    },
  },
  {
    method: 'GET',
    pattern: /^\/orders$/,
    handler: async (config) => {
      await delay(300)
      const p = getParams(config)
      const page = parseInt(p.page || '1')
      const pageSize = parseInt(p.pageSize || '10')
      let list = Object.values(mockOrders) as any[]
      if (p.status) list = list.filter((o: any) => o.status === p.status)
      list.sort((a: any, b: any) => b.id - a.id)
      return paginatedResponse(list, page, pageSize)
    },
  },
  {
    method: 'GET',
    pattern: /^\/orders\/\d+$/,
    handler: async (config) => {
      await delay(300)
      const match = (config.url || '').match(/\/orders\/(\d+)/)
      if (!match) throw makeError(40401, '订单不存在')
      const orderId = parseInt(match[1])
      if (!Number.isFinite(orderId)) throw makeError(40401, '订单不存在')
      return getOrCreateOrder(orderId)
    },
  },
  {
    method: 'POST',
    pattern: /^\/orders\/\d+\/messages$/,
    handler: async (config) => {
      await delay(200)
      const match = (config.url || '').match(/\/orders\/(\d+)\/messages/)
      if (!match) throw makeError(40401, '订单不存在')
      const orderId = parseInt(match[1])
      if (!Number.isFinite(orderId)) throw makeError(40401, '订单不存在')
      const { content } = JSON.parse(config.data || '{}')
      if (!content) throw makeError(40001, '消息内容不能为空')
      const order = getOrCreateOrder(orderId)
      const senderId = getUserIdFromHeader((config.headers as any)?.Authorization || '')
      const msg = {
        id: ++messageIdCounter,
        senderId,
        content,
        sentAt: getTimeStr(0),
        isRead: false,
      }
      order.messages.push(msg)
      return { messageId: msg.id, orderId, sentAt: msg.sentAt }
    },
  },
]

export default orderHandlers
