/* 数据访问层，支持三种模式（按优先级）：
   1. Supabase 云数据库（配置 SUPABASE_URL / SUPABASE_KEY 后启用）
   2. 自建 Python 后端（配置 API_DEFAULT，或用 ?api=）
   3. 本机演示模式（数据只在浏览器）

   连接方式：
   - Supabase：在 assets/config.js 填入项目 URL 与 anon key
   - 后端：设置页「连接后端」或用 ?api= */
window.API = (function () {
  const KEY = 'duoduo-api'
  const SB_URL = String(window.SUPABASE_URL || '').replace(/\/+$/, '')
  const SB_KEY = String(window.SUPABASE_KEY || '')
  const SB = !!(SB_URL && SB_KEY)  // 配置了云库即启用

  function readSaved() {
    try { return localStorage.getItem(KEY) || '' } catch (e) { return '' }
  }

  function resolveBase() {
    const m = location.search.match(/[?&]api=([^&]+)/)
    if (m) {
      const u = decodeURIComponent(m[1]).replace(/\/+$/, '')
      try { localStorage.setItem(KEY, u) } catch (e) {}
      return u
    }
    const forceDemo = /[?&]demo=1(&|$)/.test(location.search)
    if (forceDemo) return ''
    const saved = readSaved()
    if (saved) return saved.replace(/\/+$/, '')
    if (window.API_DEFAULT) return String(window.API_DEFAULT).replace(/\/+$/, '')
    const h = location.hostname
    const local = h === 'localhost' || h === '127.0.0.1' || h === '' || location.protocol === 'file:'
    return local ? 'http://127.0.0.1:8080/api/v1' : ''
  }

  const forceDemo = /[?&]demo=1(&|$)/.test(location.search)
  const SB_ON = SB && !forceDemo
  const BASE = SB_ON ? '' : resolveBase()
  const DEMO = !SB_ON && !BASE
  let token = ''

  function sbHeaders(extra) {
    return Object.assign({
      apikey: SB_KEY,
      Authorization: 'Bearer ' + SB_KEY
    }, extra || {})
  }

  async function sbGetState() {
    const res = await fetch(SB_URL + '/rest/v1/app_state?id=eq.1&select=payload', { headers: sbHeaders() })
    if (!res.ok) throw new Error('云数据库读取失败 ' + res.status)
    const rows = await res.json()
    const row = rows && rows[0]
    if (!row || row.payload == null) return { payload: '', updatedAt: '' }
    const p = row.payload
    return { payload: typeof p === 'string' ? p : JSON.stringify(p), updatedAt: '' }
  }

  async function sbPutState(payload) {
    let obj
    try { obj = JSON.parse(payload) } catch (e) { obj = {} }
    const res = await fetch(SB_URL + '/rest/v1/app_state', {
      method: 'POST',
      headers: sbHeaders({
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal'
      }),
      body: JSON.stringify([{ id: 1, payload: obj, updated_at: new Date().toISOString() }])
    })
    if (!res.ok) throw new Error('云数据库写入失败 ' + res.status)
    return { updatedAt: new Date().toISOString() }
  }

  async function call(path, method, body) {
    if (DEMO) {
      const err = new Error('演示模式：未连接后端')
      err.code = -1
      throw err
    }
    const headers = { 'Content-Type': 'application/json' }
    if (token) headers.Authorization = 'Bearer ' + token
    const res = await fetch(BASE + path, {
      method: method || 'GET',
      headers: headers,
      body: body ? JSON.stringify(body) : undefined
    })
    const json = await res.json()
    if (json.code !== 0) {
      const err = new Error(json.message || '请求失败')
      err.code = json.code
      throw err
    }
    return json.data
  }

  return {
    BASE: BASE,
    SUPABASE: SB_ON,
    mode: SB_ON ? 'supabase' : (BASE ? 'api' : 'demo'),
    isDemo: function () { return DEMO },
    async login(phone, password) {
      if (SB_ON) {
        if (String(password || '') !== '123456') throw new Error('演示密码为 123456')
        return {
          accessToken: 'cloud',
          user: { role: 'HQ_ADMIN', name: '', permissions: ['*'] }
        }
      }
      const d = await call('/auth/login', 'POST', {
        phone: phone || '13800000001',
        password: password || '123456'
      })
      token = d.accessToken
      return d
    },
    getState: function () {
      return SB_ON ? sbGetState() : call('/demo-state')
    },
    putState: function (payload) {
      return SB_ON ? sbPutState(payload) : call('/demo-state', 'PUT', { payload: payload })
    },
    get: function (p) { return call(p) },
    post: function (p, b) { return call(p, 'POST', b || {}) },
    put: function (p, b) { return call(p, 'PUT', b || {}) },
    setBase: function (url) {
      let u = String(url || '').trim().replace(/\/+$/, '')
      if (!/\/api\/v1$/.test(u)) u += '/api/v1'
      try { localStorage.setItem(KEY, u) } catch (e) {}
      return u
    },
    clearBase: function () {
      try { localStorage.removeItem(KEY) } catch (e) {}
    }
  }
})()
