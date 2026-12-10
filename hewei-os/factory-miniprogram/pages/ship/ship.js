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
    return api.getShipments().then(res => {
      this.setData({ list: res.list })
    })
  },

  onDepart(e) {
    const no = e.currentTarget.dataset.no
    wx.showModal({
      title: '确认发车',
      content: '发车后门店会收到到货通知，请确认已装车完毕。',
      success: res => {
        if (res.confirm) {
          api.departShipment(no).then(() => {
            util.toast('已发车')
            this.load()
          })
        }
      }
    })
  },

  onDetail(e) {
    util.toast('配送单 ' + e.currentTarget.dataset.no + '：查看明细与签收')
  }
})
