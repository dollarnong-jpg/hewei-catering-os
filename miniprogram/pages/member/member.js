const { me } = require('../../api/auth')
Page({
  data: { userInfo: null },
  onLoad() { this.load() },
  async load() {
    try { this.setData({ userInfo: await me() }) } catch (e) {}
  },
  go(e) { wx.navigateTo({ url: e.currentTarget.dataset.url }) }
})