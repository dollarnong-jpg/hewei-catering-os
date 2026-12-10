const api = require('../../utils/api')
const util = require('../../utils/util')

const TABS = ['待审核', '复核中', '待收货', '已完成']

Page({
  data: {
    tabs: TABS,
    active: 0,
    list: [],
    counts: { 待审核: 2, 复核中: 0, 待收货: 1, 已完成: 12 }
  },

  onShow() {
    this.load()
  },

  onPullDownRefresh() {
    this.load().then(() => wx.stopPullDownRefresh())
  },

  load() {
    const status = TABS[this.data.active]
    return api.getOrders(status).then(res => {
      this.setData({ list: res.list })
    })
  },

  onTab(e) {
    this.setData({ active: Number(e.currentTarget.dataset.index) }, this.load)
  },

  onNew() {
    wx.navigateTo({ url: '/pages/order-new/order-new' })
  },

  onOrder(e) {
    const no = e.currentTarget.dataset.no
    util.toast('订单 ' + no + ' 详情')
  }
})
