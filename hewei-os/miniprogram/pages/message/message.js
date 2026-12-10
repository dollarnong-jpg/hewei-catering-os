const api = require('../../utils/api')
const util = require('../../utils/util')

Page({
  data: {
    list: []
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 2 })
    }
    this.load()
  },

  onPullDownRefresh() {
    this.load().then(() => wx.stopPullDownRefresh())
  },

  load() {
    return api.getMessages().then(res => {
      this.setData({ list: res.list })
    })
  },

  onItem() {
    util.toast('消息详情：后续接审批单与预警详情')
  }
})
