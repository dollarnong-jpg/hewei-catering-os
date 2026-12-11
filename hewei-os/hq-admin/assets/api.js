/* 后端访问层。默认连本机；部署到静态托管时走演示模式。
   连接真实后端：地址栏加 ?api=https://xxx-8080.app.github.dev，或在设置页点“连接后端”。 */
window.API = (function () {
  const KEY = 'duoduo-api'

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

  const BASE = resolveBase()
  const DEMO = !BASE
  let token = ''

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
    isDemo: function () { return DEMO },
    async login(phone, password) {
      const d = await call('/auth/login', 'POST', {
        phone: phone || '13800000001',
        password: password || '123456'
      })
      token = d.accessToken
      return d
    },
    get: function (p) { return call(p) },
    getState: function () { return call('/demo-state') },
    putState: function (payload) { return call('/demo-state', 'PUT', { payload: payload }) },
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
