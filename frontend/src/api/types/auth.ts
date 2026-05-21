export interface LoginRequest {
  account: string
  password: string
}

export interface LoginResponse {
  token: string
  expiresIn: number
  user: {
    id: number
    username: string
    avatar: string | null
    status: string
  }
}

export interface RegisterRequest {
  username: string
  email: string
  phone: string
  password: string
  avatar?: string
}

export interface RegisterResponse {
  userId: number
  username: string
  status: string
}
