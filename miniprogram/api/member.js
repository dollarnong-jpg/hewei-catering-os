// api/member.js 会员接口
import { http } from './request'

export const getMember = () => http.get('/members')
export const listCoupons = (params) => http.get('/members/coupons', params)
export const recharge = (payload) => http.post('/members/recharge', payload)
