import dayjs from 'dayjs'
import type { MockHandler } from './index'
import { delay, paginatedResponse, makeError, getParams } from './utils'

const mockReviews = [
  {
    id: 9001,
    orderId: 3001,
    reviewerId: 1002,
    reviewedId: 1001,
    rating: 5,
    content: '交易很顺利，卖家沟通很及时。',
    createdAt: '2026-05-15 14:30:00',
  },
  {
    id: 9002,
    orderId: 3002,
    reviewerId: 1001,
    reviewedId: 1002,
    rating: 4,
    content: '不错的买家，确认收货很快。',
    createdAt: '2026-05-16 10:00:00',
  },
  {
    id: 9003,
    orderId: 3003,
    reviewerId: 1003,
    reviewedId: 1001,
    rating: 3,
    content: '商品有轻微瑕疵，但总体还行。',
    createdAt: '2026-05-17 09:00:00',
  },
]

const reviewHandlers: MockHandler[] = [
  {
    method: 'POST',
    pattern: /^\/reviews$/,
    handler: async (config) => {
      await delay(400)
      const { orderId, reviewedId, rating, content } = JSON.parse(config.data || '{}')
      if (!orderId || !reviewedId || !rating) {
        throw makeError(40001, '参数校验失败')
      }
      if (rating < 1 || rating > 5) {
        throw makeError(40001, '评分必须在1-5之间')
      }
      const newReview = {
        id: 9000 + mockReviews.length + 1,
        orderId: Number(orderId),
        reviewerId: 1002,
        reviewedId: Number(reviewedId),
        rating: Number(rating),
        content: content || null,
        createdAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      }
      mockReviews.push(newReview)
      return { reviewId: newReview.id, createdAt: newReview.createdAt }
    },
  },
  {
    method: 'GET',
    pattern: /^\/reviews$/,
    handler: async (config) => {
      await delay(300)
      const p = getParams(config)
      const page = parseInt(p.page || '1')
      const pageSize = parseInt(p.pageSize || '10')
      let filtered = [...mockReviews]
      if (p.reviewedId) filtered = filtered.filter((r) => r.reviewedId === parseInt(p.reviewedId))
      if (p.orderId) filtered = filtered.filter((r) => r.orderId === parseInt(p.orderId))
      return paginatedResponse(filtered, page, pageSize)
    },
  },
]

export default reviewHandlers
