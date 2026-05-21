import dayjs from 'dayjs'
import type { MockHandler } from './index'
import { delay, paginatedResponse, makeError, getParams } from './utils'
import { getUserIdFromHeader } from './session'

let nextItemId = 2100

export const mockItems: any[] = Array.from({ length: 32 }, (_, i) => ({
  id: 2000 + i + 1,
  sellerId: 1001 + (i % 3),
  title: [
    '高等数学第七版教材', '二手捷安特自行车', '大学英语四级真题集',
    'LED护眼台灯', '卡西欧科学计算器', 'Python编程入门',
    '床上小书桌', '华为蓝牙耳机', '机械键盘Cherry轴',
    '电热水壶', '笔记本电脑支架', '羽毛球拍一副',
    '四六级词汇书', '宿舍用小风扇', '数据线收纳盒',
  ][i % 15] + (i > 14 ? ` #${Math.floor(i / 15) + 1}` : ''),
  description: '九成新，只用过几次，功能完好，适合需要的同学。联系QQ详聊，校内面交。',
  price: [28.0, 150.0, 35.0, 20.0, 45.0, 68.0, 12.0, 89.0, 199.0, 55.0, 79.0, 88.0, 25.0, 33.0, 15.0][i % 15],
  categoryId: 100 + (i % 5) * 10,
  condition: ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR'][i % 4],
  status: i < 28 ? 'PUBLISHED' : i < 30 ? 'SOLD' : 'DRAFT',
  viewCount: Math.floor(Math.random() * 200) + 10,
  favoriteCount: Math.floor(Math.random() * 30),
  images: [`https://picsum.photos/seed/item${i}/400/300`],
  createdAt: dayjs().subtract(i * 2, 'hour').format('YYYY-MM-DD HH:mm:ss'),
  updatedAt: dayjs().subtract(i, 'hour').format('YYYY-MM-DD HH:mm:ss'),
}))

const itemHandlers: MockHandler[] = [
  {
    method: 'GET',
    pattern: /^\/items\/\d+$/,
    handler: async (config) => {
      await delay(300)
      const match = (config.url || '').match(/\/items\/(\d+)/)
      if (!match) throw makeError(40401, '商品不存在')
      const id = parseInt(match[1])
      if (!Number.isFinite(id)) throw makeError(40401, '商品不存在')
      const item = mockItems.find((i) => i.id === id)
      if (!item) throw makeError(40401, '商品不存在')
      item.viewCount++
      return { ...item }
    },
  },
  {
    method: 'GET',
    pattern: /^\/items$/,
    handler: async (config) => {
      await delay(400)
      const p = getParams(config)
      const page = parseInt(p.page || '1')
      const pageSize = parseInt(p.pageSize || '10')
      let filtered = [...mockItems.filter((i) => i.status === 'PUBLISHED')]
      if (p.keyword) {
        const kw = p.keyword.toLowerCase()
        filtered = filtered.filter((i) => i.title.toLowerCase().includes(kw))
      }
      if (p.categoryId) filtered = filtered.filter((i) => i.categoryId === parseInt(p.categoryId))
      if (p.condition) filtered = filtered.filter((i) => i.condition === p.condition)
      if (p.minPrice) filtered = filtered.filter((i) => i.price >= parseFloat(p.minPrice))
      if (p.maxPrice) filtered = filtered.filter((i) => i.price <= parseFloat(p.maxPrice))

      const sortBy = p.sortBy || 'createdAt'
      const sortOrder = p.sortOrder || 'DESC'
      filtered.sort((a: any, b: any) => {
        const va = sortBy === 'price' ? a.price : sortBy === 'viewCount' ? a.viewCount : a.createdAt
        const vb = sortBy === 'price' ? b.price : sortBy === 'viewCount' ? b.viewCount : b.createdAt
        return sortOrder === 'ASC' ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1)
      })

      return paginatedResponse(filtered, page, pageSize)
    },
  },
  {
    method: 'POST',
    pattern: /^\/items$/,
    handler: async (config) => {
      await delay(400)
      const body = JSON.parse(config.data || '{}')
      const sellerId = getUserIdFromHeader((config.headers as any)?.Authorization || '')
      const id = ++nextItemId
      mockItems.unshift({
        id,
        sellerId,
        title: body.title,
        description: body.description,
        price: body.price,
        categoryId: body.categoryId || 101,
        condition: body.condition || 'GOOD',
        status: 'PUBLISHED',
        viewCount: 0,
        favoriteCount: 0,
        images: body.imageUrls || [],
        createdAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        updatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      })
      return { itemId: id, status: 'PUBLISHED', createdAt: dayjs().format('YYYY-MM-DD HH:mm:ss') }
    },
  },
]

export default itemHandlers
