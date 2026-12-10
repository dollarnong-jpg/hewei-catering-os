/**
 * 供应商端数据访问层。
 * 优先走后端，未实现的接口自动回落演示数据。
 */
const mock = require('./mock')
const config = require('./config')

const BASE_URL = config.BASE_URL
const USE_MOCK = config.USE_MOCK

const STORE_NAMES = {
  GZ001: '天河店', GZ002: '越秀店', GZ003: '海珠店', GZ004: '荔湾店',
  GZ005: '白云店', GZ006: '番禺店', GZ007: '花都店', GZ008: '增城店',
  GZ009: '黄埔店', GZ010: '南沙店', GZ011: '从化店', FS001: '佛山南海店'
}

const TO_CODE = {
  '全部': 'ALL', '待接单': 'PENDING_ACCEPT', '待发货': 'PENDING_RECEIPT',
  '已发货': 'SHIPPED', '已完成': 'COMPLETED'
}
const TO_TEXT = {
  PENDING_ACCEPT: '待接单', PENDING_RECEIPT: '待发货',
  SHIPPED: '已发货', COMPLETED: '已完成', CANCELLED: '已取消'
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
  }).then(code => request('/auth/wx-login', 'POST', { code, appType: 'SRM' }))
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

function adaptStatus(code) {
  return TO_TEXT[code] || code
}

module.exports = {
  USE_MOCK,
  login,

  getHome() {
    if (USE_MOCK) {
      return mockRequest({
        supplier: mock.supplier, stats: mock.stats,
        performance: mock.performance, orders: mock.orders
      })
    }
    return ensureLogin()
      .then(() => request('/srm/home'))
      .then(res => ({
        supplier: {
          name: res.supplier.name,
          level: res.supplier.level,
          score: res.supplier.score,
          categories: (mock.supplier.categories || []).join(' / ')
        },
        stats: res.stats,
        performance: mock.performance,
        orders: res.orders.map(o => ({
          no: o.no,
          store: STORE_NAMES[o.storeCode] || o.storeCode,
          items: o.items,
          amount: o.amount,
          expect: o.expect,
          status: adaptStatus(o.status),
          time: ''
        }))
      }))
      .catch(() => mockRequest({
        supplier: mock.supplier, stats: mock.stats,
        performance: mock.performance, orders: mock.orders
      }))
  },

  getOrders(status) {
    if (USE_MOCK) {
      const list = status && status !== '全部'
        ? mock.orders.filter(o => o.status === status) : mock.orders
      return mockRequest({ list })
    }
    const code = TO_CODE[status] || 'ALL'
    return ensureLogin()
      .then(() => request('/srm/orders?status=' + code))
      .then(res => ({
        list: res.list.map(o => ({
          no: o.no,
          store: STORE_NAMES[o.storeCode] || o.storeCode,
          items: o.items,
          amount: o.amount,
          expect: o.expectedAt,
          status: adaptStatus(o.status),
          time: o.createdAt
        }))
      }))
      .catch(() => {
        const list = status && status !== '全部'
          ? mock.orders.filter(o => o.status === status) : mock.orders
        return mockRequest({ list })
      })
  },

  getOrder(no) {
    if (USE_MOCK) {
      const order = mock.orders.find(o => o.no === no) || mock.orders[0]
      return mockRequest({
        order,
        lines: mock.orderLines[order.no] || mock.orderLines.PO2026120901
      })
    }
    return ensureLogin()
      .then(() => request('/srm/orders/' + no))
      .then(res => ({
        order: {
          no: res.no,
          store: STORE_NAMES[res.storeCode] || res.storeCode,
          expect: res.expectedAt,
          status: adaptStatus(res.status),
          amount: res.total
        },
        lines: res.lines.map(l => ({
          name: l.name,
          spec: l.spec,
          qty: l.qty,
          unit: '',
          price: l.price,
          amount: l.amount
        }))
      }))
      .catch(() => {
        const order = mock.orders.find(o => o.no === no) || mock.orders[0]
        return mockRequest({
          order,
          lines: mock.orderLines[order.no] || []
        })
      })
  },

  acceptOrder(no) {
    if (USE_MOCK) return mockRequest({ ok: true })
    return ensureLogin()
      .then(() => request('/srm/orders/' + no + '/accept', 'POST', {}))
      .catch(err => { throw err })
  },

  rejectOrder(no, reason) {
    if (USE_MOCK) return mockRequest({ ok: true })
    return ensureLogin()
      .then(() => request('/srm/orders/' + no + '/reject', 'POST', { reason }))
      .catch(err => { throw err })
  },

  shipOrder(no, payload) {
    if (USE_MOCK) return mockRequest({ ok: true })
    return ensureLogin()
      .then(() => request('/srm/orders/' + no + '/ship', 'POST', payload || {}))
      .catch(err => { throw err })
  },

  getQuotes() {
    if (USE_MOCK) return mockRequest({ list: mock.quotes })
    return ensureLogin()
      .then(() => request('/srm/quotes'))
      .then(res => ({ list: res.list }))
      .catch(() => mockRequest({ list: mock.quotes }))
  },

  getQuote(no) {
    if (USE_MOCK) {
      const quote = mock.quotes.find(q => q.no === no) || mock.quotes[0]
      return mockRequest({ quote, lines: mock.quoteLines })
    }
    return ensureLogin()
      .then(() => request('/srm/quotes/' + no))
      .catch(() => {
        const quote = mock.quotes.find(q => q.no === no) || mock.quotes[0]
        return { quote, lines: mock.quoteLines }
      })
  },

  submitQuote(no, lines) {
    if (USE_MOCK) return mockRequest({ ok: true })
    return ensureLogin()
      .then(() => request('/srm/quotes/' + no + '/submit', 'POST', {
        lines: lines.map(l => ({ name: l.name, mine: l.mine }))
      }))
      .catch(err => { throw err })
  },

  getRecons() {
    if (USE_MOCK) return mockRequest({ list: mock.recons })
    return ensureLogin()
      .then(() => request('/srm/recons'))
      .then(res => ({
        list: res.list.map(r => ({
          period: r.period,
          amount: r.amount,
          diff: r.diff,
          status: r.status === 'PENDING' ? '待确认' : '已确认',
          date: ''
        }))
      }))
      .catch(() => mockRequest({ list: mock.recons }))
  },

  confirmRecon(period) {
    if (USE_MOCK) return mockRequest({ ok: true })
    return mockRequest({ ok: true })
  },

  getProducts() {
    if (USE_MOCK) return mockRequest({ list: mock.products })
    return ensureLogin()
      .then(() => request('/srm/products'))
      .then(res => ({
        list: res.list.map(p => ({
          name: p.name,
          spec: p.spec,
          price: p.price,
          unit: p.unit,
          updated: ''
        }))
      }))
      .catch(() => mockRequest({ list: mock.products }))
  },

  getMessages() {
    if (USE_MOCK) return mockRequest({ list: [] })
    return ensureLogin()
      .then(() => request('/srm/messages'))
      .catch(() => ({ list: [] }))
  },

  readAll() {
    if (USE_MOCK) return mockRequest({ ok: true })
    return ensureLogin()
      .then(() => request('/srm/messages/read', 'POST', {}))
      .catch(() => ({ ok: true }))
  },

  getReconDetail(period) {
    if (USE_MOCK || !period) return mockRequest({ period: period || '', total: '0.00', list: [] })
    return ensureLogin()
      .then(() => request('/srm/recons/' + period + '/detail'))
      .catch(() => ({ period, total: '0.00', list: [] }))
  },

  uploadQualification(payload) {
    if (USE_MOCK) return mockRequest({ ok: true })
    return ensureLogin()
      .then(() => request('/srm/qualifications', 'POST', payload))
      .catch(err => { throw err })
  },

  getStaff() {
    if (USE_MOCK) return mockRequest({ list: [] })
    return ensureLogin()
      .then(() => request('/srm/staff'))
      .catch(() => ({ list: [] }))
  },

  createStaff(payload) {
    if (USE_MOCK) return mockRequest({ ok: true })
    return ensureLogin()
      .then(() => request('/srm/staff', 'POST', payload))
      .catch(err => { throw err })
  },

  getProfile() {
    if (USE_MOCK) {
      return mockRequest({
        supplier: mock.supplier,
        performance: mock.performance,
        qualifications: mock.qualifications
      })
    }
    return ensureLogin()
      .then(() => Promise.all([request('/srm/profile'), request('/srm/qualifications')]))
      .then(res => ({
        supplier: Object.assign({}, mock.supplier, {
          name: res[0].supplier.name,
          level: res[0].supplier.level,
          score: res[0].supplier.score
        }),
        performance: res[0].performance,
        qualifications: res[1].list
      }))
      .catch(() => mockRequest({
        supplier: mock.supplier,
        performance: mock.performance,
        qualifications: mock.qualifications
      }))
  }
}
