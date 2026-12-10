const api = require('../../utils/api')

Page({
  data: {
    tabs: ['全部', '待领料', '生产中', '已完工'],
    active: 0,
    list: []
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 })
    }
    this.load()
  },

  onPullDownRefresh() {
    this.load().then(() => wx.stopPullDownRefresh())
  },

  load() {
    const status = this.data.tabs[this.data.active]
    return api.getOrders(status).then(res => {
      this.setData({ list: res.list })
    })
  },

  onTab(e) {
    this.setData({ active: Number(e.currentTarget.dataset.index) }, this.load)
  },

  onOrder(e) {
    wx.navigateTo({ url: '/pages/order-detail/order-detail?no=' + e.currentTarget.dataset.no })
  }
})
