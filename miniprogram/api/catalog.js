// api/catalog.js 商品/分类接口
import { http } from './request'

export const listCategories = (params) => http.get('/catalog/categories', params)
export const listProducts = (params) => http.get('/catalog/products', params)
export const getProduct = (id) => http.get(`/catalog/${id}`)
