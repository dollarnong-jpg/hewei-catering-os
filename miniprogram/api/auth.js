// api/auth.js 鉴权接口
import { http } from './request'

export const login = (payload) => http.post('/auth/login', payload)
export const refresh = (refresh_token) => http.post('/auth/refresh', { refresh_token })
export const me = () => http.get('/auth/me')
