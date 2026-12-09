// api/ops.js 营运巡检接口
import { http } from './request'

export const listTasks = (params) => http.get('/ops/tasks', params)
export const submitRecord = (taskId, payload) => http.post(`/ops/tasks/${taskId}/records`, payload)
