import type { MockHandler } from './index'
import { delay, makeError } from './utils'
import { registerSession } from './session'

let nextUserId = 1003

interface StoredUser {
  id: number
  username: string
  passwordHash: string
}

async function sha256(message: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(message)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

function getOrCreateUser(account: string): StoredUser {
  const existing = userStore[account]
  if (existing) return existing
  const id = ++nextUserId
  const user: StoredUser = { id, username: account, passwordHash: '' }
  userStore[account] = user
  return user
}

const userStore: Record<string, StoredUser> = {}

async function seedDefaultUsers() {
  const testHash = await sha256('test1234')
  const buyerHash = await sha256('buyer1234')
  userStore['test'] = { id: 1001, username: 'test', passwordHash: testHash }
  userStore['buyer'] = { id: 1002, username: 'buyer', passwordHash: buyerHash }
}

let seeded = false

const authHandlers: MockHandler[] = [
  {
    method: 'POST',
    pattern: /^\/auth\/login$/,
    handler: async (config) => {
      await delay(500)
      if (!seeded) { await seedDefaultUsers(); seeded = true }
      const { account, password } = JSON.parse(config.data || '{}')
      if (!account || !password) throw makeError(40001, '参数校验失败')
      if (password.length < 8) throw makeError(40101, '账号或密码错误')
      const user = getOrCreateUser(account)
      if (!user.passwordHash) throw makeError(40101, '账号或密码错误')
      const inputHash = await sha256(password)
      if (inputHash !== user.passwordHash) throw makeError(40101, '账号或密码错误')
      const token = 'eyJhbGciOiJIUzI1NiJ9.mock_token_for_' + account
      registerSession(token, user.id)
      return {
        token,
        expiresIn: 7200,
        user: { id: user.id, username: user.username, avatar: null, status: 'ACTIVE' },
      }
    },
  },
  {
    method: 'POST',
    pattern: /^\/auth\/register$/,
    handler: async (config) => {
      await delay(500)
      const { username, email, phone, password } = JSON.parse(config.data || '{}')
      if (!username || !email || !phone || !password) throw makeError(40001, '参数校验失败')
      if (userStore[username]) throw makeError(40901, '用户名已存在')
      const id = ++nextUserId
      const passwordHash = await sha256(password)
      userStore[username] = { id, username, passwordHash }
      return { userId: id, username, status: 'ACTIVE' }
    },
  },
]

export default authHandlers
