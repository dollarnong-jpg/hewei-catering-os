/* 数据访问层，支持三种模式（按优先级）：
   1. Supabase 云数据库（配置 SUPABASE_URL / SUPABASE_KEY 后启用）
   2. 自建 Python 后端（配置 API_DEFAULT，或用 ?api=）
   3. 本机演示模式（数据只在浏览器）

   连接方式：
   - Supabase：在 assets/config.js 填入项目 URL 与 anon key
   - 后端：设置页「连接后端」或用 ?api= */
window.API = (function () {
  if(window.PRIVATE){
    async function request(payload,version){
      const res=await fetch('/state',payload?{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({data:JSON.parse(payload),version})}:{})
      if(res.status===401){location.assign('/login');throw Error('请重新登录')}
      if(!res.ok)throw Error(await res.text())
      return res.json()
    }
    return {mode:'private',BASE:'private-'+PRIVATE.session,isDemo:()=>false,login:async()=>{},getState:()=>request(),putState:request}
  }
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
  const SB_ON = SB && !forceDemo && !/[?&]api=/.test(location.search)
  const BASE = SB_ON || forceDemo ? '' : resolveBase()
  const DEMO = !SB_ON && !BASE
  let token = ''

  function sbHeaders(extra) {
    return Object.assign({
      apikey: SB_KEY,
      Authorization: 'Bearer ' + SB_KEY
    }, extra || {})
  }

  async function sbGetState() {
    const res = await fetch(SB_URL + '/rest/v1/app_state?id=eq.1&select=payload,updated_at', { headers: sbHeaders() })
    if (!res.ok) throw new Error('云数据库读取失败 ' + res.status)
    const rows = await res.json()
    const row = rows && rows[0]
    if (!row || !row.updated_at) throw Error('云端尚未初始化')
    const p = row.payload
    return { payload: typeof p === 'string' ? p : JSON.stringify(p), updatedAt: row.updated_at }
  }

  async function sbPutState(payload, version) {
    if (!version) throw Error('缺少云端版本')
    const updated_at=new Date(Math.max(Date.now(),Date.parse(version)+1)).toISOString()
    const res=await fetch(SB_URL+'/rest/v1/app_state?id=eq.1&updated_at=eq.'+encodeURIComponent(version), {
      method:'PATCH', headers:sbHeaders({'Content-Type':'application/json',Prefer:'return=representation'}),
      body:JSON.stringify({payload:JSON.parse(payload),updated_at})
    })
    if(!res.ok)throw Error('写入失败')
    const [row]=await res.json()
    if(!row)throw Error('版本已变化，稍后重试')
    return {updatedAt:row.updated_at}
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
    putState: function (payload, version) {
      return SB_ON ? sbPutState(payload, version) : call('/demo-state', 'PUT', { payload: payload })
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
