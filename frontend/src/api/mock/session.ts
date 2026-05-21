const tokenUserMap: Record<string, number> = {}

export function registerSession(token: string, userId: number) {
  tokenUserMap[token] = userId
}

export function getUserId(token: string): number {
  for (const [key, id] of Object.entries(tokenUserMap)) {
    if (token.includes(key) || key.includes(token)) return id
  }
  return 0
}

export function getUserIdFromHeader(authHeader: string): number {
  const token = authHeader.replace('Bearer ', '')
  for (const [key, id] of Object.entries(tokenUserMap)) {
    if (token.includes(key)) return id
  }
  return 1001 // fallback
}
