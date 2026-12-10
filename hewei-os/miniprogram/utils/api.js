/**
 * 门店端数据访问层。
 *
 * 接线策略：优先走后端；后端尚未实现的接口自动回落到本地演示数据，
 * 页面不需要关心当前是真实数据还是演示数据。
 */
const mock = require('./mock')
const config = require('./config')

const BASE_URL = config.BASE_URL
const USE_MOCK = config.USE_MOCK

const PAY_LABELS = {
  CASH: '现金', WECHAT: '微信', ALIPAY: '支付宝',
  MEITUAN_GROUP: '美团团购', DOUYIN_GROUP: '抖音团购', MEMBER_CARD: '会员卡'
}
const TAKEOUT_LABELS = { MEITUAN: '美团外卖', TAOBAO: '淘宝闪购', JD: '京东外卖' }
const ORDER_STATUS = {
  '待审核': 'PENDING_REVIEW', '复核中': 'REVIEWING', '待收货': 'PENDING_RECEIPT',
  '已完成': 'COMPLETED', '全部': 'ALL'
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

/** 后端不可用时回落到演示数据 */
function fallback(promise, mockData, tag) {
  return promise.catch(err => {
    console.warn('[api] fallback(' + tag + '):', err && err.message)
    return copy(mockData)
  })
}

function login() {
  return new Promise((resolve, reject) => {
    wx.login({
      success: r => resolve(r.code || 'demo'),
      fail: () => reject({ code: -1, message: '微信登录失败' })
    })
  }).then(code => request('/auth/wx-login', 'POST', { code, appType: 'STORE' }))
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

/* ---------------- 适配：后端 → 页面 ---------------- */
function adaptHome(res) {
  return {
    store: Object.assign({}, res.store, {
      shortName: res.store.name,
      date: '',
      weather: '多云 24°',
      status: '营业中'
    }),
    overview: res.overview,
    quickTodos: res.quickTodos.map((t, i) => Object.assign({}, t, {
      target: ['todo', 'todo', 'todo', 'qc', 'hr'][i] || 'todo'
    })),
    groups: mock.groups
  }
}

function routeKey(route) {
  if (!route) return 'todo'
  const m = route.match(/pages\/([a-z-]+)\//)
  return m ? m[1] : 'todo'
}

function adaptTodos(res) {
  const sections = res.sections.map(sec => ({
    title: sec.title,
    note: '',
    noteTone: '',
    items: sec.items.map(it => ({
      av: it.title.slice(0, 1),
      title: it.title,
      sub: it.sub,
      tag: it.tag,
      tagType: it.tagType,
      target: routeKey(it.route),
      tip: ''
    }))
  }))
  return { sections }
}

function adaptOrders(res) {
  return {
    list: res.list.map(o => ({
      no: o.no,
      store: o.storeName || o.storeCode,
      supplier: o.supplierCode,
      items: o.items,
      amount: o.total,
      status: o.statusText || o.status,
      time: o.createdAt,
      erp: o.erpPushed
    }))
  }
}

function adaptRevenue(res) {
  return {
    gross: Number(res.grossAmount),
    discount: Number(res.discountAmount),
    free: Number(res.freeAmount),
    bills: res.bills,
    guests: res.guests,
    refund: '0.00 / 0',
    pays: (res.payments || []).map(p => ({
      code: p.channel,
      label: PAY_LABELS[p.channel] || p.channel,
      value: Number(p.amount)
    })),
    takeout: (res.takeout || []).map(t => ({
      label: TAKEOUT_LABELS[t.channel] || t.channel,
      text: t.orders + ' 单 / ' + t.amount
    })),
    remark: res.remark || ''
  }
}

/* ---------------- 对外方法 ---------------- */
module.exports = {
  USE_MOCK,
  login,

  getHome() {
    if (USE_MOCK) {
      return mockRequest({
        store: mock.store, overview: mock.overview,
        quickTodos: mock.quickTodos, groups: mock.groups
      })
    }
    return ensureLogin()
      .then(() => request('/store/home'))
      .then(adaptHome)
      .catch(() => mockRequest({
        store: mock.store, overview: mock.overview,
        quickTodos: mock.quickTodos, groups: mock.groups
      }))
  },

  getTodos() {
    if (USE_MOCK) return mockRequest({ sections: mock.todoSections })
    return ensureLogin()
      .then(() => request('/store/todos'))
      .then(adaptTodos)
      .catch(() => mockRequest({ sections: mock.todoSections }))
  },

  getMessages() {
    if (USE_MOCK) return mockRequest({ list: mock.messages })
    return ensureLogin()
      .then(() => request('/messages'))
      .then(res => ({
        list: res.list.map(m => ({
          av: m.title.slice(0, 1),
          title: m.title,
          sub: m.body,
          tag: m.tag,
          tagType: m.tagType
        }))
      }))
      .catch(() => mockRequest({ list: mock.messages }))
  },

  getRevenue(date) {
    if (USE_MOCK) return mockRequest(mock.revenueInit)
    return ensureLogin()
      .then(() => request('/store/revenue?date=' + (date || '')))
      .then(adaptRevenue)
      .catch(() => mockRequest(mock.revenueInit))
  },

  submitRevenue(payload) {
    if (USE_MOCK) return mockRequest({ ok: true })
    return ensureLogin()
      .then(() => request('/store/revenue/submit', 'POST', payload))
      .catch(err => {
        if (err && err.code) return Promise.reject(err)
        return mockRequest({ ok: true })
      })
  },

  getOrderDraft() {
    if (USE_MOCK) {
      return mockRequest({
        supplier: '中央厨房', period: '天', estimate: 9000,
        items: mock.orderItems, remark: '本次不订：瓦煲（在客 38 个）'
      })
    }
    return ensureLogin()
      .then(() => request('/store/order-draft'))
      .then(res => ({
        supplier: '中央厨房',
        period: '天',
        estimate: Number(res.estimateRevenue),
        items: res.items.map(i => ({
          id: i.materialId,
          materialId: i.materialId,
          name: i.name,
          spec: i.spec,
          price: Number(i.price),
          qty: Number(i.qty),
          unit: i.unit
        })),
        remark: ''
      }))
      .catch(() => mockRequest({
        supplier: '中央厨房', period: '天', estimate: 9000,
        items: mock.orderItems, remark: '本次不订：瓦煲（在客 38 个）'
      }))
  },

  submitOrder(payload) {
    if (USE_MOCK) return mockRequest({ orderNo: 'OD' + Date.now() })
    return ensureLogin()
      .then(() => request('/store/orders', 'POST', {
        supplierCode: 'S001',
        items: payload.items.map(i => ({ materialId: i.materialId || i.id, qty: String(i.qty) })),
        remark: payload.remark || ''
      }))
      .catch(err => {
        if (err && err.code) return Promise.reject(err)
        return mockRequest({ orderNo: 'OD' + Date.now() })
      })
  },

  getOrders(status) {
    if (USE_MOCK) {
      const list = status && status !== '全部'
        ? mock.orders.filter(o => o.status === status)
        : mock.orders
      return mockRequest({ list })
    }
    const code = ORDER_STATUS[status] || 'ALL'
    return ensureLogin()
      .then(() => request('/store/orders?status=' + code))
      .then(adaptOrders)
      .catch(() => {
        const list = status && status !== '全部'
          ? mock.orders.filter(o => o.status === status)
          : mock.orders
        return mockRequest({ list })
      })
  },

  submitExpense(payload) {
    if (USE_MOCK) return mockRequest({ ok: true })
    // 后端未实现费用接口，直接回演示
    return mockRequest({ ok: true })
  },

  getExpense() {
    if (USE_MOCK) return mockRequest(mock.expense)
    return mockRequest(mock.expense)
  },

  getHr() {
    if (USE_MOCK) return mockRequest(mock.hr)
    return ensureLogin()
      .then(() => request('/store/hr/overview'))
      .then(res => ({
        stats: res.stats,
        pending: res.pending.map(p => ({
          av: p.name.slice(0, 1),
          title: p.name + ' · ' + p.status,
          sub: '合同至 ' + p.contractEnd + ' · 健康证至 ' + p.healthEnd,
          tag: p.status,
          tagType: 'bad'
        })),
        changes: mock.hr.changes,
        care: mock.hr.care
      }))
      .catch(() => mockRequest(mock.hr))
  },

  getProfit() {
    if (USE_MOCK) return mockRequest({})
    return ensureLogin()
      .then(() => request('/store/finance/pnl'))
      .catch(() => ({}))
  },

  getAttendance() {
    if (USE_MOCK) return mockRequest({ list: [] })
    return ensureLogin()
      .then(() => request('/store/attendance'))
      .catch(() => ({ list: [] }))
  },

  decideAttendance(id, action) {
    if (USE_MOCK) return mockRequest({ ok: true })
    return ensureLogin()
      .then(() => request('/store/attendance/' + id + '/decide', 'POST', { action }))
      .catch(err => { throw err })
  },

  getSchedule() {
    if (USE_MOCK) return mockRequest({})
    return ensureLogin()
      .then(() => request('/store/schedule'))
      .catch(() => ({}))
  },

  saveSchedule(payload) {
    if (USE_MOCK) return mockRequest({ ok: true })
    return ensureLogin()
      .then(() => request('/store/schedule', 'PUT', payload))
      .catch(err => { throw err })
  },

  autoSchedule() {
    if (USE_MOCK) return mockRequest({ ok: true })
    return ensureLogin()
      .then(() => request('/store/schedule/auto', 'POST', {}))
      .catch(() => ({ suggestion: '按历史营业额，周五周六各加 1 人' }))
  },

  getQuizBanks() {
    if (USE_MOCK) return mockRequest({ list: [] })
    return ensureLogin()
      .then(() => request('/store/quiz/banks'))
      .catch(() => ({ list: [] }))
  },

  getQuizQuestions(id) {
    if (USE_MOCK) return mockRequest({ list: [] })
    return ensureLogin()
      .then(() => request('/store/quiz/banks/' + id + '/questions'))
      .catch(() => ({ list: [] }))
  },

  submitQuiz(id, answers) {
    if (USE_MOCK) return mockRequest({ score: 0 })
    return ensureLogin()
      .then(() => request('/store/quiz/banks/' + id + '/submit', 'POST', { answers }))
      .catch(err => { throw err })
  },

  getDocs(cat) {
    if (USE_MOCK) return mockRequest({ list: [] })
    return ensureLogin()
      .then(() => request('/store/docs' + (cat && cat !== '全部' ? '?cat=' + encodeURIComponent(cat) : '')))
      .catch(() => ({ list: [] }))
  },

  getDoc(id) {
    if (USE_MOCK) return mockRequest({})
    return ensureLogin()
      .then(() => request('/store/docs/' + id))
      .catch(() => ({}))
  },

  readDoc(id) {
    if (USE_MOCK) return mockRequest({ ok: true })
    return ensureLogin()
      .then(() => request('/store/docs/' + id + '/read', 'POST', {}))
      .catch(() => ({ ok: true }))
  },

  getMembers() {
    if (USE_MOCK) return mockRequest({ list: [] })
    return ensureLogin()
      .then(() => request('/store/members'))
      .catch(() => ({ list: [] }))
  },

  getPurchaseCatalog() {
    if (USE_MOCK) return mockRequest({ list: [] })
    return ensureLogin()
      .then(() => request('/store/purchase/catalog'))
      .catch(() => ({ list: [] }))
  },

  submitPurchaseApply(payload) {
    if (USE_MOCK) return mockRequest({ ok: true })
    return ensureLogin()
      .then(() => request('/store/purchase-applies', 'POST', payload))
      .catch(err => { throw err })
  },

  getQc() {
    if (USE_MOCK) return mockRequest(mock.qc)
    return ensureLogin()
      .then(() => request('/store/qc/today'))
      .catch(() => mockRequest(mock.qc))
  },

  submitQc(payload) {
    if (USE_MOCK) return mockRequest({ ok: true })
    return mockRequest({ ok: true })
  }
}
