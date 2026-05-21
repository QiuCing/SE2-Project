import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (response) => {
    const { code, message } = response.data
    if (code === 0) {
      return response.data.data
    }
    handleBusinessError(code, message)
    return Promise.reject(new Error(message))
  },
  (error) => {
    if (error.response) {
      const { status } = error.response
      switch (status) {
        case 401:
          localStorage.removeItem('token')
          router.push({ name: 'Login', query: { redirect: router.currentRoute.value.fullPath } })
          break
        case 403:
          router.push({ name: 'Forbidden' })
          break
        case 500:
          ElMessage.error('服务器异常，请稍后重试')
          break
        default:
          ElMessage.error(`请求失败 (${status})`)
      }
    } else {
      ElMessage.error('网络连接失败，请检查网络')
    }
    return Promise.reject(error)
  }
)

function handleBusinessError(code: number, message: string) {
  const errorMap: Record<number, string> = {
    40001: '参数校验失败',
    40101: '账号或密码错误',
    40301: '无权限访问',
    40401: '资源不存在',
    40901: '资源状态冲突',
    40902: '订单状态冲突',
    42201: '业务规则冲突',
    50000: '系统内部错误',
  }
  const msg = message || errorMap[code] || '未知错误'
  ElMessage.warning(msg)
  if (code === 40101) {
    localStorage.removeItem('token')
    router.push({ name: 'Login' })
  }
}

export default http
