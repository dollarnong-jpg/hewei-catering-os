// api/finance.js 财务核算接口
import { http } from './request'

export const listPeriods = (params) => http.get('/finance/periods', params)
export const getPlSnapshot = (period) => http.get('/finance/snapshots', { period })
export const listPlLines = (period) => http.get('/finance/lines', { period })
