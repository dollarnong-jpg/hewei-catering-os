// api/ai.js AI 工作流/报告接口
import { http } from './request'

export const listReports = (params) => http.get('/ai/reports', params)
export const runWorkflow = (skillCode, payload) => http.post('/ai/workflows/run', { skillCode, payload })
export const listSkills = () => http.get('/ai/skills')
