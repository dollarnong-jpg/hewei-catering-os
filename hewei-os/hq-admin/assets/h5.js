/* 网页端共享：数据读写、云同步、工具函数。
   供应商端 / 加工厂端 / 门店端 都基于它，共用同一份云端数据。 */
window.H5 = (function () {
  var KEY = 'duoduo-demo-v3'
  var DIRTY = 'duoduo-dirty'
  var SB_URL = String(window.SUPABASE_URL || '').replace(/\/+$/, '')
  var SB_KEY = String(window.SUPABASE_KEY || '')
  var forceDemo = /[?&]demo=1(&|$)/.test(location.search)
  var SB = !!(SB_URL && SB_KEY) && !forceDemo
  var API_BASE = SB ? '' : String(window.API_DEFAULT || '').replace(/\/+$/, '')
  var q = location.search.match(/[?&]api=([^&]+)/)
  if (q) { API_BASE = decodeURIComponent(q[1]).replace(/\/+$/, ''); SB = false }

  var D = null
  var token = ''
  var timer = null
  var dirty = (function () { try { return localStorage.getItem(DIRTY) === '1' } catch (e) { return false } })()

  var MERGE = {
    stores: ['code'], orders: ['no'], expenses: ['no'], revenueDays: ['store', 'date'],
    staff: ['code'], suppliers: ['code'], plans: ['no'], workOrders: ['no'], shipments: ['no'],
    recons: ['supplier', 'period'], inventory: ['material'], schedules: ['store'],
    attendanceRows: ['store'], stocktakes: ['no'], transfers: ['no']
  }

  function load() {
    try { D = JSON.parse(localStorage.getItem(KEY) || 'null') } catch (e) { D = null }
    return D
  }

  function markDirty() { dirty = true; try { localStorage.setItem(DIRTY, '1') } catch (e) {} }
  function markClean() { dirty = false; try { localStorage.setItem(DIRTY, '0') } catch (e) {} }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(D)) } catch (e) {}
    markDirty()
    clearTimeout(timer)
    timer = setTimeout(push, 600)
  }

  function hdr(extra) {
    return Object.assign({ apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }, extra || {})
  }

  function fetchState() {
    if (SB) {
      return fetch(SB_URL + '/rest/v1/app_state?id=eq.1&select=payload', { headers: hdr() })
        .then(function (r) { return r.json() })
        .then(function (rows) {
          var row = rows && rows[0]
          var p = row && row.payload
          return { payload: p ? (typeof p === 'string' ? p : JSON.stringify(p)) : '' }
        })
    }
    return fetch(API_BASE + '/demo-state', { headers: { Authorization: 'Bearer ' + token } })
      .then(function (r) { return r.json() })
      .then(function (j) { return { payload: j && j.data && j.data.payload } })
  }

  function login() {
    if (SB) return Promise.resolve(true)
    if (!API_BASE) return Promise.resolve(false)
    return fetch(API_BASE + '/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '13800000003', password: '123456' })
    }).then(function (r) { return r.json() }).then(function (j) {
      if (j && j.code === 0 && j.data) { token = j.data.accessToken; return true }
      return false
    }).catch(function () { return false })
  }

  function push() {
    if (!D) return Promise.resolve(false)
    if (SB) {
      return fetch(SB_URL + '/rest/v1/app_state', {
        method: 'POST',
        headers: hdr({ 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' }),
        body: JSON.stringify([{ id: 1, payload: D, updated_at: new Date().toISOString() }])
      }).then(function (r) { if (r.ok) markClean(); return r.ok }).catch(function () { return false })
    }
    if (!API_BASE || !token) return Promise.resolve(false)
    return fetch(API_BASE + '/demo-state', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ payload: JSON.stringify(D) })
    }).then(function (r) { return r.json() }).then(function (j) {
      if (j && j.code === 0) { markClean(); return true }
      return false
    }).catch(function () { return false })
  }

  function mergeStates(server, local) {
    var out = Object.assign({}, server || {})
    if (local && local.org && local.org.name) out.org = local.org
    Object.keys(MERGE).forEach(function (n) {
      var keys = MERGE[n], m = {}
      ;((server && server[n]) || []).forEach(function (x) {
        m[JSON.stringify(keys.map(function (k) { return x[k] }))] = x
      })
      ;((local && local[n]) || []).forEach(function (x) {
        m[JSON.stringify(keys.map(function (k) { return x[k] }))] = x
      })
      out[n] = Object.keys(m).map(function (k) { return m[k] })
    })
    return out
  }

  function sync() {
    if (!SB && !API_BASE) return Promise.resolve(false)
    return login().then(function (ok) {
      if (!ok) return false
      return fetchState().then(function (res) {
        var payload = res && res.payload
        var server = null
        try { server = payload ? JSON.parse(payload) : null } catch (e) { server = null }
        if (!server && !D) return false
        var merged = mergeStates(server || {}, D || {})
        var mergedStr = JSON.stringify(merged)
        var localStr = D ? JSON.stringify(D) : ''
        D = merged
        try { localStorage.setItem(KEY, mergedStr) } catch (e) {}
        markClean()
        if (mergedStr !== payload) return push().then(function () { return localStr !== mergedStr })
        return localStr !== mergedStr
      }).catch(function () { return false })
    }).catch(function () { return false })
  }

  function toast(msg) {
    var t = document.getElementById('toast')
    if (!t) return
    t.textContent = msg
    t.classList.add('show')
    clearTimeout(t._t)
    t._t = setTimeout(function () { t.classList.remove('show') }, 1800)
  }

  function fmt(n) { return Number(n || 0).toLocaleString('zh-CN') }
  function num(x) { return parseFloat(String(x == null ? '' : x).replace(/,/g, '')) || 0 }
  function today(off) {
    var d = new Date(); d.setDate(d.getDate() - (off || 0))
    var p = function (n) { return String(n).padStart(2, '0') }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]
    })
  }

  return {
    get D() { return D },
    set D(v) { D = v },
    load: load, save: save, sync: sync, push: push,
    toast: toast, fmt: fmt, num: num, today: today, esc: esc,
    isCloud: function () { return SB || !!API_BASE }
  }
})()
