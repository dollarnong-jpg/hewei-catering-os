// api/order.js 订单接口
import { http } from './request'

export const listOrders = (params) => http.get('/orders', params)
export const getOrder = (id) => http.get(`/orders/${id}`)
export const createOrder = (payload) => http.post('/orders', payload)
export const refundOrder = (id, payload) => http.post(`/orders/${id}/refund`, payload)
