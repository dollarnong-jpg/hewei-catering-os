const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    list: [],
    suggestion: ''
  },

  onLoad() {
    api.getPlans().then(res => {
      this.setData({ list: res.list })
    })
  },

  onGenerate() {
    api.generatePlans().then(res => {
      this.setData({ suggestion: res.suggestion || '已按门店订单生成生产建议' })
      util.toast('已生成生产建议')
    })
  },

  onPlan() {
    wx.switchTab({ url: '/pages/orders/orders' })
  }
})
