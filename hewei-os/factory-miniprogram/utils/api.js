/**
 * 加工厂端数据访问层。
 * 优先走后端，未实现的接口自动回落演示数据。
 */
const mock = require('./mock')
const config = require('./config')

const BASE_URL = config.BASE_URL
const USE_MOCK = config.USE_MOCK

const TO_CODE = {
  '全部': 'ALL', '待领料': 'PENDING_PICK', '生产中': 'IN_PRODUCTION', '已完工': 'COMPLETED'
}
const TO_TEXT = {
  PENDING_PICK: '待领料', IN_PRODUCTION: '生产中',
  COMPLETED: '已完工', CLOSED: '已关闭'
}

function copy(d) { return JSON.parse(JSON.stringify(d)) }

function mockRequest(data, ms) {
  return new Promise(resolve => setTimeout(() => resolve(copy(data)), ms || 150))
}

function request(path, method, data) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: BASE_URL + path,
      method: method || 'GET',
      data: data || {},
      header: {
        'content-type': 'application/json',
        Authorization: wx.getStorageSync('token') || ''
      },
      success: res => {
        const body = res.data || {}
        if (res.statusCode === 200 && body.code === 0) resolve(body.data)
        else reject({ code: body.code, message: body.message || '请求失败' })
      },
      fail: err => reject({ code: -1, message: err.errMsg || '网络异常' })
    })
  })
}

function login() {
  return new Promise((resolve, reject) => {
    wx.login({
      success: r => resolve(r.code || 'demo'),
      fail: () => reject({ code: -1, message: '微信登录失败' })
    })
  }).then(code => request('/auth/wx-login', 'POST', { code, appType: 'FACTORY' }))
    .then(res => {
      wx.setStorageSync('token', res.accessToken)
      return res
    })
}

function ensureLogin() {
  if (USE_MOCK) return Promise.resolve()
  if (wx.getStorageSync('token')) return Promise.resolve()
  return login()
}

function statusText(code) {
  return TO_TEXT[code] || code
}

module.exports = {
  USE_MOCK,
  login,

  getHome() {
    if (USE_MOCK) {
      return mockRequest({
        factory: mock.factory, stats: mock.stats,
        todayWork: mock.todayWork, plans: mock.plans
      })
    }
    return ensureLogin()
      .then(() => request('/factory/home'))
      .then(res => ({
        factory: res.factory,
        stats: res.stats,
        todayWork: res.todayWork,
        plans: res.plans.map(p => ({
          product: p.product,
          qty: p.qty,
          source: '门店订单汇总',
          due: p.planAt,
          status: statusText(p.status)
        }))
      }))
      .catch(() => mockRequest({
        factory: mock.factory, stats: mock.stats,
        todayWork: mock.todayWork, plans: mock.plans
      }))
  },

  getOrders(status) {
    if (USE_MOCK) {
      const list = status && status !== '全部'
        ? mock.workorders.filter(o => o.status === status) : mock.workorders
      return mockRequest({ list })
    }
    const code = TO_CODE[status] || 'ALL'
    return ensureLogin()
      .then(() => request('/factory/workorders?status=' + code))
      .then(res => ({
        list: res.list.map(o => ({
          no: o.no,
          product: o.product,
          qty: o.qty,
          status: statusText(o.status),
          progress: o.progress,
          plan: o.planAt
        }))
      }))
      .catch(() => {
        const list = status && status !== '全部'
          ? mock.workorders.filter(o => o.status === status) : mock.workorders
        return mockRequest({ list })
      })
  },

  getOrder(no) {
    if (USE_MOCK) {
      const order = mock.workorders.find(o => o.no === no) || mock.workorders[0]
      return mockRequest({
        order,
        materials: mock.materials[order.no] || []
      })
    }
    return ensureLogin()
      .then(() => request('/factory/workorders/' + no))
      .then(res => ({
        order: {
          no: res.no,
          product: res.product,
          qty: res.qty,
          status: statusText(res.status),
          progress: res.progress,
          plan: res.planAt
        },
        materials: res.materials.map(m => ({
          name: m.name,
          need: m.needQty + ' ' + m.unit,
          picked: m.pickedQty,
          unit: m.unit
        }))
      }))
      .catch(() => {
        const order = mock.workorders.find(o => o.no === no) || mock.workorders[0]
        return mockRequest({
          order,
          materials: mock.materials[order.no] || []
        })
      })
  },

  pick(no, lines) {
    if (USE_MOCK) return mockRequest({ ok: true })
    return ensureLogin()
      .then(() => request('/factory/workorders/' + no + '/pick', 'POST', {
        lines: lines.map(l => ({ name: l.name, actualQty: String(l.picked) }))
      }))
      .catch(err => { throw err })
  },

  report(no, payload) {
    if (USE_MOCK) return mockRequest({ ok: true })
    return ensureLogin()
      .then(() => request('/factory/workorders/' + no + '/report', 'POST', {
        outputQty: String(payload.output),
        lossQty: String(payload.loss || 0),
        byproductQty: String(payload.byproduct || 0)
      }))
      .catch(err => { throw err })
  },

  getShipments() {
    if (USE_MOCK) return mockRequest({ list: mock.shipments })
    return ensureLogin()
      .then(() => request('/factory/shipments'))
      .then(res => ({
        list: res.list.map(s => ({
          no: s.no,
          to: s.to,
          items: s.items,
          status: s.status === 'PENDING' ? '待发车' : (s.status === 'IN_TRANSIT' ? '在途' : '已签收'),
          driver: s.driver,
          time: s.departAt || ''
        }))
      }))
      .catch(() => mockRequest({ list: mock.shipments }))
  },

  departShipment(no) {
    if (USE_MOCK) return mockRequest({ ok: true })
    return ensureLogin()
      .then(() => request('/factory/shipments/' + no + '/depart', 'POST', {}))
      .catch(err => { throw err })
  },

  getStock() {
    if (USE_MOCK) return mockRequest({ list: mock.stock })
    return ensureLogin()
      .then(() => request('/factory/stock'))
      .then(res => ({ list: res.list }))
      .catch(() => mockRequest({ list: mock.stock }))
  },

  getLosses() {
    if (USE_MOCK) return mockRequest({ list: mock.losses })
    return ensureLogin()
      .then(() => request('/factory/losses'))
      .then(res => ({ list: res.list }))
      .catch(() => mockRequest({ list: mock.losses }))
  },

  addLoss(payload) {
    if (USE_MOCK) return mockRequest({ ok: true })
    return ensureLogin()
      .then(() => request('/factory/losses', 'POST', payload))
      .catch(() => mockRequest({ ok: true }))
  },

  getYield() {
    if (USE_MOCK) return mockRequest({ list: [], avgYield: '96.2' })
    return ensureLogin()
      .then(() => request('/factory/yield'))
      .catch(() => ({ list: [], avgYield: '—' }))
  },

  getBatches() {
    if (USE_MOCK) return mockRequest({ list: mock.stock })
    return ensureLogin()
      .then(() => request('/factory/stock/batches'))
      .then(res => ({ list: res.list }))
      .catch(() => mockRequest({ list: mock.stock }))
  },

  releaseWorkorder(no) {
    if (USE_MOCK) return mockRequest({ ok: true })
    return ensureLogin()
      .then(() => request('/factory/workorders/' + no + '/release', 'POST', {}))
      .catch(err => { throw err })
  },

  closeWorkorder(no) {
    if (USE_MOCK) return mockRequest({ ok: true })
    return ensureLogin()
      .then(() => request('/factory/workorders/' + no + '/close', 'POST', {}))
      .catch(err => { throw err })
  },

  generatePlans() {
    if (USE_MOCK) return mockRequest({ suggestion: '建议今日排产 12 项' })
    return ensureLogin()
      .then(() => request('/factory/plans/generate', 'POST', {}))
      .catch(() => ({ suggestion: '建议今日排产 12 项' }))
  },

  getProfile() {
    if (USE_MOCK) {
      return mockRequest({ factory: mock.factory, stats: mock.profileStats })
    }
    return ensureLogin()
      .then(() => request('/factory/profile'))
      .then(res => ({ factory: res.factory, stats: res.stats }))
      .catch(() => mockRequest({ factory: mock.factory, stats: mock.profileStats }))
  }
}
