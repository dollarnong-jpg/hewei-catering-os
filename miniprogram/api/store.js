// api/store.js 门店接口
import { http } from './request'

export const listStores = (params) => http.get('/stores', params)
export const getStore = (id) => http.get(`/stores/${id}`)
