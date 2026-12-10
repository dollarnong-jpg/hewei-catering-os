const app = getApp()
const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    statusBarHeight: 20,
    dateText: '',
    supplier: {},
    stats: [],
    performance: [],
    orders: []
  },

  onLoad() {
    this.setData({
      statusBarHeight: (app.globalData && app.globalData.statusBarHeight) || 20,
      dateText: util.today().cn
    })
    this.load()
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 })
    }
  },

  onPullDownRefresh() {
    this.load().then(() => wx.stopPullDownRefresh())
  },

  load() {
    return api.getHome().then(res => {
      this.setData({
        supplier: res.supplier,
        stats: res.stats,
        performance: res.performance,
        orders: res.orders
      })
    })
  },

  onStat(e) {
    util.go(e.currentTarget.dataset.target, e.currentTarget.dataset.tip)
  },

  onOrder(e) {
    wx.navigateTo({ url: '/pages/order-detail/order-detail?no=' + e.currentTarget.dataset.no })
  },

  goMessages() {
    wx.navigateTo({ url: '/pages/messages/messages' })
  },

  goOrders() {
    wx.switchTab({ url: '/pages/orders/orders' })
  }
})
