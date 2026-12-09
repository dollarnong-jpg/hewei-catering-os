// api/inventory.js 库存/采购接口
import { http } from './request'

export const listMaterials = (params) => http.get('/inventory/materials', params)
export const listStockIn = (params) => http.get('/inventory/stock-in-bills', params)
export const listPurchaseOrders = (params) => http.get('/procurement/purchase-orders', params)
