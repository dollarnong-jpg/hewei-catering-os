/* 后端访问层。后端地址在这里改。 */
window.API = (function () {
  const BASE = (function () {
    // 本地开发连本机后端；部署到 GitHub Pages 等静态托管时走离线演示模式
    // 任何环境都可加 ?demo=1 强制进入演示模式
    const h = location.hostname
    const local = h === 'localhost' || h === '127.0.0.1' || h === '' || location.protocol === 'file:'
    const forceDemo = /[?&]demo=1(&|$)/.test(location.search)
    return (local && !forceDemo) ? 'http://127.0.0.1:8080/api/v1' : ''
  })()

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
    post: function (p, b) { return call(p, 'POST', b || {}) },
    put: function (p, b) { return call(p, 'PUT', b || {}) }
  }
})()
