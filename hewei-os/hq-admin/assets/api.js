/* 后端访问层。后端地址在这里改。 */
window.API = (function () {
  const BASE = 'http://127.0.0.1:8080/api/v1'
  let token = ''

  async function call(path, method, body) {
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
