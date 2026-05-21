import http from '@/api/client'
import type { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from '@/api/types/auth'

export const authApi = {
  login(data: LoginRequest): Promise<LoginResponse> {
    return http.post('/auth/login', data)
  },
  register(data: RegisterRequest): Promise<RegisterResponse> {
    return http.post('/auth/register', data)
  },
}
