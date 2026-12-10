const api = require('../../utils/api')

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
    return api.getQuotes().then(res => {
      this.setData({ list: res.list })
    })
  },

  onQuote(e) {
    wx.navigateTo({ url: '/pages/quote-edit/quote-edit?no=' + e.currentTarget.dataset.no })
  }
})
